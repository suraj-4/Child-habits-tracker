import React from 'react';
import { ChildProfile, HabitQuest } from '../types';
import { Icon } from '../components/Icon';

interface StreaksViewProps {
  child: ChildProfile;
  quests: HabitQuest[];
  onGoToQuests: () => void;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TODAY_INDEX = 4; // Friday

export const StreaksView: React.FC<StreaksViewProps> = ({
  child,
  quests,
  onGoToQuests,
}) => {
  const activeQuests = quests.filter((q) => q.active);
  const completedToday = activeQuests.filter((q) => q.status === 'approved').length;

  const dayStatuses = WEEK_DAYS.map((_, idx) => {
    if (idx > TODAY_INDEX) return 'upcoming';
    if (idx === TODAY_INDEX) {
      return activeQuests.length > 0 && completedToday === activeQuests.length
        ? 'complete'
        : completedToday > 0
          ? 'partial'
          : 'today';
    }
    return activeQuests.some((q) => q.completedDays[idx]) ? 'complete' : 'missed';
  });

  const earnedBadges = child.badges.filter((b) => b.earned).length;

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Streak Hero Banner */}
      <article className="rounded-lg bg-light-secondary-container border-2 border-light-secondary/40 p-gutter-lg flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-secondary-container">
            Current Streak
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-display-lg text-light-secondary leading-none tabular-nums">
              {child.streakDays}
            </span>
            <span className="font-headline text-headline-md text-light-on-secondary-container">
              Days in a row!
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-secondary-container">
            Best streak: {child.bestStreak} days · {earnedBadges}/{child.badges.length} badges earned
          </p>
        </div>

        <span className="w-16 h-16 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
          <Icon name="local_fire_department" size={34} filled />
        </span>
      </article>

      {/* This Week Strip */}
      <section className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">This Week</h2>
          <span className="font-label text-label-sm text-light-primary tabular-nums">
            {completedToday} / {activeQuests.length} today
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day, idx) => {
            const st = dayStatuses[idx];
            return (
              <div key={day} className="flex flex-col items-center gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {day.charAt(0)}
                </span>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                    st === 'complete'
                      ? 'bg-light-primary border-light-primary text-light-on-primary'
                      : st === 'partial'
                        ? 'bg-coin-surface border-coin-gold text-on-coin-surface'
                        : st === 'today'
                          ? 'bg-light-surface-container-low border-light-primary text-light-primary'
                          : 'bg-light-surface-container border-light-outline-variant/60 text-light-on-surface-variant'
                  }`}
                >
                  {st === 'complete' ? (
                    <Icon name="check" size={18} />
                  ) : st === 'partial' ? (
                    <Icon name="local_fire_department" size={18} filled />
                  ) : (
                    <span className="font-mono text-[12px] font-semibold">
                      {idx <= TODAY_INDEX ? idx + 1 : '·'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onGoToQuests}
          className="w-full py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 hover:bg-light-primary-container active:translate-y-0.5 transition-all cursor-pointer inline-flex items-center justify-center gap-2"
        >
          <Icon name="videocam" size={18} />
          <span className="font-label text-label-lg whitespace-nowrap">Keep Streak Going</span>
        </button>
      </section>

      {/* Badges Grid */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
          Explorer Badges
        </h2>

        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          {child.badges.map((badge) => {
            const pct = Math.min(100, Math.round((badge.progress / badge.target) * 100));
            return (
              <article
                key={badge.id}
                className={`h-full rounded-lg border-2 p-gutter-md flex flex-col justify-between gap-gutter-md ${
                  badge.earned
                    ? 'bg-light-surface-container-lowest border-light-primary/60'
                    : 'bg-light-surface-container-low border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-11 h-11 rounded-md flex items-center justify-center ${
                        badge.earned
                          ? 'bg-coin-surface text-coin-gold'
                          : 'bg-light-surface-container-highest text-light-on-surface-variant'
                      }`}
                    >
                      <Icon name={badge.icon} size={24} filled={badge.earned} />
                    </span>
                    {badge.earned && (
                      <Icon name="verified" size={20} filled className="text-light-primary" />
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {badge.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {badge.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-label-sm font-label tabular-nums">
                    <span className={badge.earned ? 'text-light-primary' : 'text-light-on-surface-variant'}>
                      {badge.earned ? 'Unlocked' : 'Progress'}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface">
                      {badge.progress}/{badge.target}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        badge.earned ? 'bg-light-primary' : 'bg-coin-gold'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
