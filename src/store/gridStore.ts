import { create } from 'zustand';
import { Area, GridState, AREA_COLORS } from '@/types';
import { generateId, canPlaceArea } from '@/utils/gridUtils';

interface Preset {
  grid: GridState;
  areas: Area[];
}

interface AppState {
  grid: GridState;
  areas: Area[];
  selectedAreaId: string | null;
  nextColorIndex: number;

  setGridConfig: (config: Partial<GridState>) => void;
  addRow: () => void;
  removeRow: () => void;
  addCol: () => void;
  removeCol: () => void;

  addArea: (areaData?: Partial<Area>) => void;
  updateArea: (id: string, updates: Partial<Area>) => void;
  deleteArea: (id: string) => void;
  selectArea: (id: string | null) => void;

  placeArea: (id: string, rowStart: number, colStart: number) => boolean;
  moveArea: (id: string, rowStart: number, colStart: number) => boolean;
  resizeArea: (id: string, rowSpan: number, colSpan: number) => boolean;
  unplaceArea: (id: string) => void;

  resetAll: () => void;
  loadPreset: (preset: Preset) => void;
}

const defaultGrid: GridState = {
  rows: 4,
  cols: 4,
  rowGap: '8px',
  colGap: '8px',
  rowTracks: [],
  colTracks: [],
};

export const PRESETS: Record<string, Preset> = {
  '经典后台布局': {
    grid: {
      rows: 3,
      cols: 4,
      rowGap: '8px',
      colGap: '8px',
      rowTracks: ['60px', '1fr', '40px'],
      colTracks: ['200px', '1fr', '1fr', '1fr'],
    },
    areas: [
      {
        id: generateId(),
        name: 'header',
        color: AREA_COLORS[0],
        rowStart: 1,
        colStart: 1,
        rowSpan: 1,
        colSpan: 4,
      },
      {
        id: generateId(),
        name: 'sidebar',
        color: AREA_COLORS[1],
        rowStart: 2,
        colStart: 1,
        rowSpan: 2,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'main',
        color: AREA_COLORS[2],
        rowStart: 2,
        colStart: 2,
        rowSpan: 1,
        colSpan: 3,
      },
      {
        id: generateId(),
        name: 'footer',
        color: AREA_COLORS[3],
        rowStart: 3,
        colStart: 2,
        rowSpan: 1,
        colSpan: 3,
      },
    ],
  },
  '博客页面布局': {
    grid: {
      rows: 4,
      cols: 3,
      rowGap: '12px',
      colGap: '12px',
      rowTracks: ['80px', '1fr', '1fr', '60px'],
      colTracks: ['1fr', '300px'],
    },
    areas: [
      {
        id: generateId(),
        name: 'nav',
        color: AREA_COLORS[4],
        rowStart: 1,
        colStart: 1,
        rowSpan: 1,
        colSpan: 3,
      },
      {
        id: generateId(),
        name: 'content',
        color: AREA_COLORS[5],
        rowStart: 2,
        colStart: 1,
        rowSpan: 2,
        colSpan: 2,
      },
      {
        id: generateId(),
        name: 'widget',
        color: AREA_COLORS[6],
        rowStart: 2,
        colStart: 3,
        rowSpan: 2,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'footer',
        color: AREA_COLORS[7],
        rowStart: 4,
        colStart: 1,
        rowSpan: 1,
        colSpan: 3,
      },
    ],
  },
  '仪表盘布局': {
    grid: {
      rows: 4,
      cols: 4,
      rowGap: '12px',
      colGap: '12px',
      rowTracks: ['64px', '1fr', '1fr', '1fr'],
      colTracks: ['1fr', '1fr', '1fr', '1fr'],
    },
    areas: [
      {
        id: generateId(),
        name: 'topbar',
        color: AREA_COLORS[8],
        rowStart: 1,
        colStart: 1,
        rowSpan: 1,
        colSpan: 4,
      },
      {
        id: generateId(),
        name: 'stats1',
        color: AREA_COLORS[0],
        rowStart: 2,
        colStart: 1,
        rowSpan: 1,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'stats2',
        color: AREA_COLORS[1],
        rowStart: 2,
        colStart: 2,
        rowSpan: 1,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'stats3',
        color: AREA_COLORS[2],
        rowStart: 2,
        colStart: 3,
        rowSpan: 1,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'stats4',
        color: AREA_COLORS[3],
        rowStart: 2,
        colStart: 4,
        rowSpan: 1,
        colSpan: 1,
      },
      {
        id: generateId(),
        name: 'chart',
        color: AREA_COLORS[4],
        rowStart: 3,
        colStart: 1,
        rowSpan: 2,
        colSpan: 3,
      },
      {
        id: generateId(),
        name: 'activity',
        color: AREA_COLORS[5],
        rowStart: 3,
        colStart: 4,
        rowSpan: 2,
        colSpan: 1,
      },
    ],
  },
};

export const useGridStore = create<AppState>((set, get) => ({
  grid: defaultGrid,
  areas: [],
  selectedAreaId: null,
  nextColorIndex: 0,

  setGridConfig: (config) =>
    set((state) => ({
      grid: { ...state.grid, ...config },
    })),

  addRow: () =>
    set((state) => {
      const newRows = state.grid.rows + 1;
      const newRowTracks = [...state.grid.rowTracks];
      while (newRowTracks.length < newRows) newRowTracks.push('1fr');
      return {
        grid: { ...state.grid, rows: newRows, rowTracks: newRowTracks },
      };
    }),

  removeRow: () =>
    set((state) => {
      const newRows = Math.max(1, state.grid.rows - 1);
      const newAreas = state.areas.map((a) => {
        if (a.rowStart === 0) return a;
        if (a.rowStart + a.rowSpan - 1 > newRows) {
          const newRowSpan = Math.max(1, newRows - a.rowStart + 1);
          return { ...a, rowSpan: newRowSpan };
        }
        return a;
      }).filter((a) => a.rowSpan > 0);
      return {
        grid: { ...state.grid, rows: newRows, rowTracks: state.grid.rowTracks.slice(0, newRows) },
        areas: newAreas,
      };
    }),

  addCol: () =>
    set((state) => {
      const newCols = state.grid.cols + 1;
      const newColTracks = [...state.grid.colTracks];
      while (newColTracks.length < newCols) newColTracks.push('1fr');
      return {
        grid: { ...state.grid, cols: newCols, colTracks: newColTracks },
      };
    }),

  removeCol: () =>
    set((state) => {
      const newCols = Math.max(1, state.grid.cols - 1);
      const newAreas = state.areas.map((a) => {
        if (a.colStart === 0) return a;
        if (a.colStart + a.colSpan - 1 > newCols) {
          const newColSpan = Math.max(1, newCols - a.colStart + 1);
          return { ...a, colSpan: newColSpan };
        }
        return a;
      }).filter((a) => a.colSpan > 0);
      return {
        grid: { ...state.grid, cols: newCols, colTracks: state.grid.colTracks.slice(0, newCols) },
        areas: newAreas,
      };
    }),

  addArea: (areaData) =>
    set((state) => {
      const color = areaData?.color || AREA_COLORS[state.nextColorIndex % AREA_COLORS.length];
      const defaultName = `area${state.areas.length + 1}`;
      const newArea: Area = {
        id: generateId(),
        name: defaultName,
        color,
        rowStart: 0,
        colStart: 0,
        rowSpan: 1,
        colSpan: 1,
        ...areaData,
      };
      return {
        areas: [...state.areas, newArea],
        nextColorIndex: areaData?.color ? state.nextColorIndex : state.nextColorIndex + 1,
        selectedAreaId: newArea.id,
      };
    }),

  updateArea: (id, updates) =>
    set((state) => ({
      areas: state.areas.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),

  deleteArea: (id) =>
    set((state) => ({
      areas: state.areas.filter((a) => a.id !== id),
      selectedAreaId: state.selectedAreaId === id ? null : state.selectedAreaId,
    })),

  selectArea: (id) => set({ selectedAreaId: id }),

  placeArea: (id, rowStart, colStart) => {
    const state = get();
    const area = state.areas.find((a) => a.id === id);
    if (!area) return false;

    const target = { ...area, rowStart, colStart };
    if (!canPlaceArea(state.areas, target, state.grid.rows, state.grid.cols, id)) return false;

    set({
      areas: state.areas.map((a) => (a.id === id ? { ...a, rowStart, colStart } : a)),
      selectedAreaId: id,
    });
    return true;
  },

  moveArea: (id, rowStart, colStart) => {
    const state = get();
    const area = state.areas.find((a) => a.id === id);
    if (!area) return false;

    const target = { ...area, rowStart, colStart };
    if (!canPlaceArea(state.areas, target, state.grid.rows, state.grid.cols, id)) return false;

    set({
      areas: state.areas.map((a) => (a.id === id ? { ...a, rowStart, colStart } : a)),
    });
    return true;
  },

  resizeArea: (id, rowSpan, colSpan) => {
    const state = get();
    const area = state.areas.find((a) => a.id === id);
    if (!area) return false;

    const target = { ...area, rowSpan: Math.max(1, rowSpan), colSpan: Math.max(1, colSpan) };
    if (!canPlaceArea(state.areas, target, state.grid.rows, state.grid.cols, id)) return false;

    set({
      areas: state.areas.map((a) =>
        a.id === id ? { ...a, rowSpan: Math.max(1, rowSpan), colSpan: Math.max(1, colSpan) } : a
      ),
    });
    return true;
  },

  unplaceArea: (id) =>
    set((state) => ({
      areas: state.areas.map((a) =>
        a.id === id ? { ...a, rowStart: 0, colStart: 0 } : a
      ),
    })),

  resetAll: () =>
    set({
      grid: defaultGrid,
      areas: [],
      selectedAreaId: null,
      nextColorIndex: 0,
    }),

  loadPreset: (preset) =>
    set({
      grid: { ...preset.grid },
      areas: preset.areas.map((a) => ({ ...a })),
      selectedAreaId: null,
      nextColorIndex: preset.areas.length,
    }),
}));
