import React from 'react';
import { WalletPack } from '../types';
import { Icon } from './Icon';

interface WalletTopUpModalProps {
  pack: WalletPack;
  currentBalance: number;
  onClose: () => void;
  onConfirm: (pack: WalletPack) => void;
}

export const WalletTopUpModal: React.FC<WalletTopUpModalProps> = ({
  pack,
  currentBalance,
  onClose,
  onConfirm,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 bg-light-inverse-surface/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Parent Wallet Top-Up"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md animate-sheet-up"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Add Family Coins
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface cursor-pointer"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="rounded-lg bg-coin-surface border-2 border-coin-gold p-gutter-lg flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-on-coin-surface">{pack.label} Pack</span>
            <span className="font-headline text-display-lg-mobile text-on-coin-surface tabular-nums">
              +{pack.coins.toLocaleString()} Coins
            </span>
          </div>
          <span className="font-mono text-headline-md text-on-coin-surface tabular-nums">
            ₹{pack.priceInr}
          </span>
        </div>

        <div className="flex items-center justify-between px-1 font-body text-body-md">
          <span className="text-light-on-surface-variant">New Balance</span>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {(currentBalance + pack.coins).toLocaleString()} Coins
          </span>
        </div>

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Demo checkout — no real payment will be charged.
        </p>

        <div className="grid grid-cols-2 gap-gutter-md">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant font-label text-label-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(pack);
              onClose();
            }}
            className="py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 font-label text-label-lg cursor-pointer"
          >
            Add Coins
          </button>
        </div>
      </div>
    </div>
  );
};
