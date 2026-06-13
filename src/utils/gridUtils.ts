import { Area, GridState } from '@/types';

export function generateId(): string {
  return `area-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function checkOverlap(areas: Area[], target: Area, excludeId?: string): boolean {
  const targetRowEnd = target.rowStart + target.rowSpan - 1;
  const targetColEnd = target.colStart + target.colSpan - 1;

  for (const area of areas) {
    if (excludeId && area.id === excludeId) continue;
    if (area.rowStart === 0 || area.colStart === 0) continue;

    const areaRowEnd = area.rowStart + area.rowSpan - 1;
    const areaColEnd = area.colStart + area.colSpan - 1;

    const rowOverlap = target.rowStart <= areaRowEnd && targetRowEnd >= area.rowStart;
    const colOverlap = target.colStart <= areaColEnd && targetColEnd >= area.colStart;

    if (rowOverlap && colOverlap) {
      return true;
    }
  }
  return false;
}

export function isWithinBounds(target: Area, rows: number, cols: number): boolean {
  return (
    target.rowStart >= 1 &&
    target.colStart >= 1 &&
    target.rowStart + target.rowSpan - 1 <= rows &&
    target.colStart + target.colSpan - 1 <= cols
  );
}

export function canPlaceArea(areas: Area[], target: Area, rows: number, cols: number, excludeId?: string): boolean {
  return isWithinBounds(target, rows, cols) && !checkOverlap(areas, target, excludeId);
}

export function generateTemplateAreas(areas: Area[], rows: number, cols: number): string {
  const matrix: string[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => '.')
  );

  const placedAreas = areas.filter((a) => a.rowStart > 0 && a.colStart > 0);

  for (const area of placedAreas) {
    const safeName = area.name.replace(/\s+/g, '_') || 'unnamed';
    for (let r = 0; r < area.rowSpan; r++) {
      for (let c = 0; c < area.colSpan; c++) {
        const rowIdx = area.rowStart - 1 + r;
        const colIdx = area.colStart - 1 + c;
        if (rowIdx < rows && colIdx < cols) {
          matrix[rowIdx][colIdx] = safeName;
        }
      }
    }
  }

  return matrix.map((row) => `"${row.join(' ')}"`).join('\n');
}

export function generateCSS(grid: GridState, areas: Area[]): string {
  const placedAreas = areas.filter((a) => a.rowStart > 0 && a.colStart > 0);
  const templateAreas = generateTemplateAreas(areas, grid.rows, grid.cols);
  const colTracks = grid.colTracks.join(' ') || `repeat(${grid.cols}, 1fr)`;
  const rowTracks = grid.rowTracks.join(' ') || `repeat(${grid.rows}, 1fr)`;

  let css = `.grid-container {\n`;
  css += `  display: grid;\n`;
  css += `  grid-template-columns: ${colTracks};\n`;
  css += `  grid-template-rows: ${rowTracks};\n`;
  css += `  grid-template-areas:\n${templateAreas
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n')};\n`;

  if (grid.rowGap === grid.colGap) {
    if (grid.rowGap !== '0px') {
      css += `  gap: ${grid.rowGap};\n`;
    }
  } else {
    css += `  row-gap: ${grid.rowGap};\n`;
    css += `  column-gap: ${grid.colGap};\n`;
  }
  css += `}\n\n`;

  for (const area of placedAreas) {
    const safeName = area.name.replace(/\s+/g, '_') || 'unnamed';
    css += `.${safeName} {\n`;
    css += `  grid-area: ${safeName};\n`;
    if (area.minWidth) css += `  min-width: ${area.minWidth};\n`;
    if (area.minHeight) css += `  min-height: ${area.minHeight};\n`;
    css += `  background-color: ${area.color}33;\n`;
    css += `  border: 2px solid ${area.color};\n`;
    css += `}\n\n`;
  }

  return css.trim();
}

export function getPreviewStyle(area: Area): React.CSSProperties {
  return {
    gridRow: `${area.rowStart} / span ${area.rowSpan}`,
    gridColumn: `${area.colStart} / span ${area.colSpan}`,
    backgroundColor: `${area.color}33`,
    border: `2px solid ${area.color}`,
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: area.minWidth,
    minHeight: area.minHeight,
    overflow: 'hidden',
    position: 'relative',
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
