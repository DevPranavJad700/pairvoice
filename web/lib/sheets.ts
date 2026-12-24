export type ConcreteSheetId = 'neetcode-150' | 'striver-a2z' | 'love-babbar-450';
export type SheetId = ConcreteSheetId | 'all';

export interface SheetPlacement {
  section: string;
  sectionOrder: number;
  order: number;
  subtopic?: string;
}

export interface SheetAwareEntry {
  section: string;
  sectionOrder: number;
  order: number;
  subtopic?: string;
  sheets: string[];
  sheetPlacements: Partial<Record<ConcreteSheetId, SheetPlacement>>;
}

export interface SheetMeta {
  id: SheetId;
  label: string;
  shortLabel: string;
  description: string;
  badge: string;
}

export const DEFAULT_SHEET: SheetId = 'neetcode-150';

export const SHEETS: SheetMeta[] = [
  {
    id: 'neetcode-150',
    label: 'NeetCode 150',
    shortLabel: 'NC150',
    description: '150 curated interview patterns across 18 core sections.',
    badge: 'Complete',
  },
  {
    id: 'striver-a2z',
    label: 'Striver A2Z',
    shortLabel: 'A2Z',
    description:
      'Complete 18-step DSA roadmap — basics through dynamic programming, tries, and advanced strings with shared NeetCode 150 progress.',
    badge: 'Complete · 18 Steps',
  },
  {
    id: 'love-babbar-450',
    label: 'Love Babbar 450',
    shortLabel: 'LB450',
    description:
      'Complete 15-topic Love Babbar 450 sheet — every coding question included, synced with NeetCode 150 and Striver A2Z.',
    badge: 'Complete · 15 Topics',
  },
  {
    id: 'all',
    label: 'All Unique',
    shortLabel: 'All',
    description: 'Every unique problem across all sheets with shared progress tracking.',
    badge: 'Unified',
  },
];

const SHEET_MAP = new Map<string, SheetMeta>(SHEETS.map((s) => [s.id, s]));

export function parseSheetId(raw: string | null | undefined): SheetId {
  if (raw && SHEET_MAP.has(raw)) {
    return raw as SheetId;
  }
  return DEFAULT_SHEET;
}

export function getSheetMeta(sheet: SheetId): SheetMeta {
  return SHEET_MAP.get(sheet) ?? SHEETS[0];
}

export function sheetQuery(sheet: SheetId): string {
  return sheet === DEFAULT_SHEET ? '' : `?sheet=${encodeURIComponent(sheet)}`;
}

export function concreteSheetLabel(id: string): string {
  if (id === 'neetcode-150') return 'NeetCode 150';
  if (id === 'striver-a2z') return 'Striver A2Z';
  if (id === 'love-babbar-450') return 'Love Babbar 450';
  return id;
}

export function concreteSheetShort(id: string): string {
  if (id === 'neetcode-150') return 'NC150';
  if (id === 'striver-a2z') return 'A2Z';
  if (id === 'love-babbar-450') return 'LB450';
  return id;
}

export function resolveForSheet<T extends SheetAwareEntry>(items: T[], sheet: SheetId): T[] {
  if (sheet === 'all') {
    return [...items].sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order);
  }
  const projected: T[] = [];
  for (const item of items) {
    if (!item.sheets.includes(sheet)) continue;
    const pl = item.sheetPlacements[sheet];
    projected.push(
      pl
        ? {
            ...item,
            section: pl.section,
            sectionOrder: pl.sectionOrder,
            order: pl.order,
            subtopic: pl.subtopic ?? item.subtopic,
          }
        : item
    );
  }
  return projected.sort((a, b) => a.sectionOrder - b.sectionOrder || a.order - b.order);
}
