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
  useGameTime();
  const hasLodge = useLodgeStore(state => state.lodges > 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#1a1a1a] text-white font-sans">
      <AppBar />

      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
        <div className="space-y-6 md:col-start-2 md:row-start-1">
          <VillageActions />
          {hasLodge && <JobBoard />}
        </div>

        <div className="space-y-6 md:col-start-1 md:row-start-1">
          <Statistics />
          <BeaverList />
          {import.meta.env.DEV && <DevControls />}
        </div>

        <div className="md:col-span-2 lg:col-span-1">
          <ActivityLog />
        </div>
      </main>
    </div>
  );
}

export default Home;
