import { useState } from 'react';
import { Code, Copy, Check, FileCode } from 'lucide-react';
import { useGridStore } from '@/store/gridStore';
import { generateCSS, generateTemplateAreas } from '@/utils/gridUtils';

export function CodePanel() {
  const { grid, areas } = useGridStore();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'css' | 'areas'>('css');

  const fullCSS = generateCSS(grid, areas);
  const templateAreasStr = generateTemplateAreas(areas, grid.rows, grid.cols);

  const handleCopy = async () => {
    const text = viewMode === 'css' ? fullCSS : templateAreasStr;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const displayText = viewMode === 'css' ? fullCSS : templateAreasStr;
  const lines = displayText.split('\n');

  return (
    <div className="w-full bg-slate-900/80 border-t border-slate-700/50 flex flex-col shrink-0">
      <div className="p-3 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
            <Code className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              生成代码
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                {lines.length} 行
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setViewMode('css')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'css'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileCode className="w-3 h-3" />
              完整 CSS
            </button>
            <button
              onClick={() => setViewMode('areas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'areas'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code className="w-3 h-3" />
              仅 areas
            </button>
          </div>

          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              copied
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:from-emerald-400 hover:to-cyan-400 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 active:scale-[0.98]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                已复制！
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                复制代码
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative overflow-auto max-h-64">
        <div className="flex font-mono text-xs">
          <div className="py-3 px-2 text-right select-none bg-slate-950/50 border-r border-slate-800/50">
            {lines.map((_, i) => (
              <div key={i} className="leading-6 text-slate-600 tabular-nums">
                {i + 1}
              </div>
            ))}
          </div>
          <pre className="flex-1 py-3 px-4 overflow-x-auto">
            <code className="block leading-6">
              {lines.map((line, i) => (
                <div key={i} className="whitespace-pre">
                  {highlightLine(line, viewMode)}
                </div>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}

function highlightLine(line: string, mode: 'css' | 'areas'): React.ReactNode {
  if (mode === 'areas') {
    const parts: React.ReactNode[] = [];
    let remaining = line;
    const regex = /"([^"]*)"/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={key++} className="text-slate-400">{remaining.slice(0, match.index - lastIndex)}</span>);
      }
      const inside = match[1];
      const tokens = inside.split(' ').map((t, ti) => {
        if (t === '.') return <span key={ti} className="text-slate-600">.</span>;
        return (
          <span key={ti}>
            {ti > 0 ? ' ' : ''}
            <span className="text-emerald-400 font-semibold">{t}</span>
          </span>
        );
      });
      parts.push(
        <span key={key++}>
          <span className="text-slate-500">"</span>
          {tokens}
          <span className="text-slate-500">"</span>
        </span>
      );
      lastIndex = match.index + match[0].length;
      remaining = line.slice(lastIndex);
    }
    if (lastIndex < line.length) {
      parts.push(<span key={key++} className="text-slate-400">{remaining}</span>);
    }
    return parts.length > 0 ? parts : <span className="text-slate-400">{line}</span>;
  }

  const trimmed = line.trim();
  const indent = line.length - line.trimStart().length;
  const indentStr = line.slice(0, indent);

  if (trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return <span className="text-slate-500">{line}</span>;
  }
  if (trimmed.startsWith('.') || trimmed.startsWith('#')) {
    return <><span className="text-slate-500">{indentStr}</span><span className="text-cyan-400 font-semibold">{trimmed}</span></>;
  }
  if (trimmed.startsWith('}') || trimmed.startsWith('{')) {
    return <><span className="text-slate-500">{indentStr}</span><span className="text-slate-400 font-bold">{trimmed}</span></>;
  }
  if (trimmed.includes(':')) {
    const colonIdx = trimmed.indexOf(':');
    const prop = trimmed.slice(0, colonIdx);
    const rest = trimmed.slice(colonIdx);
    const valMatch = rest.match(/^:\s*([^;]+)(;?)/);
    if (valMatch) {
      const val = valMatch[1].trim();
      let valColor = 'text-amber-300';
      if (val.startsWith("'") || val.startsWith('"') || val.includes('repeat(')) valColor = 'text-rose-300';
      if (val === 'grid') valColor = 'text-violet-300 font-semibold';
      return (
        <>
          <span className="text-slate-500">{indentStr}</span>
          <span className="text-sky-300">{prop}</span>
          <span className="text-slate-500">: </span>
          {rest.startsWith(':  ') && <span className="text-slate-500"> </span>}
          <span className={valColor}>{val}</span>
          <span className="text-slate-500">{valMatch[2]}</span>
        </>
      );
    }
  }
  return <span className="text-slate-300">{line}</span>;
}
