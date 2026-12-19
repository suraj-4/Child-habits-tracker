import React, { useState } from 'react';
import { ChildProfile, HabitQuest, QuestIconTone } from '../types';
import { HABIT_ICON_OPTIONS } from '../data/seed';
import { Icon } from './Icon';

interface AddHabitModalProps {
  childrenList: ChildProfile[];
  defaultChildId: string;
  onClose: () => void;
  onCreate: (quest: Omit<HabitQuest, 'id' | 'status' | 'active' | 'completedDays'>) => void;
}

const COIN_PRESETS = [10, 15, 25, 40];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  childrenList,
  defaultChildId,
  onClose,
  onCreate,
}) => {
  const [childId, setChildId] = useState(defaultChildId);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [icon, setIcon] = useState(HABIT_ICON_OPTIONS[0].icon);
  const [coins, setCoins] = useState(20);
  const [tone, setTone] = useState<QuestIconTone>('primary');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    onCreate({
      childId,
      title: cleanTitle,
      subtitle: subtitle.trim() || 'Daily habit',
      prompt: prompt.trim() || `Show a short video completing ${cleanTitle.toLowerCase()}!`,
      icon,
      iconTone: tone,
      coins,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-light-inverse-surface/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add new habit quest"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-xl sm:rounded-xl bg-light-surface border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md animate-sheet-up"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">Add Habit Quest</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface cursor-pointer"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Assign Child */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label text-label-sm text-light-on-surface-variant">Assign To</label>
          <div className="grid grid-cols-2 gap-gutter-sm">
            {childrenList.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setChildId(c.id)}
                className={`py-2 px-3 rounded-full font-label text-label-sm border-2 cursor-pointer transition-colors ${
                  childId === c.id
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                }`}
              >
                {c.name} ({c.age})
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="habit-title" className="font-label text-label-sm text-light-on-surface-variant">
            Habit Name
          </label>
          <input
            id="habit-title"
            type="text"
            required
            maxLength={32}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Pack School Bag"
            className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant focus:border-light-primary focus:outline-none font-body text-body-md text-light-on-surface"
          />
        </div>

        {/* Subtitle & Prompt */}
        <div className="grid grid-cols-1 gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <label htmlFor="habit-sub" className="font-label text-label-sm text-light-on-surface-variant">
              Short Tagline
            </label>
            <input
              id="habit-sub"
              type="text"
              maxLength={30}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Bedtime prep"
              className="w-full px-4 py-2 rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant focus:border-light-primary focus:outline-none font-body text-body-md text-light-on-surface"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="habit-prompt" className="font-label text-label-sm text-light-on-surface-variant">
              Video Proof Tip
            </label>
            <input
              id="habit-prompt"
              type="text"
              maxLength={80}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Show your packed bag zipped up!"
              className="w-full px-4 py-2 rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant focus:border-light-primary focus:outline-none font-body text-body-md text-light-on-surface"
            />
          </div>
        </div>

        {/* Icon Picker */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface-variant">Choose Icon</span>
          <div className="grid grid-cols-4 gap-2">
            {HABIT_ICON_OPTIONS.map((opt, idx) => {
              const selected = icon === opt.icon;
              return (
                <button
                  key={opt.icon}
                  type="button"
                  onClick={() => {
                    setIcon(opt.icon);
                    setTone(idx % 2 === 1 ? 'secondary' : 'primary');
                  }}
                  className={`py-2 px-1 rounded-md border-2 flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant'
                  }`}
                >
                  <Icon name={opt.icon} size={20} />
                  <span className="font-label text-[10px]">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Coin Reward */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Coin Reward
          </span>
          <div className="grid grid-cols-4 gap-2">
            {COIN_PRESETS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setCoins(amount)}
                className={`py-2 rounded-full font-mono text-mono-md tabular-nums border-2 cursor-pointer transition-colors ${
                  coins === amount
                    ? 'bg-coin-surface text-on-coin-surface border-coin-gold'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                }`}
              >
                +{amount}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-6 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 font-label text-label-lg cursor-pointer hover:bg-light-primary-container active:translate-y-0.5 transition-all"
        >
          Create Quest
        </button>
      </form>
    </div>
  );
};
