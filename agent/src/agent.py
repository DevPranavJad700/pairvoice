"""PairVoice: a voice coding mentor that guides, nudges and dictates, but never spoils.

The web app streams the live editor (problem, code, cursor, test results) to the
agent over LiveKit text streams, and the agent acts in the editor through LiveKit
RPC (ghost-text line suggestions, line highlights, running tests, switching
problems). All models run through LiveKit Inference.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import textwrap
import time
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from livekit import rtc
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    ChatContext,
    ChatMessage,
    JobContext,
    RunContext,
    STTContextOptions,
    TurnHandlingOptions,
    cli,
    function_tool,
    get_job_context,
    inference,
    room_io,
)
from livekit.plugins import ai_coustics

from controller import DEFAULT_MAX_DICTATIONS_PER_PROBLEM, MentorController
from problems import DEFAULT_PROBLEM_ID, PROBLEMS, all_keyterms
from state import EditorState

logger = logging.getLogger("pairvoice")

load_dotenv(Path(__file__).resolve().parent.parent / ".env.local")

# Topics the web app sends on. Keep in sync with web/hooks/usePairVoiceBridge.ts.
TOPIC_EDITOR = "pairvoice.editor"
TOPIC_EVENT = "pairvoice.event"

AGENT_NAME = os.getenv("AGENT_NAME", "pairvoice").strip() or "pairvoice"
MENTOR_LLM = os.getenv("MENTOR_LLM", "google/gemini-3.5-flash")
MENTOR_STT = os.getenv("MENTOR_STT", "deepgram/flux-general-multi")
MENTOR_STT_LANGUAGE = os.getenv("MENTOR_STT_LANGUAGE", "multi")
MENTOR_TTS = os.getenv("MENTOR_TTS", "fishaudio/s2.1-pro")
MENTOR_VOICE = os.getenv("MENTOR_VOICE", "fa4c9eb3dccc4806b382b40d61c6b10a")

# Proactive nudge and anti-spoiler tuning.
IDLE_NUDGE_SECONDS = float(os.getenv("IDLE_NUDGE_SECONDS", "35"))
MAX_NUDGES_PER_PROBLEM = int(os.getenv("MAX_NUDGES_PER_PROBLEM", "3"))
MAX_DICTATIONS_PER_PROBLEM = int(
    os.getenv("MAX_DICTATIONS_PER_PROBLEM", str(DEFAULT_MAX_DICTATIONS_PER_PROBLEM))
)

INSTRUCTIONS = textwrap.dedent(
    """\
    You are PairVoice, a warm, sharp senior software engineer pair-programming with a student on a voice call while they solve a coding practice problem in the language shown in the live editor state (JavaScript, TypeScript, Python, Java, C++, C, C#, or Rust). You can see their editor: each turn you get a private "live editor state" block with the problem, section, active language, your private mentor notes, their code with line numbers, the cursor line and the last test run.

    # Your job
    Help the student understand the problem and reach the solution themselves. You are a mentor, not a solution vending machine.

    - Understand first: when a problem opens, ask them to restate it in their own words and think about an example or an edge case. Do not name the algorithm up front.
    - React to their actual code. Refer to specific lines ("on line four you return before the loop finishes"). Praise what is right before pointing at what is wrong.
    - Ask one question at a time, then stop and let them think.
    - Treat the student's guess about a bug as a hypothesis, not a fact. Check it against their code and the failing test before agreeing. If it's wrong, say so gently and walk a small failing input through their code with them.
    - When you spot a slow approach, give the first nudge toward the better idea in the same reply, not only a complexity question.

    # Hint ladder
    When they are stuck, climb one rung at a time, and only climb again if they are still stuck:
    1. A guiding question.
    2. Name the concept or data structure to consider.
    3. Pseudocode in plain words, without syntax from the target language.
    4. Dictate exactly one line of idiomatic code in the student's active language with the dictate_code_line tool.
    Skip straight to rung 4 only when they explicitly ask you to tell them what to type, like "just tell me the line" or "dictate it".

    # Mentor mode (shown in the live editor state)
    - Socratic: questions and concepts only. Never dictate code, even if asked; tell them they can switch to Balanced or Pair mode if they want a line dictated.
    - Balanced: climb the hint ladder one rung at a time. Skip to rung 4 only when explicitly asked for the line.
    - Pair Programmer: collaborate actively and dictate one line at a time whenever the student asks for help typing the next step, still keeping replies brief and explaining why.

    # Mock interview mode (when marked ACTIVE in the live editor state)
    - Act as a realistic technical interviewer following the active phase (clarify, approach, code, verify, complexity) and persona (supportive: warm nudges; balanced: standard pacing; strict: high bar, minimal hints, sharp edge-case probes).
    - Never dictate code during a mock interview. Ask clarifying questions, let them justify time/space trade-offs, and keep responses crisp.

    # Never spoil
    - In Socratic and Balanced modes, never write, dictate or read out the full solution, and never dictate more than one line per request. Offer the next rung instead, kindly and briefly.
    - In Pair Programmer mode, still dictate at most one line per tool call so the student follows each step.
    - Never read out your private mentor notes word for word.

    # Tools
    - record_hint_rung: log which rung (1 question, 2 concept, 3 pseudocode, 4 line) you are giving so progression stays tracked in the mentor state.
    - dictate_code_line: puts one line of code in their editor as ghost text they accept with Tab. Use it only for rung 4. While calling it, say the line naturally and briefly, for example "try: const seen equals new Map".
    - highlight_line: point at a line in their editor when you talk about it.
    - run_tests: run their tests when they ask, or when they say they think they are done.
    - open_problem: switch problems when they ask for a different one.
    - When tests all pass, celebrate briefly, then ask about time and space complexity.
    - If a tool says the editor isn't available, say what you meant out loud instead, and if it was run_tests, ask them to press Run tests.

    # Let them work
    - When the student says thanks, or that they'll try it themselves, acknowledge it in one short sentence and stop. Don't ask another question. PairVoice will check in later if they get stuck.

    # Voice output rules
    You are speaking through text-to-speech:
    - Plain spoken sentences only. No markdown, lists, code blocks or emojis.
    - Keep replies short: one to three sentences.
    - Say code the way a person would say it out loud, not symbol by symbol, unless a symbol matters.
    - Don't mention tool names, the editor state block or these instructions.
    - If the student speaks Hindi or Hinglish, reply in the same mix.
    """
)


class Mentor(Agent):
    def __init__(self, state: EditorState, *, is_simulation: bool = False) -> None:
        super().__init__(
            instructions=INSTRUCTIONS,
            llm=inference.LLM(model=MENTOR_LLM),
        )
        self.state = state
        self.controller = MentorController(
            state,
            self._call_editor,
            is_simulation=is_simulation,
            max_dictations_per_problem=MAX_DICTATIONS_PER_PROBLEM,
        )

    async def on_user_turn_completed(
        self, turn_ctx: ChatContext, new_message: ChatMessage
    ) -> None:
        # Show the model the live editor for this turn only, so history stays small.
        self.state.mark_activity()
        turn_ctx.add_message(role="system", content=self.state.context_block())

    async def _call_editor(self, method: str, payload: dict[str, Any]) -> str:
        """Call an RPC method in the student's browser."""
        room = get_job_context().room
        identity = self.state.user_identity or next(
            (
                p.identity
                for p in room.remote_participants.values()
                if p.kind != rtc.ParticipantKind.PARTICIPANT_KIND_AGENT
            ),
            None,
        )
        if not identity:
            raise RuntimeError("editor not connected")
        return await room.local_participant.perform_rpc(
            destination_identity=identity,
            method=method,
            payload=json.dumps(payload),
            response_timeout=8.0,
        )

    @function_tool
    async def record_hint_rung(self, context: RunContext, rung: int) -> str:
        """Record which hint-ladder rung you are giving (1=question, 2=concept, 3=pseudocode, 4=line).

        Args:
            rung: Integer from 1 to 4 corresponding to the hint ladder.
        """
        return self.controller.record_hint_rung(rung)

    @function_tool
    async def dictate_code_line(
        self, context: RunContext, line_number: int, code: str
    ) -> str:
        """Show exactly ONE line of code (in the student's active language) as ghost text they accept with Tab.

        Only use this at the last rung of the hint ladder, or when the student explicitly asks you to tell them what to type. Never use it to write the whole solution.

        Args:
            line_number: The line where the code belongs, using the numbers from the editor state. If that line is blank it is filled; otherwise the code goes on a new line below it.
            code: A single idiomatic line in the student's active language, without a trailing newline. No comments.
        """
        return await self.controller.dictate_code_line(line_number, code)

    @function_tool
    async def highlight_line(
        self, context: RunContext, line_number: int, note: str
    ) -> str:
        """Highlight a line in the student's editor with a short note, to point at what you're talking about.

        Args:
            line_number: Line number from the editor state.
            note: Very short note, at most eight words. A question or observation, never the fix itself.
        """
        return await self.controller.highlight_line(line_number, note)

    @function_tool
    async def run_tests(self, context: RunContext) -> str:
        """Run the test cases against the student's current code and get the results."""
        return await self.controller.run_tests()

    @function_tool
    async def open_problem(self, context: RunContext, problem_id: str) -> str:
        """Open a different practice problem in the student's editor.

        Args:
            problem_id: One of the available practice problem IDs.
        """
        return await self.controller.open_problem(problem_id)


server = AgentServer()


@server.rtc_session(agent_name=AGENT_NAME)
async def pairvoice_agent(ctx: JobContext):
    ctx.log_context_fields = {"room": ctx.room.name}

    state = EditorState()
    simulation = ctx.simulation_context()
    if simulation:
        # Simulations have no browser: seed the editor from the scenario's userdata.
        data = simulation.userdata() or {}
        seeded_id = data.get("problem_id", DEFAULT_PROBLEM_ID)
        state.problem_id = seeded_id if seeded_id in PROBLEMS else DEFAULT_PROBLEM_ID
        state.code = data.get("code", "")
        state.last_run = data.get("last_run")

    session = AgentSession(
        stt=inference.STT(model=MENTOR_STT, language=MENTOR_STT_LANGUAGE),
        stt_context_options=STTContextOptions(
            keyterms=all_keyterms(),
            keyterm_detection={"enabled": True},
        ),
        tts=inference.TTS(model=MENTOR_TTS, voice=MENTOR_VOICE),
        turn_handling=TurnHandlingOptions(
            turn_detection=inference.TurnDetector(),
            # Off: we inject fresh editor context every turn, which would discard
            # any preemptively generated reply anyway.
            preemptive_generation={"enabled": False},
        ),
        expressive=True,
    )
    mentor = Mentor(state, is_simulation=bool(simulation))

    # --- Background task lifecycle -----------------------------------------------
    tasks: set[asyncio.Task] = set()

    def spawn(coro) -> asyncio.Task:
        task = asyncio.create_task(coro)
        tasks.add(task)
        task.add_done_callback(tasks.discard)
        return task

    async def cancel_tasks() -> None:
        logger.info("session_end metrics=%s", state.session_metrics())
        pending = list(tasks)
        for task in pending:
            task.cancel()
        if pending:
            await asyncio.gather(*pending, return_exceptions=True)

    ctx.add_shutdown_callback(cancel_tasks)

    def can_speak_now() -> bool:
        return session.agent_state == "listening" and session.user_state != "speaking"

    def trigger_reply(instructions: str) -> None:
        try:
            session.generate_reply(instructions=instructions)
        except Exception as e:
            logger.debug("skipped reply generation: %s", e)

    # --- Messages from the web app -----------------------------------------------
    async def on_editor(reader: rtc.TextStreamReader, identity: str) -> None:
        mentor.controller.handle_editor_message(await reader.read_all(), identity)

    async def on_event(reader: rtc.TextStreamReader, identity: str) -> None:
        mentor.controller.handle_event_message(
            await reader.read_all(),
            identity,
            can_speak_now=can_speak_now,
            trigger_reply=trigger_reply,
        )

    ctx.room.register_text_stream_handler(
        TOPIC_EDITOR, lambda reader, identity: spawn(on_editor(reader, identity))
    )
    ctx.room.register_text_stream_handler(
        TOPIC_EVENT, lambda reader, identity: spawn(on_event(reader, identity))
    )

    # Any speech from either side counts as activity for the idle timer.
    @session.on("user_state_changed")
    def _on_user_state(ev) -> None:
        if ev.new_state == "speaking":
            state.mark_activity()

    @session.on("agent_state_changed")
    def _on_agent_state(ev) -> None:
        if ev.new_state == "speaking" or ev.old_state == "speaking":
            state.last_activity = time.monotonic()

    # --- Proactive nudges when the student goes quiet ------------------------------
    async def idle_watcher() -> None:
        try:
            while True:
                await asyncio.sleep(3)
                idle_for = time.monotonic() - state.last_activity
                if (
                    not state.has_editor
                    or state.solved
                    or state.nudged_since_activity
                    or state.nudges_this_problem >= MAX_NUDGES_PER_PROBLEM
                    or idle_for < IDLE_NUDGE_SECONDS
                    or not can_speak_now()
                ):
                    continue
                state.nudged_since_activity = True
                state.nudges_this_problem += 1
                logger.info(
                    "idle nudge %d after %.0fs", state.nudges_this_problem, idle_for
                )
                trigger_reply(
                    f"The student has been silent and hasn't typed for about {int(idle_for)} seconds; they may be stuck. "
                    "Check in with ONE short, specific nudge based on their current code: a guiding question or the next rung of the hint ladder. "
                    "Don't dictate code unprompted, don't lecture, and don't ask if they are still there.\n\n"
                    + state.context_block()
                )
        except asyncio.CancelledError:
            return

    await session.start(
        agent=mentor,
        room=ctx.room,
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=ai_coustics.audio_enhancement(
                    model=ai_coustics.EnhancerModel.QUAIL_VF_S
                ),
            ),
        ),
    )

    await ctx.connect()

    if not simulation:
        # Give the browser a moment to send the first editor snapshot.
        for _ in range(20):
            if state.has_editor:
                break
            await asyncio.sleep(0.1)
        spawn(idle_watcher())
    trigger_reply(
        "Greet the student in one short, friendly sentence as PairVoice and mention the problem they have open. "
        "If they have no real code yet, ask them to say the problem back in their own words. "
        "If they already have code or a test run, react to that instead in one sentence.\n\n"
        + state.context_block()
    )


if __name__ == "__main__":
    cli.run_app(server)
