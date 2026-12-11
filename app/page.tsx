'use client';

import { AnimatedCard } from "./components/AnimatedCard";
import { useDashboardRotation } from "./hooks/useDashboardRotation.";
import { DashboardPauseContext } from "./context/DashboardPauseContext";

export default function Home() {
  const { priorityItem, rotatingItem, rotationInterval, progressKey, paused } = useDashboardRotation(30000);

  const PriorityComp = priorityItem?.component;
  const RotatingComp = rotatingItem?.component;

  return (
    <main className="min-h-screen max-h-screen overflow-y-hidden bg-zinc-50 text-zinc-900 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-200 overflow-hidden">
      { PriorityComp && <section className="w-full md:w-1/2 max-h-full overflow-y-hidden flex flex-col items-center">
        <AnimatedCard componentKey={priorityItem.id}>
          <PriorityComp />
        </AnimatedCard>
      </section>
      }

      {
      RotatingComp && <section className="w-full md:w-1/2 flex flex-col items-center bg-white min-h-full relative">
        <AnimatedCard componentKey={rotatingItem.id}>
          <DashboardPauseContext.Provider value={paused}>
            <RotatingComp />
          </DashboardPauseContext.Provider>
        </AnimatedCard>

        <div className="absolute bottom-0 left-0 w-full h-3 bg-[#85C3DF] overflow-hidden">
          <div
            key={progressKey}
            className="h-full bg-[#00305D]"
            style={{
              animation: `progressAnimation ${rotationInterval}ms linear forwards`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </div>

        {paused && (
          <div className="absolute bottom-5 right-4 z-50 rounded-lg bg-[#00305D]/90 px-3 py-1.5 text-sm font-semibold text-white shadow-lg">
            ⏸ Pausiert
          </div>
        )}
      </section>
      }

      <style jsx>{`
        @keyframes progressAnimation {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </main>
  );
}