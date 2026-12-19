import React from 'react';
import { ParentTab } from '../types';
import { Icon } from './Icon';

interface ParentBottomNavProps {
  activeTab: ParentTab;
  pendingCount: number;
  onSelectTab: (tab: ParentTab) => void;
}

const ITEMS: Array<{ id: ParentTab; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'dashboard' },
  { id: 'habits', label: 'Habits', icon: 'checklist' },
  { id: 'wallet', label: 'Wallet', icon: 'account_balance_wallet' },
  { id: 'reports', label: 'Reports', icon: 'bar_chart' },
];

export const ParentBottomNav: React.FC<ParentBottomNavProps> = ({
  activeTab,
  pendingCount,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="Parent Navigation"
      className="fixed bottom-0 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface-container-lowest border-t-2 border-light-outline-variant px-gutter-md py-gutter-sm grid grid-cols-4 gap-gutter-xs"
    >
      {ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer ${
              isActive
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span className="relative inline-flex">
              <Icon name={item.icon} size={22} filled={isActive} />
              {item.id === 'home' && pendingCount > 0 && !isActive && (
                <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-light-secondary text-light-on-secondary font-mono text-[10px] font-semibold flex items-center justify-center leading-none">
                  {pendingCount}
                </span>
              )}
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
