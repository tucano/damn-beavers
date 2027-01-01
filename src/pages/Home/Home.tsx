import { debugEnabled } from '@/config/environment';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useTimeStore } from '@/store/useTimeStore';
import { OfflineReturn } from '@/features/saves/components/OfflineReturn/OfflineReturn';
import { RiverProjects } from '@/features/river-projects/components/RiverProjects/RiverProjects';
import { Footer } from '@/components/layout/Footer/Footer';
import { AppBar } from '@/components/layout/AppBar/AppBar';
import { ActivityLog } from '@/features/colony/components/ActivityLog/ActivityLog';
import { ColonyView } from '@/features/colony/components/ColonyView/ColonyView';
import { DebugPanel } from '@/features/dev-tools/components/DebugPanel/DebugPanel';
import { BeaverList } from '@/features/colony/components/BeaverList/BeaverList';
import { StoragePanel } from '@/features/village/components/StoragePanel/StoragePanel';
import { VillageActions } from '@/features/village/components/VillageActions/VillageActions';
import { JobBoard } from '@/features/colony/components/JobBoard/JobBoard';
import { useGameTime } from '@/hooks/useGameTime';
import { useLodgeStore } from '@/store/useLodgeStore';

function Home() {
  const away = useTimeStore(state => state.offlineDays > 0);
  return (
    <div className="flex min-h-screen flex-col">
      {away ? <OfflineReturn /> : <Dashboard />}
      <Footer />
    </div>
  );
}

function Dashboard() {
  useGameTime();
  const hasBeavers = useBeaverStore(state => state.beavers.length > 0);
  const hasLodge = useLodgeStore(state => state.lodges > 0);

  return (
    <>
      <AppBar />

      <main className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:px-6 sm:py-6 lg:space-y-5">
        <ColonyView />
        {debugEnabled && <DebugPanel />}
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-5">
          <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-1">
            <VillageActions />
            <StoragePanel />
          </div>

          <div className="min-w-0 space-y-4 md:col-start-1 md:row-start-1">
            {hasBeavers && <BeaverList />}
            {hasLodge && (
              <>
                <JobBoard />
                <RiverProjects />
              </>
            )}
          </div>

          <div className="min-w-0 space-y-4 md:col-span-2 lg:col-span-1">
            <ActivityLog />
          </div>
        </div>
      </main>
    </>
  );
}

export default Home;
