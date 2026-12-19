import React from 'react';
import { ChildProfile, HabitQuest } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface ParentReportsViewProps {
  childrenList: ChildProfile[];
  quests: HabitQuest[];
  onResetDemoData: () => void;
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const ParentReportsView: React.FC<ParentReportsViewProps> = ({
  childrenList,
  quests,
  onResetDemoData,
}) => {
  const activeQuests = quests.filter((q) => q.active);
  const approvedCount = activeQuests.filter((q) => q.status === 'approved').length;
  const totalCount = activeQuests.length;
  const completionPct = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;
  const totalCoinsKids = childrenList.reduce((sum, c) => sum + c.coins, 0);

  // Weekly completion percentage bars derived from quest completedDays
  const weeklyBars = DAYS.map((label, dayIdx) => {
    const done = activeQuests.filter((q) =>
      dayIdx === 4 ? q.status === 'approved' : q.completedDays[dayIdx]
    ).length;
    const pct = totalCount > 0 ? Math.round((done / totalCount) * 100) : 0;
    return { label, pct, dayIdx };
  });

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* KPI Summary Grid */}
      <section className="grid grid-cols-2 gap-gutter-md">
        <article className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Today&apos;s Rate
          </span>
          <span className="font-headline text-display-lg-mobile text-light-primary tabular-nums">
            {completionPct}%
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {approvedCount} of {totalCount} quests
          </span>
        </article>

        <article className="rounded-lg bg-coin-surface border-2 border-coin-gold/40 p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-coin-surface">
            Kids&apos; Savings
          </span>
          <span className="font-headline text-display-lg-mobile text-on-coin-surface tabular-nums">
            {totalCoinsKids.toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-on-coin-surface/80">
            Total coins held
          </span>
        </article>
      </section>

      {/* Weekly Completion Bar Chart */}
      <section className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Weekly Completion
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant">All kids</span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {weeklyBars.map((bar) => {
            const isToday = bar.dayIdx === 4;
            const heightPct = Math.max(bar.pct, bar.dayIdx <= 4 ? 10 : 6);
            return (
              <div key={bar.dayIdx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="font-mono text-[10px] text-light-on-surface-variant tabular-nums">
                  {bar.dayIdx <= 4 ? `${bar.pct}%` : ''}
                </span>
                <div className="w-full max-w-[28px] h-24 rounded-md bg-light-surface-container-high overflow-hidden flex items-end">
                  <div
                    className={`w-full rounded-md transition-all duration-300 ${
                      isToday
                        ? 'bg-light-primary'
                        : bar.dayIdx < 4
                          ? 'bg-light-primary-container'
                          : 'bg-light-outline-variant/40'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`font-label text-label-sm ${
                    isToday ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }`}
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Child Breakdown */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Explorer Progress
        </h2>

        <div className="flex flex-col gap-gutter-sm">
          {childrenList.map((child) => {
            const cActive = quests.filter((q) => q.childId === child.id && q.active);
            const cDone = cActive.filter((q) => q.status === 'approved').length;
            const cPct = cActive.length > 0 ? Math.round((cDone / cActive.length) * 100) : 0;

            return (
              <article
                key={child.id}
                className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md min-w-0">
                    {child.avatarUrl ? (
                      <SafeImage
                        src={child.avatarUrl}
                        alt={child.name}
                        fallbackLabel={child.initial}
                        className="w-11 h-11 rounded-full object-cover border-2 border-light-primary shrink-0"
                      />
                    ) : (
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-headline-md shrink-0">
                        {child.initial}
                      </span>
                    )}
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {child.name} ({child.age})
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {child.streakDays}-day streak · {child.coins} Coins
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                    {cDone}/{cActive.length}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary transition-all duration-300"
                    style={{ width: `${cPct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Reset Demo */}
      <button
        type="button"
        onClick={onResetDemoData}
        className="w-full py-2.5 px-4 rounded-full bg-light-surface-container text-light-on-surface-variant border-2 border-light-outline-variant hover:text-light-on-surface font-label text-label-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Icon name="restart_alt" size={18} />
        <span>Reset Sample Data</span>
      </button>
    </main>
  );
};
