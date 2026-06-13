export interface GridState {
  rows: number;
  cols: number;
  rowGap: string;
  colGap: string;
  rowTracks: string[];
  colTracks: string[];
}

export interface Area {
  id: string;
  name: string;
  color: string;
  rowStart: number;
  colStart: number;
  rowSpan: number;
  colSpan: number;
  minWidth?: string;
  minHeight?: string;
  previewContent?: string;
}

export type ResizeDirection = 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export const AREA_COLORS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#6366f1',
  '#84cc16',
];
