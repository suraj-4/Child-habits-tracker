import React from 'react';
import { ChildProfile, HabitQuest } from '../types';
import { Icon } from '../components/Icon';

interface ParentHabitsViewProps {
  childrenList: ChildProfile[];
  activeChildId: string;
  quests: HabitQuest[];
  onSelectChild: (childId: string) => void;
  onAddHabit: () => void;
  onToggleActive: (questId: string) => void;
  onDeleteQuest: (questId: string) => void;
  onResetQuestForToday: (questId: string) => void;
}

export const ParentHabitsView: React.FC<ParentHabitsViewProps> = ({
  childrenList,
  activeChildId,
  quests,
  onSelectChild,
  onAddHabit,
  onToggleActive,
  onDeleteQuest,
  onResetQuestForToday,
}) => {
  const child = childrenList.find((c) => c.id === activeChildId) || childrenList[0];
  const childQuests = quests.filter((q) => q.childId === child.id);

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Child selector segmented control */}
      <div className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container border-2 border-light-outline-variant gap-1">
        {childrenList.map((c) => {
          const active = c.id === activeChildId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectChild(c.id)}
              className={`py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {c.name} ({c.age})
            </button>
          );
        })}
      </div>

      {/* Header + Add CTA */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
            {child.name}&apos;s Habits
          </h2>
          <button
            type="button"
            onClick={onAddHabit}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 font-label text-label-sm cursor-pointer hover:bg-light-primary-container active:translate-y-0.5 transition-all"
          >
            <Icon name="add" size={18} />
            <span className="whitespace-nowrap">Add Habit</span>
          </button>
        </div>

        {childQuests.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-xl text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No habits assigned yet. Tap Add Habit to create one!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {childQuests.map((q) => {
              const statusLabel =
                q.status === 'approved'
                  ? 'Earned'
                  : q.status === 'waiting'
                    ? 'Needs Review'
                    : q.status === 'rejected'
                      ? 'Retry Sent'
                      : 'Pending';
              const statusClass =
                q.status === 'approved'
                  ? 'bg-light-primary-container text-light-on-primary-container'
                  : q.status === 'waiting'
                    ? 'bg-coin-surface text-on-coin-surface'
                    : q.status === 'rejected'
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-container-high text-light-on-surface-variant';

              return (
                <article
                  key={q.id}
                  className={`rounded-lg border-2 p-gutter-md flex flex-col gap-gutter-md transition-opacity ${
                    q.active
                      ? 'bg-light-surface-container-lowest border-light-outline-variant'
                      : 'bg-light-surface-container-low border-light-outline-variant/60 opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <span
                        className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${
                          q.iconTone === 'secondary'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary-container text-light-on-primary-container'
                        }`}
                      >
                        <Icon name={q.icon} size={22} />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {q.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {q.coins} Coins · {q.prompt}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant/40">
                    <button
                      type="button"
                      onClick={() => onToggleActive(q.id)}
                      className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    >
                      <Icon name={q.active ? 'toggle_on' : 'toggle_off'} size={24} className={q.active ? 'text-light-primary' : ''} />
                      <span>{q.active ? 'Active' : 'Paused'}</span>
                    </button>

                    <div className="flex items-center gap-gutter-sm">
                      {q.status !== 'pending' && (
                        <button
                          type="button"
                          onClick={() => onResetQuestForToday(q.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-high cursor-pointer"
                        >
                          <Icon name="refresh" size={16} />
                          <span>Reset</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteQuest(q.id)}
                        aria-label={`Delete ${q.title}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-error hover:bg-light-error-container/50 cursor-pointer"
                      >
                        <Icon name="delete" size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
