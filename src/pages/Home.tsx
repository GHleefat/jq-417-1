import { Toolbar } from '@/components/Toolbar';
import { AreaList } from '@/components/AreaList';
import { GridCanvas } from '@/components/GridCanvas';
import { PropertyPanel } from '@/components/PropertyPanel';
import { PreviewPanel } from '@/components/PreviewPanel';
import { CodePanel } from '@/components/CodePanel';

export default function Home() {
  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      <Toolbar />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <AreaList />

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <GridCanvas />

          <div className="border-t border-slate-700/30 flex flex-col max-h-[520px] overflow-hidden">
            <PreviewPanel />
          </div>
        </div>

        <PropertyPanel />
      </div>

      <CodePanel />
    </div>
  );
}
