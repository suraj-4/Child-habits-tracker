import React from 'react';
import { Icon } from './Icon';

interface ParentHeaderProps {
  parentWallet: number;
  title?: string;
  subtitle?: string;
  onOpenWallet: () => void;
  onSwitchToChild: () => void;
}

export const ParentHeader: React.FC<ParentHeaderProps> = ({
  parentWallet,
  title = 'Parent Hub',
  subtitle = 'Family Group',
  onOpenWallet,
  onSwitchToChild,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-light-surface px-page-margin py-gutter-md flex items-center justify-between border-b-2 border-light-outline-variant/50">
      <div className="flex flex-col min-w-0">
        <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap truncate">
          {subtitle}
        </span>
        <h1 className="font-headline text-headline-md text-light-on-surface whitespace-nowrap truncate leading-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onOpenWallet}
          aria-label={`Parent wallet ${parentWallet.toLocaleString()} coins`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-coin-surface text-on-coin-surface border-2 border-coin-gold/30 tabular-nums hover:brightness-95 active:scale-95 transition-transform duration-150 cursor-pointer"
        >
          <Icon name="account_balance_wallet" size={18} filled className="text-coin-gold" />
          <span className="font-mono text-mono-md">{parentWallet.toLocaleString()}</span>
        </button>
        <button
          type="button"
          onClick={onSwitchToChild}
          aria-label="Switch to Child Mode"
          title="Child View"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <Icon name="child_care" size={20} />
        </button>
      </div>
    </header>
  );
};
