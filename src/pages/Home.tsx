import { useTimeStore } from '@/store/useTimeStore';
import { OfflineReturn } from '@/components/ui/OfflineReturn';
import { RiverProjects } from '@/components/ui/RiverProjects';
import { AppBar } from '@/components/ui/AppBar';
import { ActivityLog } from '@/components/ui/ActivityLog';
import { DevControls } from '@/components/ui/DevControls';
import { Statistics } from '@/components/ui/Statistics';
import { BeaverList } from '@/components/ui/BeaverList';
import { VillageActions } from '@/components/ui/VillageActions';
import { JobBoard } from '@/components/ui/JobBoard';
import { useGameTime } from '@/hooks/useGameTime';
import { useLodgeStore } from '@/store/useLodgeStore';

function Home() {
  const away = useTimeStore(state => state.offlineDays > 0);
  return away ? <OfflineReturn /> : <Dashboard />;
}

function Dashboard() {
  useGameTime();
  const hasLodge = useLodgeStore(state => state.lodges > 0);

  return (
    <div className="min-h-screen">
      <AppBar />

      <main className="mx-auto grid w-full max-w-7xl items-start gap-4 px-3 py-4 sm:px-6 sm:py-6 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-5">
        <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-1">
          <VillageActions />
          {hasLodge && <JobBoard />}
          {hasLodge && <RiverProjects />}
        </div>

        <div className="min-w-0 space-y-4 md:col-start-1 md:row-start-1">
          <Statistics />
          <BeaverList />
          {import.meta.env.DEV && <DevControls />}
        </div>

        <div className="min-w-0 md:col-span-2 lg:col-span-1">
          <ActivityLog />
        </div>
      </main>
    </div>
  );
}

export default Home;
