import React from 'react';
import { ChildProfile } from '../types';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface ChildHeaderProps {
  child: ChildProfile;
  title: string;
  pendingReviewCount: number;
  onSwitchToParent: () => void;
  onOpenCoins?: () => void;
}

export const ChildHeader: React.FC<ChildHeaderProps> = ({
  child,
  title,
  pendingReviewCount,
  onSwitchToParent,
  onOpenCoins,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-light-surface px-page-margin py-gutter-md flex items-center justify-between border-b-2 border-light-outline-variant/50">
      <div className="flex items-center gap-gutter-md min-w-0">
        {child.avatarUrl ? (
          <SafeImage
            src={child.avatarUrl}
            alt={`${child.name}'s explorer avatar`}
            fallbackLabel={child.initial}
            fallbackBgClass="bg-light-secondary-container"
            fallbackColorClass="text-light-on-secondary-container"
            className="w-11 h-11 rounded-full object-cover border-2 border-light-primary shrink-0"
          />
        ) : (
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-headline-md border-2 border-light-primary shrink-0">
            {child.initial}
          </span>
        )}
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap truncate">
            Level {child.level} Explorer
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface whitespace-nowrap truncate leading-tight">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onOpenCoins}
          aria-label={`${child.coins} coins balance`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-coin-surface text-on-coin-surface border-2 border-coin-gold/30 tabular-nums hover:brightness-95 active:scale-95 transition-transform duration-150 cursor-pointer"
        >
          <Icon name="monetization_on" size={18} filled className="text-coin-gold" />
          <span className="font-mono text-mono-md">{child.coins.toLocaleString()}</span>
        </button>

        <button
          type="button"
          onClick={onSwitchToParent}
          aria-label="Switch to Parent Mode"
          title="Parent Hub"
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <Icon name="supervisor_account" size={20} />
          {pendingReviewCount > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-light-secondary text-light-on-secondary font-mono text-[10px] font-semibold flex items-center justify-center leading-none border border-light-surface"
              aria-hidden="true"
            >
              {pendingReviewCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
