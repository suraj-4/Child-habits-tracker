import React from 'react';
import { Icon } from './Icon';

interface MysteryBoxModalProps {
  rewardCoins: number;
  rewardLabel: string;
  onClose: () => void;
}

export const MysteryBoxModal: React.FC<MysteryBoxModalProps> = ({
  rewardCoins,
  rewardLabel,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 bg-light-inverse-surface/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mystery Box Prize"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-light-surface border-2 border-light-secondary p-gutter-xl text-center flex flex-col items-center gap-gutter-md animate-sheet-up"
      >
        <div className="w-20 h-20 rounded-full bg-light-secondary-container text-light-secondary flex items-center justify-center animate-gentle-bounce">
          <Icon name="redeem" size={44} filled />
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-light-secondary">Surprise Unlocked!</span>
          <h2 className="font-headline text-display-lg-mobile text-light-on-surface">
            {rewardLabel}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            You won <strong className="text-coin-gold font-mono">+{rewardCoins} Coins</strong> for your explorer bank!
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 px-6 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 font-label text-label-lg cursor-pointer"
        >
          Collect Coins
        </button>
      </div>
    </div>
  );
};
