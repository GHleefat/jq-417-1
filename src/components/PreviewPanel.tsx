import { Eye, ZoomIn } from 'lucide-react';
import { useGridStore } from '@/store/gridStore';
import { getPreviewStyle } from '@/utils/gridUtils';

export function PreviewPanel() {
  const { grid, areas, selectedAreaId, selectArea } = useGridStore();
  const placedAreas = areas.filter((a) => a.rowStart > 0 && a.colStart > 0);

  const colTracks = grid.colTracks.length >= grid.cols
    ? grid.colTracks.slice(0, grid.cols).join(' ')
    : `repeat(${grid.cols}, 1fr)`;
  const rowTracks = grid.rowTracks.length >= grid.rows
    ? grid.rowTracks.slice(0, grid.rows).join(' ')
    : `repeat(${grid.rows}, 1fr)`;

  return (
    <div className="bg-slate-900/80 border-t border-slate-700/50 flex flex-col shrink-0">
      <div className="p-3 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <Eye className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              实时预览
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                {grid.rows} × {grid.cols}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500">真实 Grid 布局渲染效果</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <ZoomIn className="w-3.5 h-3.5" />
          <span>100%</span>
        </div>
      </div>

      <div className="p-4">
        <div
          className="w-full bg-slate-950/80 rounded-xl p-4 border border-slate-800/50"
          style={{ minHeight: '240px' }}
        >
          <div
            className="w-full h-full"
            style={{
              display: 'grid',
              gridTemplateColumns: colTracks,
              gridTemplateRows: rowTracks,
              gap: `${grid.rowGap} ${grid.colGap}`,
              minHeight: '208px',
            }}
          >
            {placedAreas.length === 0 && (
              <div
                style={{ gridColumn: '1 / -1', gridRow: '1 / -1' }}
                className="flex items-center justify-center rounded-xl border-2 border-dashed border-slate-700/50"
              >
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-slate-800/50 flex items-center justify-center">
                    <Eye className="w-6 h-6 text-slate-600" />
                  </div>
                  <p className="text-xs text-slate-600">将命名区域拖拽到网格中</p>
                </div>
              </div>
            )}

            {placedAreas.map((area) => {
              const isSelected = selectedAreaId === area.id;
              return (
                <div
                  key={area.id}
                  onClick={() => selectArea(area.id)}
                  className={`relative rounded-lg cursor-pointer overflow-hidden transition-all duration-200 ${
                    isSelected ? 'ring-2 ring-white/60 ring-offset-2 ring-offset-slate-950 z-10' : 'hover:brightness-110'
                  }`}
                  style={getPreviewStyle(area)}
                >
                  {area.previewContent ? (
                    <div className="absolute inset-0 overflow-auto p-2">
                      <div className="text-[11px] leading-relaxed whitespace-pre-wrap" style={{ color: area.color }}>
                        {area.previewContent}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1">
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold"
                        style={{ backgroundColor: `${area.color}33`, color: area.color }}
                      >
                        .{area.name}
                      </span>
                      <span className="text-[9px] opacity-50" style={{ color: area.color }}>
                        {area.minWidth || 'auto'} × {area.minHeight || 'auto'}
                      </span>
                    </div>
                  )}

                  <div
                    className="absolute top-1 right-1 text-[8px] font-bold px-1 py-0.5 rounded opacity-80"
                    style={{ backgroundColor: `${area.color}44`, color: area.color }}
                  >
                    {area.rowStart},{area.colStart}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
