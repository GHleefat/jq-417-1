import { LayoutGrid, Plus, Minus, RotateCcw, ChevronsUpDown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useGridStore, PRESETS } from '@/store/gridStore';

export function Toolbar() {
  const { grid, addRow, removeRow, addCol, removeCol, resetAll, loadPreset, setGridConfig } = useGridStore();
  const [presetOpen, setPresetOpen] = useState(false);

  return (
    <header className="h-16 bg-slate-900/95 backdrop-blur border-b border-slate-700/50 px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <LayoutGrid className="w-5 h-5 text-slate-900" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">GridLab</h1>
          <p className="text-[11px] text-slate-400 -mt-0.5">CSS Grid 可视化编辑器</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">行</span>
            <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
              <button
                onClick={removeRow}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-white bg-slate-800/50 py-1">
                {grid.rows}
              </span>
              <button
                onClick={addRow}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="w-px h-6 bg-slate-700" />

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">列</span>
            <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
              <button
                onClick={removeCol}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-white bg-slate-800/50 py-1">
                {grid.cols}
              </span>
              <button
                onClick={addCol}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="w-px h-6 bg-slate-700" />

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">间距</span>
            <select
              value={grid.rowGap}
              onChange={(e) => setGridConfig({ rowGap: e.target.value, colGap: e.target.value })}
              className="bg-slate-800 border border-slate-700 rounded-lg text-sm text-white px-3 py-1.5 focus:outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="0px">0px</option>
              <option value="4px">4px</option>
              <option value="8px">8px</option>
              <option value="12px">12px</option>
              <option value="16px">16px</option>
              <option value="24px">24px</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setPresetOpen(!presetOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm text-white transition-colors"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="font-medium">预设模板</span>
              <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {presetOpen && (
              <div className="absolute top-full right-0 mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                {Object.entries(PRESETS).map(([name, preset]) => (
                  <button
                    key={name}
                    onClick={() => {
                      loadPreset(preset);
                      setPresetOpen(false);
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-700 hover:text-white transition-colors border-b border-slate-700/50 last:border-0"
                  >
                    <div className="font-medium">{name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {preset.grid.rows}×{preset.grid.cols} · {preset.areas.length} 个区域
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={resetAll}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 rounded-xl text-sm text-rose-400 hover:text-rose-300 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="font-medium">重置</span>
          </button>
        </div>
      </div>
    </header>
  );
}
