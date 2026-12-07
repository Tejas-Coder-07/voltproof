import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { useLiveStore } from './store/liveStore';
import { useWebSocket } from './ws/useWebSocket';
import { LiveGrid } from './pages/LiveGrid';
import { Devices } from './pages/Devices';
import { Scenarios } from './pages/Scenarios';
import { Proofs } from './pages/Proofs';
import { SystemStatus } from './pages/SystemStatus';

export function App() {
  useWebSocket();
  const activePage = useLiveStore((s) => s.activePage);
  const theme = useLiveStore((s) => s.theme);

  return (
    <div className={`${theme} min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex transition-colors duration-200`}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 bg-[var(--bg-main)]">
        <Topbar />
        <main className="flex-1 p-6 overflow-y-auto">
          {activePage === 'live-grid' && <LiveGrid />}
          {activePage === 'devices' && <Devices />}
          {activePage === 'scenarios' && <Scenarios />}
          {activePage === 'proofs' && <Proofs />}
          {activePage === 'system' && <SystemStatus />}
        </main>
      </div>
    </div>
  );
}

export default App;
