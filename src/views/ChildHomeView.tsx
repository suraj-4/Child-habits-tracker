import React from 'react';
import { ChildProfile, HabitQuest } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface ChildHomeViewProps {
  child: ChildProfile;
  quests: HabitQuest[];
  onRecordQuest: (quest: HabitQuest) => void;
  onViewWaitingProof: (quest: HabitQuest) => void;
  onOpenStreaks: () => void;
  onOpenProfile: () => void;
}

export const ChildHomeView: React.FC<ChildHomeViewProps> = ({
  child,
  quests,
  onRecordQuest,
  onViewWaitingProof,
  onOpenStreaks,
  onOpenProfile,
}) => {
  const activeQuests = quests.filter((q) => q.active);
  const confirmedCount = activeQuests.filter((q) => q.status === 'approved').length;
  const totalCount = activeQuests.length;
  const progressPct = totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;
  const coinsLeft = activeQuests
    .filter((q) => q.status !== 'approved')
    .reduce((sum, q) => sum + q.coins, 0);

  const hasHeroCape = child.equippedItemIds.includes('hero-cape');

  const petMessage =
    totalCount > 0 && confirmedCount === totalCount
      ? `All ${totalCount} quests confirmed! Buddy is cheering for you!`
      : `${confirmedCount} of ${totalCount} quests confirmed today. Record a video to feed Buddy!`;

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Hero Virtual Pet & Daily Progress Card */}
      <article className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={`Visit ${child.petName}`}
            className="relative shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
          >
            <SafeImage
              src={child.petImageUrl}
              alt={`${child.petName} mascot`}
              fallbackIcon="pets"
              fallbackBgClass="bg-light-primary-container"
              fallbackColorClass="text-light-on-primary-container"
              className="w-20 h-20 rounded-md object-cover border-2 border-light-primary/30"
            />
            {hasHeroCape && (
              <span
                title="Hero Cape Equipped"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-light-secondary text-light-on-secondary border-2 border-light-surface-container-lowest flex items-center justify-center"
              >
                <Icon name="shield" size={14} filled />
              </span>
            )}
          </button>

          <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                {child.petName}
              </h2>
              <button
                type="button"
                onClick={onOpenStreaks}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums shrink-0 hover:brightness-95 transition-all cursor-pointer"
              >
                <Icon name="local_fire_department" size={14} filled />
                <span className="font-label text-label-sm">{child.streakDays} Days</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {petMessage}
            </p>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Daily Goal
            </span>
            <span className="font-mono text-mono-md text-light-primary tabular-nums">
              {confirmedCount} / {totalCount}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
            <div
              className="h-full rounded-full bg-light-primary transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </article>

      {/* Today's Quests 2-Column Grid */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Today&apos;s Quests
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {coinsLeft > 0 ? `${coinsLeft} Coins left` : 'All earned!'}
          </span>
        </div>

        {activeQuests.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container">
              <Icon name="explore" size={26} />
            </span>
            <h3 className="font-title text-title-md text-light-on-surface">No quests yet</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Ask Mom or Dad to add a habit quest from Parent Hub!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {activeQuests.map((quest) => {
              const isPending = quest.status === 'pending';
              const isRejected = quest.status === 'rejected';
              const isWaiting = quest.status === 'waiting';
              const isApproved = quest.status === 'approved';

              const iconToneClasses =
                isWaiting
                  ? 'bg-light-surface-container-high text-light-on-surface-variant'
                  : quest.iconTone === 'secondary'
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-primary-container text-light-on-primary-container';

              if (isPending || isRejected) {
                return (
                  <button
                    key={quest.id}
                    type="button"
                    onClick={() => onRecordQuest(quest)}
                    className={`h-full text-left rounded-lg bg-light-surface-container-lowest border-2 border-b-4 p-gutter-md flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low active:translate-y-0.5 transition-all duration-100 cursor-pointer ${
                      isRejected ? 'border-light-secondary' : 'border-light-primary'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-sm w-full">
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-md ${iconToneClasses}`}
                        >
                          <Icon name={quest.icon} size={22} />
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-coin-surface text-on-coin-surface tabular-nums">
                          <span className="font-label text-label-sm">+{quest.coins}</span>
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                          {quest.title}
                        </h3>
                        <p
                          className={`font-body text-body-sm ${
                            isRejected ? 'text-light-secondary' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {isRejected ? quest.rejectReason || 'Please try again!' : quest.subtitle}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-full ${
                        isRejected
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-primary text-light-on-primary'
                      }`}
                    >
                      <Icon name="videocam" size={16} />
                      <span className="font-label text-label-sm whitespace-nowrap">
                        {isRejected ? 'Re-record' : 'Record'}
                      </span>
                    </div>
                  </button>
                );
              }

              if (isWaiting) {
                return (
                  <button
                    key={quest.id}
                    type="button"
                    onClick={() => onViewWaitingProof(quest)}
                    className="h-full text-left rounded-lg bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
                  >
                    <div className="flex flex-col gap-gutter-sm w-full">
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-md ${iconToneClasses}`}
                        >
                          <Icon name={quest.icon} size={22} />
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-coin-surface text-on-coin-surface tabular-nums">
                          <span className="font-label text-label-sm">+{quest.coins}</span>
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                          {quest.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Video sent
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center justify-center gap-1 w-full py-2 px-2 rounded-full bg-light-surface-container-highest text-light-on-surface-variant">
                      <Icon name="hourglass_top" size={16} />
                      <span className="font-label text-label-sm whitespace-nowrap">Waiting</span>
                    </span>
                  </button>
                );
              }

              return (
                <article
                  key={quest.id}
                  className={`h-full rounded-lg bg-light-surface-container-low border-2 border-light-primary/40 p-gutter-md flex flex-col justify-between gap-gutter-md ${
                    isApproved ? '' : ''
                  }`}
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container">
                        <Icon name={quest.icon} size={22} />
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container tabular-nums">
                        <span className="font-label text-label-sm">+{quest.coins}</span>
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                        {quest.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-primary">
                        {quest.statusLabel || 'Mom approved!'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center justify-center gap-1 w-full py-2 px-2 rounded-full bg-light-primary-container text-light-on-primary-container">
                    <Icon name="check_circle" size={16} filled />
                    <span className="font-label text-label-sm whitespace-nowrap">Earned</span>
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
