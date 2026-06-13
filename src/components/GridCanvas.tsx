import { useState, useRef, useEffect } from 'react';
import { useGridStore } from '@/store/gridStore';
import { Area, ResizeDirection } from '@/types';
import { cn } from '@/lib/utils';

export function GridCanvas() {
  const { grid, areas, selectedAreaId, selectArea, placeArea, moveArea, resizeArea, unplaceArea } = useGridStore();
  const [hoverCell, setHoverCell] = useState<{ row: number; col: number } | null>(null);
  const [draggingAreaId, setDraggingAreaId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [resizing, setResizing] = useState<{ areaId: string; direction: ResizeDirection; startX: number; startY: number; initialRowSpan: number; initialColSpan: number; initialRowStart: number; initialColStart: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cellSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });

  const placedAreas = areas.filter((a) => a.rowStart > 0 && a.colStart > 0);
  const draggingArea = draggingAreaId ? areas.find((a) => a.id === draggingAreaId) : null;

  const getCellFromPoint = (clientX: number, clientY: number): { row: number; col: number } | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const colGap = parseFloat(grid.colGap) || 0;
    const rowGap = parseFloat(grid.rowGap) || 0;
    const totalGapX = (grid.cols - 1) * colGap;
    const totalGapY = (grid.rows - 1) * rowGap;
    const cellWidth = (rect.width - totalGapX) / grid.cols;
    const cellHeight = (rect.height - totalGapY) / grid.rows;

    cellSizeRef.current = { width: cellWidth + colGap, height: cellHeight + rowGap };

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;

    const col = Math.floor(x / (cellWidth + colGap)) + 1;
    const row = Math.floor(y / (cellHeight + rowGap)) + 1;

    return {
      row: Math.min(Math.max(1, row), grid.rows),
      col: Math.min(Math.max(1, col), grid.cols),
    };
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cell = getCellFromPoint(e.clientX, e.clientY);
    setHoverCell(cell);
  };

  const handleDragLeave = () => {
    setHoverCell(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const areaId = e.dataTransfer.getData('areaId');
    const cell = getCellFromPoint(e.clientX, e.clientY);

    if (areaId && cell) {
      const area = areas.find((a) => a.id === areaId);
      if (area) {
        if (area.rowStart === 0) {
          placeArea(areaId, cell.row, cell.col);
        } else {
          const targetRow = cell.row - dragOffset.row;
          const targetCol = cell.col - dragOffset.col;
          moveArea(areaId, targetRow, targetCol);
        }
      }
    }
    setHoverCell(null);
    setDraggingAreaId(null);
  };

  const handleBlockDragStart = (e: React.DragEvent, area: Area) => {
    if (resizing) return;
    e.dataTransfer.setData('areaId', area.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingAreaId(area.id);

    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (cell) {
      setDragOffset({
        row: cell.row - area.rowStart,
        col: cell.col - area.colStart,
      });
    }

    setTimeout(() => selectArea(area.id), 0);
  };

  const handleBlockDragEnd = () => {
    setDraggingAreaId(null);
    setHoverCell(null);
  };

  const handleResizeStart = (e: React.MouseEvent, area: Area, direction: ResizeDirection) => {
    e.preventDefault();
    e.stopPropagation();
    selectArea(area.id);

    setResizing({
      areaId: area.id,
      direction,
      startX: e.clientX,
      startY: e.clientY,
      initialRowSpan: area.rowSpan,
      initialColSpan: area.colSpan,
      initialRowStart: area.rowStart,
      initialColStart: area.colStart,
    });
  };

  useEffect(() => {
    if (!resizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizing.startX;
      const deltaY = e.clientY - resizing.startY;
      const cellW = cellSizeRef.current.width || 80;
      const cellH = cellSizeRef.current.height || 60;

      const colDelta = Math.round(deltaX / cellW);
      const rowDelta = Math.round(deltaY / cellH);

      let newRowSpan = resizing.initialRowSpan;
      let newColSpan = resizing.initialColSpan;
      let newRowStart = resizing.initialRowStart;
      let newColStart = resizing.initialColStart;

      switch (resizing.direction) {
        case 'bottom':
          newRowSpan = Math.max(1, resizing.initialRowSpan + rowDelta);
          break;
        case 'right':
          newColSpan = Math.max(1, resizing.initialColSpan + colDelta);
          break;
        case 'bottom-right':
          newRowSpan = Math.max(1, resizing.initialRowSpan + rowDelta);
          newColSpan = Math.max(1, resizing.initialColSpan + colDelta);
          break;
        case 'top':
          const topDelta = -rowDelta;
          if (topDelta >= 0) {
            newRowSpan = resizing.initialRowSpan + topDelta;
            newRowStart = resizing.initialRowStart - topDelta;
          } else {
            newRowSpan = Math.max(1, resizing.initialRowSpan - Math.abs(topDelta));
          }
          break;
        case 'left':
          const leftDelta = -colDelta;
          if (leftDelta >= 0) {
            newColSpan = resizing.initialColSpan + leftDelta;
            newColStart = resizing.initialColStart - leftDelta;
          } else {
            newColSpan = Math.max(1, resizing.initialColSpan - Math.abs(leftDelta));
          }
          break;
        case 'top-left':
          const tlRowDelta = -rowDelta;
          const tlColDelta = -colDelta;
          if (tlRowDelta >= 0) {
            newRowSpan = resizing.initialRowSpan + tlRowDelta;
            newRowStart = resizing.initialRowStart - tlRowDelta;
          } else {
            newRowSpan = Math.max(1, resizing.initialRowSpan - Math.abs(tlRowDelta));
          }
          if (tlColDelta >= 0) {
            newColSpan = resizing.initialColSpan + tlColDelta;
            newColStart = resizing.initialColStart - tlColDelta;
          } else {
            newColSpan = Math.max(1, resizing.initialColSpan - Math.abs(tlColDelta));
          }
          break;
        case 'top-right':
          const trRowDelta = -rowDelta;
          if (trRowDelta >= 0) {
            newRowSpan = resizing.initialRowSpan + trRowDelta;
            newRowStart = resizing.initialRowStart - trRowDelta;
          } else {
            newRowSpan = Math.max(1, resizing.initialRowSpan - Math.abs(trRowDelta));
          }
          newColSpan = Math.max(1, resizing.initialColSpan + colDelta);
          break;
        case 'bottom-left':
          const blColDelta = -colDelta;
          if (blColDelta >= 0) {
            newColSpan = resizing.initialColSpan + blColDelta;
            newColStart = resizing.initialColStart - blColDelta;
          } else {
            newColSpan = Math.max(1, resizing.initialColSpan - Math.abs(blColDelta));
          }
          newRowSpan = Math.max(1, resizing.initialRowSpan + rowDelta);
          break;
      }

      if (newRowStart < 1) {
        newRowSpan -= (1 - newRowStart);
        newRowStart = 1;
      }
      if (newColStart < 1) {
        newColSpan -= (1 - newColStart);
        newColStart = 1;
      }

      const area = areas.find((a) => a.id === resizing.areaId);
      if (!area) return;

      const moved = newRowStart !== area.rowStart || newColStart !== area.colStart;
      const sized = newRowSpan !== area.rowSpan || newColSpan !== area.colSpan;

      if (moved && sized) {
        const temp = { ...area, rowStart: newRowStart, colStart: newColStart, rowSpan: newRowSpan, colSpan: newColSpan };
        const testAreas = areas.filter((a) => a.id !== area.id);
        const target = temp;
        const targetRowEnd = target.rowStart + target.rowSpan - 1;
        const targetColEnd = target.colStart + target.colSpan - 1;
        if (targetRowEnd > grid.rows || targetColEnd > grid.cols) return;
        let overlap = false;
        for (const other of testAreas) {
          if (other.rowStart === 0) continue;
          const otherEnd = {
            row: other.rowStart + other.rowSpan - 1,
            col: other.colStart + other.colSpan - 1,
          };
          const rO = target.rowStart <= otherEnd.row && targetRowEnd >= other.rowStart;
          const cO = target.colStart <= otherEnd.col && targetColEnd >= other.colStart;
          if (rO && cO) {
            overlap = true;
            break;
          }
        }
        if (overlap) return;
        resizeArea(resizing.areaId, 1, 1);
        moveArea(resizing.areaId, newRowStart, newColStart);
        resizeArea(resizing.areaId, newRowSpan, newColSpan);
      } else if (moved) {
        moveArea(resizing.areaId, newRowStart, newColStart);
      } else if (sized) {
        resizeArea(resizing.areaId, newRowSpan, newColSpan);
      }
    };

    const handleMouseUp = () => {
      setResizing(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizing, areas, grid.rows, grid.cols, moveArea, resizeArea]);

  const handleDoubleClick = (e: React.MouseEvent, area: Area) => {
    e.stopPropagation();
    unplaceArea(area.id);
  };

  const handleContainerClick = () => {
    selectArea(null);
  };

  const colTracks = grid.colTracks.length >= grid.cols
    ? grid.colTracks.slice(0, grid.cols).join(' ')
    : `repeat(${grid.cols}, 1fr)`;
  const rowTracks = grid.rowTracks.length >= grid.rows
    ? grid.rowTracks.slice(0, grid.rows).join(' ')
    : `repeat(${grid.rows}, 1fr)`;

  const getPreviewPosition = (): React.CSSProperties | null => {
    if (!hoverCell || !draggingArea) return null;
    const targetRow = hoverCell.row - dragOffset.row;
    const targetCol = hoverCell.col - dragOffset.col;
    const row = Math.max(1, targetRow);
    const col = Math.max(1, targetCol);
    const rowEnd = Math.min(grid.rows + 1, row + draggingArea.rowSpan);
    const colEnd = Math.min(grid.cols + 1, col + draggingArea.colSpan);
    const actualRowSpan = rowEnd - row;
    const actualColSpan = colEnd - col;
    if (actualRowSpan <= 0 || actualColSpan <= 0) return null;
    return {
      gridRow: `${row} / span ${actualRowSpan}`,
      gridColumn: `${col} / span ${actualColSpan}`,
    };
  };

  const previewStyle = getPreviewPosition();

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-950/50 p-6 overflow-auto">
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="w-full max-w-4xl">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              网格画布 · {grid.rows} × {grid.cols}
            </h2>
            <p className="text-[11px] text-slate-600">拖拽放置 · 双击移出 · 边缘调整大小</p>
          </div>

          <div
            ref={containerRef}
            onClick={handleContainerClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'relative w-full bg-slate-900/80 rounded-2xl border-2 border-dashed p-4 transition-all cursor-crosshair',
              hoverCell ? 'border-emerald-500/60 bg-slate-900' : 'border-slate-700/50'
            )}
            style={{
              aspectRatio: `${grid.cols} / ${grid.rows}`,
              minHeight: '400px',
            }}
          >
            <div
              className="w-full h-full relative"
              style={{
                display: 'grid',
                gridTemplateColumns: colTracks,
                gridTemplateRows: rowTracks,
                gap: `${grid.rowGap} ${grid.colGap}`,
              }}
            >
              {Array.from({ length: grid.rows * grid.cols }).map((_, i) => {
                const row = Math.floor(i / grid.cols) + 1;
                const col = (i % grid.cols) + 1;
                const isHovered = hoverCell && hoverCell.row === row && hoverCell.col === col;
                return (
                  <div
                    key={`cell-${row}-${col}`}
                    className={cn(
                      'rounded-lg border transition-all duration-150',
                      isHovered
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : 'bg-slate-800/30 border-slate-700/30'
                    )}
                  />
                );
              })}

              {previewStyle && draggingArea && (
                <div
                  className="rounded-xl opacity-60 animate-pulse pointer-events-none z-10 border-2 border-dashed"
                  style={{
                    ...previewStyle,
                    backgroundColor: `${draggingArea.color}22`,
                    borderColor: draggingArea.color,
                    position: 'relative',
                  }}
                >
                  <span
                    className="absolute top-1.5 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: `${draggingArea.color}33`, color: draggingArea.color }}
                  >
                    {draggingArea.name}
                  </span>
                </div>
              )}

              {placedAreas.map((area) => {
                const isSelected = selectedAreaId === area.id;
                const isDragging = draggingAreaId === area.id;
                return (
                  <div
                    key={area.id}
                    draggable={!resizing}
                    onDragStart={(e) => handleBlockDragStart(e, area)}
                    onDragEnd={handleBlockDragEnd}
                    onDoubleClick={(e) => handleDoubleClick(e, area)}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectArea(area.id);
                    }}
                    className={cn(
                      'relative rounded-xl cursor-move transition-all duration-150 group',
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-offset-slate-900 z-20'
                        : 'hover:brightness-110 z-10',
                      isDragging && 'opacity-30'
                    )}
                    style={{
                      gridRow: `${area.rowStart} / span ${area.rowSpan}`,
                      gridColumn: `${area.colStart} / span ${area.colSpan}`,
                      backgroundColor: `${area.color}33`,
                      border: `2px solid ${area.color}`,
                      boxShadow: isSelected ? `0 0 0 2px ${area.color}, 0 0 0 4px #0f172a, 0 0 20px ${area.color}44` : 'none',
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center p-2 overflow-hidden">
                      <div
                        className="px-2 py-1 rounded-md text-xs font-bold whitespace-nowrap"
                        style={{ backgroundColor: `${area.color}22`, color: area.color }}
                      >
                        {area.name}
                        <span className="ml-1 opacity-60 text-[10px]">
                          {area.rowSpan}×{area.colSpan}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'top')}
                          className="absolute -top-1.5 left-1/4 right-1/4 h-3 -translate-y-1/2 cursor-n-resize z-30"
                        >
                          <div className="w-full h-1.5 rounded-full bg-white/80 shadow-md" />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'bottom')}
                          className="absolute -bottom-1.5 left-1/4 right-1/4 h-3 translate-y-1/2 cursor-s-resize z-30"
                        >
                          <div className="w-full h-1.5 rounded-full bg-white/80 shadow-md" />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'left')}
                          className="absolute top-1/4 bottom-1/4 -left-1.5 w-3 -translate-x-1/2 cursor-w-resize z-30"
                        >
                          <div className="h-full w-1.5 rounded-full bg-white/80 shadow-md" />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'right')}
                          className="absolute top-1/4 bottom-1/4 -right-1.5 w-3 translate-x-1/2 cursor-e-resize z-30"
                        >
                          <div className="h-full w-1.5 rounded-full bg-white/80 shadow-md" />
                        </div>

                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'top-left')}
                          className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-white shadow-lg border-2 z-30 cursor-nw-resize flex items-center justify-center"
                          style={{ borderColor: area.color }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: area.color }} />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'top-right')}
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white shadow-lg border-2 z-30 cursor-ne-resize flex items-center justify-center"
                          style={{ borderColor: area.color }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: area.color }} />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'bottom-left')}
                          className="absolute -bottom-2 -left-2 w-5 h-5 rounded-full bg-white shadow-lg border-2 z-30 cursor-sw-resize flex items-center justify-center"
                          style={{ borderColor: area.color }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: area.color }} />
                        </div>
                        <div
                          onMouseDown={(e) => handleResizeStart(e, area, 'bottom-right')}
                          className="absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-white shadow-lg border-2 z-30 cursor-se-resize flex items-center justify-center"
                          style={{ borderColor: area.color }}
                        >
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: area.color }} />
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
