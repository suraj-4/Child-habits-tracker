import React, { useState } from 'react';
import { HabitQuest } from '../types';
import { Icon } from './Icon';

interface RejectProofModalProps {
  quest: HabitQuest;
  onClose: () => void;
  onConfirmReject: (questId: string, reason: string) => void;
}

const QUICK_REASONS = [
  'Too blurry — try again!',
  'Almost done, finish the rest!',
  'Show the final result clearly',
];

export const RejectProofModal: React.FC<RejectProofModalProps> = ({
  quest,
  onClose,
  onConfirmReject,
}) => {
  const [reason, setReason] = useState(QUICK_REASONS[0]);

  return (
    <div
      className="fixed inset-0 z-40 bg-light-inverse-surface/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Send friendly feedback"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-xl sm:rounded-xl bg-light-surface border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md animate-sheet-up"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Ask for a Retry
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

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Send a quick, encouraging note about <strong className="text-light-on-surface">{quest.title}</strong>:
        </p>

        <div className="flex flex-col gap-gutter-xs">
          {QUICK_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className={`w-full text-left px-4 py-2.5 rounded-md border-2 font-body text-body-md cursor-pointer transition-colors ${
                reason === r
                  ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-gutter-md pt-1">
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
              onConfirmReject(quest.id, reason);
              onClose();
            }}
            className="py-2.5 px-4 rounded-full bg-light-secondary text-light-on-secondary border-b-4 border-light-on-secondary-container/30 font-label text-label-lg cursor-pointer"
          >
            Send Note
          </button>
        </div>
      </div>
    </div>
  );
};
