/**
 * Lazily transpiles TypeScript to ES2022 JavaScript in the browser so TS code
 * runs inside the exact same sandboxed Web Worker without bundling the compiler
 * into the initial `/` chunk.
 */
export async function transpileTypeScript(source: string): Promise<{
  code?: string;
  error?: string;
}> {
  try {
    const ts = await import('typescript');
    const result = ts.transpileModule(source, {
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
        strict: false,
        removeComments: false,
      },
    });
    const fatal = (result.diagnostics ?? []).find(
      (d) => d.category === ts.DiagnosticCategory.Error
    );
    if (fatal) {
      const message = ts.flattenDiagnosticMessageText(fatal.messageText, '\n');
      return { error: `TypeScript error: ${message}` };
    }
    return { code: result.outputText };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? `Could not load TypeScript transpiler: ${err.message}`
          : 'Could not load TypeScript transpiler.',
    };
  }
}
