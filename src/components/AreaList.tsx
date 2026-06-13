import { Plus, Trash2, GripVertical, Eye, EyeOff } from 'lucide-react';
import { useGridStore } from '@/store/gridStore';

export function AreaList() {
  const { areas, addArea, deleteArea, selectArea, selectedAreaId, updateArea } = useGridStore();
  const unplacedAreas = areas.filter((a) => a.rowStart === 0 || a.colStart === 0);
  const placedAreas = areas.filter((a) => a.rowStart > 0 && a.colStart > 0);

  const handleDragStart = (e: React.DragEvent, areaId: string) => {
    e.dataTransfer.setData('areaId', areaId);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-72 bg-slate-900/80 border-r border-slate-700/50 flex flex-col shrink-0">
      <div className="p-4 border-b border-slate-700/50">
        <button
          onClick={() => addArea()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 rounded-xl text-white font-medium text-sm shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          新建命名区域
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <EyeOff className="w-3 h-3" />
              未放置 ({unplacedAreas.length})
            </h3>
          </div>
          {unplacedAreas.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-600">拖拽卡片到右侧网格</p>
            </div>
          ) : (
            <div className="space-y-2">
              {unplacedAreas.map((area) => (
                <div
                  key={area.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, area.id)}
                  onClick={() => selectArea(area.id)}
                  className={`group relative flex items-center gap-3 p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all ${
                    selectedAreaId === area.id
                      ? 'border-white/50 bg-slate-800 shadow-lg'
                      : 'border-slate-700/50 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  <div className="absolute left-1 text-slate-600 group-hover:text-slate-400 transition-colors">
                    <GripVertical className="w-3 h-3" />
                  </div>
                  <div
                    className="w-8 h-8 rounded-lg ml-3 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${area.color}33`, border: `2px solid ${area.color}` }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: area.color }}>
                      {area.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={area.name}
                      onChange={(e) => updateArea(area.id, { name: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-transparent text-sm text-white font-medium outline-none focus:bg-slate-700/50 rounded px-1.5 py-0.5 -mx-1.5"
                    />
                    <p className="text-[10px] text-slate-500 mt-0.5">{area.rowSpan}×{area.colSpan}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteArea(area.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-3 h-3" />
              已放置 ({placedAreas.length})
            </h3>
          </div>
          {placedAreas.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-600">暂无已放置区域</p>
            </div>
          ) : (
            <div className="space-y-2">
              {placedAreas.map((area) => (
                <div
                  key={area.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, area.id)}
                  onClick={() => selectArea(area.id)}
                  className={`group relative flex items-center gap-3 p-3 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all ${
                    selectedAreaId === area.id
                      ? 'border-white/50 bg-slate-800 shadow-lg'
                      : 'border-slate-700/50 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  <div className="absolute left-1 text-slate-600 group-hover:text-slate-400 transition-colors">
                    <GripVertical className="w-3 h-3" />
                  </div>
                  <div
                    className="w-8 h-8 rounded-lg ml-3 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${area.color}33`, border: `2px solid ${area.color}` }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: area.color }}>
                      {area.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={area.name}
                      onChange={(e) => updateArea(area.id, { name: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-transparent text-sm text-white font-medium outline-none focus:bg-slate-700/50 rounded px-1.5 py-0.5 -mx-1.5"
                    />
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      ({area.rowStart},{area.colStart}) · {area.rowSpan}×{area.colSpan}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteArea(area.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
