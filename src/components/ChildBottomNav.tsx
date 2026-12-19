import React from 'react';
import { ChildTab } from '../types';
import { Icon } from './Icon';

interface ChildBottomNavProps {
  activeTab: ChildTab;
  onSelectTab: (tab: ChildTab) => void;
}

const ITEMS: Array<{ id: ChildTab; label: string; icon: string }> = [
  { id: 'quests', label: 'Quests', icon: 'explore' },
  { id: 'streaks', label: 'Streaks', icon: 'local_fire_department' },
  { id: 'shop', label: 'Shop', icon: 'storefront' },
  { id: 'profile', label: 'Profile', icon: 'face' },
];

export const ChildBottomNav: React.FC<ChildBottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Child Navigation"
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
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer ${
              isActive
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <Icon name={item.icon} size={22} filled={isActive} />
            <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
