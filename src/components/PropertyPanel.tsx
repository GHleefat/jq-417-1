import { Settings, Palette, Maximize2, AlignJustify } from 'lucide-react';
import { useGridStore } from '@/store/gridStore';
import { AREA_COLORS } from '@/types';

export function PropertyPanel() {
  const { areas, selectedAreaId, updateArea, grid, setGridConfig } = useGridStore();
  const selectedArea = areas.find((a) => a.id === selectedAreaId);

  return (
    <aside className="w-80 bg-slate-900/80 border-l border-slate-700/50 flex flex-col shrink-0 overflow-y-auto">
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
            <Settings className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">属性配置</h2>
            <p className="text-[11px] text-slate-500">
              {selectedArea ? '编辑选中区域' : '选择区域进行编辑'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {!selectedArea && (
          <div>
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Maximize2 className="w-3 h-3" />
              网格全局配置
            </h3>
            <div className="space-y-3 bg-slate-800/50 rounded-xl p-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">行轨道尺寸</label>
                <div className="space-y-1.5">
                  {Array.from({ length: grid.rows }).map((_, i) => {
                    const currentTrack = grid.rowTracks[i] || '1fr';
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-600 w-6">R{i + 1}</span>
                        <input
                          type="text"
                          value={currentTrack}
                          onChange={(e) => {
                            const newTracks = [...grid.rowTracks];
                            while (newTracks.length < grid.rows) newTracks.push('1fr');
                            newTracks[i] = e.target.value;
                            setGridConfig({ rowTracks: newTracks });
                          }}
                          placeholder="1fr"
                          className="flex-1 bg-slate-900/60 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">列轨道尺寸</label>
                <div className="space-y-1.5">
                  {Array.from({ length: grid.cols }).map((_, i) => {
                    const currentTrack = grid.colTracks[i] || '1fr';
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-600 w-6">C{i + 1}</span>
                        <input
                          type="text"
                          value={currentTrack}
                          onChange={(e) => {
                            const newTracks = [...grid.colTracks];
                            while (newTracks.length < grid.cols) newTracks.push('1fr');
                            newTracks[i] = e.target.value;
                            setGridConfig({ colTracks: newTracks });
                          }}
                          placeholder="1fr"
                          className="flex-1 bg-slate-900/60 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedArea && (
          <>
            <div className="flex items-center gap-3 p-3 rounded-xl border"
              style={{ backgroundColor: `${selectedArea.color}11`, borderColor: `${selectedArea.color}44` }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${selectedArea.color}33`, border: `2px solid ${selectedArea.color}` }}
              >
                <span className="text-sm font-bold" style={{ color: selectedArea.color }}>
                  {selectedArea.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{selectedArea.name}</p>
                <p className="text-[10px] text-slate-500">
                  位置 ({selectedArea.rowStart}, {selectedArea.colStart}) · {selectedArea.rowSpan}×{selectedArea.colSpan}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <AlignJustify className="w-3 h-3" />
                基本信息
              </h3>
              <div className="space-y-3 bg-slate-800/50 rounded-xl p-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1.5">区域名称</label>
                  <input
                    type="text"
                    value={selectedArea.name}
                    onChange={(e) => updateArea(selectedArea.id, { name: e.target.value.replace(/\s+/g, '_') })}
                    className="w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1.5">最小宽度</label>
                    <input
                      type="text"
                      value={selectedArea.minWidth || ''}
                      onChange={(e) => updateArea(selectedArea.id, { minWidth: e.target.value })}
                      placeholder="0px"
                      className="w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1.5">最小高度</label>
                    <input
                      type="text"
                      value={selectedArea.minHeight || ''}
                      onChange={(e) => updateArea(selectedArea.id, { minHeight: e.target.value })}
                      placeholder="0px"
                      className="w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Palette className="w-3 h-3" />
                显示颜色
              </h3>
              <div className="bg-slate-800/50 rounded-xl p-3">
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {AREA_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateArea(selectedArea.id, { color })}
                      className={`w-full aspect-square rounded-lg border-2 transition-all hover:scale-105 ${
                        selectedArea.color === color
                          ? 'border-white scale-105 shadow-lg'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: `${color}55`, boxShadow: selectedArea.color === color ? `0 0 12px ${color}88` : 'none' }}
                    >
                      <div className="w-full h-full rounded-md" style={{ backgroundColor: color, opacity: 0.7 }} />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-slate-400 whitespace-nowrap">自定义</label>
                  <div className="relative flex-1">
                    <input
                      type="color"
                      value={selectedArea.color}
                      onChange={(e) => updateArea(selectedArea.id, { color: e.target.value })}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-700 rounded-lg px-2 py-1.5">
                      <div
                        className="w-5 h-5 rounded-md border border-slate-600 shrink-0"
                        style={{ backgroundColor: selectedArea.color }}
                      />
                      <span className="text-xs font-mono text-slate-300 uppercase">{selectedArea.color}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                🌐 预览内容
              </h3>
              <div className="bg-slate-800/50 rounded-xl p-3">
                <textarea
                  value={selectedArea.previewContent || ''}
                  onChange={(e) => updateArea(selectedArea.id, { previewContent: e.target.value })}
                  rows={4}
                  placeholder="输入子元素预览内容..."
                  className="w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors resize-none"
                />
                <p className="text-[10px] text-slate-600 mt-1.5">用于在预览区域展示子元素的放置效果</p>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
