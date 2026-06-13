## 1. 架构设计

```mermaid
graph TD
    A["React 应用层"] --> B["状态管理层 (Zustand)"]
    B --> C["网格数据模块"]
    B --> D["区域数据模块"]
    A --> E["画布组件层"]
    E --> F["GridCanvas 画布"]
    E --> G["AreaBlock 区域块"]
    E --> H["ResizeHandle 缩放手柄"]
    A --> I["面板组件层"]
    I --> J["AreaList 区域列表"]
    I --> K["PropertyPanel 属性面板"]
    I --> L["CodePanel 代码面板"]
    I --> M["PreviewPanel 预览面板"]
    A --> N["工具函数层"]
    N --> O["CSS 代码生成器"]
    N --> P["网格碰撞检测"]
    N --> Q["拖拽交互处理"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **图标库**：lucide-react
- **拖拽方案**：原生 HTML5 Drag API + 自定义指针事件（用于缩放）

## 3. 核心数据结构定义

### 3.1 网格状态 (GridState)

```typescript
interface GridState {
  rows: number;           // 行数
  cols: number;           // 列数
  rowGap: string;         // 行间距
  colGap: string;         // 列间距
  rowTracks: string[];    // 每行尺寸定义
  colTracks: string[];    // 每列尺寸定义
}
```

### 3.2 命名区域 (Area)

```typescript
interface Area {
  id: string;             // 唯一标识
  name: string;           // 区域名称 (grid-area 使用)
  color: string;          // 显示颜色
  rowStart: number;       // 起始行 (1-based)
  colStart: number;       // 起始列 (1-based)
  rowSpan: number;        // 跨行数
  colSpan: number;        // 跨列数
  minWidth?: string;      // min-width
  minHeight?: string;     // min-height
  previewContent?: string;// 预览子元素内容
}
```

### 3.3 应用状态 (AppState)

```typescript
interface AppState {
  grid: GridState;
  areas: Area[];
  selectedAreaId: string | null;
  draggingAreaId: string | null;
  resizingAreaId: string | null;
  // 操作方法
  setGridConfig: (config: Partial<GridState>) => void;
  addArea: (area: Omit<Area, 'id'>) => void;
  updateArea: (id: string, updates: Partial<Area>) => void;
  deleteArea: (id: string) => void;
  placeArea: (id: string, rowStart: number, colStart: number) => void;
  resizeArea: (id: string, rowSpan: number, colSpan: number) => void;
  selectArea: (id: string | null) => void;
}
```

## 4. 核心算法

### 4.1 网格碰撞检测

检查区域放置/调整时是否与其他区域重叠：

```typescript
function checkOverlap(areas: Area[], target: Area, excludeId?: string): boolean
```

### 4.2 grid-template-areas 字符串生成

根据区域位置生成二维矩阵，再转为字符串格式：

```typescript
function generateTemplateAreas(areas: Area[], rows: number, cols: number): string
```

### 4.3 完整 CSS 生成

输出包含 grid-template-columns、grid-template-rows、grid-template-areas、gap 及各区域样式的完整 CSS。
