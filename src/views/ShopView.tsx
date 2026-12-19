import React, { useState } from 'react';
import { ChildProfile, ShopCategory, ShopItem } from '../types';
import { SHOP_ITEMS } from '../data/seed';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface ShopViewProps {
  child: ChildProfile;
  onBuyItem: (item: ShopItem) => void;
  onToggleEquip: (itemId: string) => void;
  onOpenMysteryBox: () => void;
}

const TABS: Array<{ id: ShopCategory; label: string; icon: string }> = [
  { id: 'gear', label: 'Gear', icon: 'checkroom' },
  { id: 'pets', label: 'Pets', icon: 'pets' },
  { id: 'treats', label: 'Treats', icon: 'redeem' },
];

export const ShopView: React.FC<ShopViewProps> = ({
  child,
  onBuyItem,
  onToggleEquip,
  onOpenMysteryBox,
}) => {
  const [activeCategory, setActiveCategory] = useState<ShopCategory>('gear');

  const visibleItems =
    activeCategory === 'gear'
      ? SHOP_ITEMS.filter((item) => item.featuredOnGear)
      : SHOP_ITEMS.filter((item) => item.category === activeCategory);

  const sectionHeading =
    activeCategory === 'gear'
      ? 'Avatar & Pet Gear'
      : activeCategory === 'pets'
        ? 'Buddy Care & Toys'
        : 'Parent Rewards';

  const canAffordMystery = child.coins >= 100 && !child.mysteryBoxClaimedToday;

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Shop categories"
        className="grid grid-cols-3 p-1 rounded-full bg-light-surface-container border-2 border-light-outline-variant gap-1"
      >
        {TABS.map((tab) => {
          const isSelected = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              onClick={() => setActiveCategory(tab.id)}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-full transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Icon name={tab.icon} size={18} filled={isSelected} />
              <span className="font-label text-label-sm whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Featured Mystery Box Banner */}
      <section
        aria-label="Daily Bonus Mystery Box"
        className="rounded-lg bg-light-secondary-container border-2 border-light-secondary/40 p-gutter-lg flex items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-label text-label-sm text-light-on-secondary-container">
            {child.mysteryBoxClaimedToday ? 'Claimed Today' : 'Daily Bonus'}
          </span>
          <h2 className="font-headline text-headline-md text-light-on-secondary-container leading-tight">
            Mystery Surprise Box
          </h2>
          <p className="font-body text-body-sm text-light-on-secondary-container">
            {child.mysteryBoxClaimedToday
              ? 'Come back tomorrow for another surprise!'
              : 'Win bonus coins or a rare badge!'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMysteryBox}
          disabled={!canAffordMystery}
          className={`shrink-0 px-4 py-2.5 rounded-full tabular-nums transition-all duration-100 ${
            child.mysteryBoxClaimedToday
              ? 'bg-light-surface-container-highest text-light-on-surface-variant cursor-default'
              : canAffordMystery
                ? 'bg-light-secondary text-light-on-secondary border-b-4 border-light-on-secondary-container/30 active:translate-y-0.5 cursor-pointer hover:brightness-95'
                : 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed'
          }`}
        >
          <span className="font-label text-label-lg whitespace-nowrap">
            {child.mysteryBoxClaimedToday ? 'Opened' : '100'}
          </span>
        </button>
      </section>

      {/* Shop Items 2-Column Grid */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
            {sectionHeading}
          </h2>
          {activeCategory === 'gear' && (
            <button
              type="button"
              onClick={() => setActiveCategory('treats')}
              className="font-label text-label-sm text-light-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              See all
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          {visibleItems.map((item) => {
            const isOwned = item.equippable && child.ownedItemIds.includes(item.id);
            const isEquipped = item.equippable && child.equippedItemIds.includes(item.id);
            const canAfford = child.coins >= item.price;

            return (
              <article
                key={item.id}
                className="h-full rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  {item.imageUrl ? (
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      fallbackIcon={item.kind === 'pet_treat' ? 'pets' : 'checkroom'}
                      className="w-full aspect-square rounded-md object-cover border border-light-outline-variant/50"
                    />
                  ) : (
                    <div
                      className={`w-full aspect-square rounded-md flex items-center justify-center ${
                        item.iconBgClass || 'bg-coin-surface'
                      }`}
                    >
                      <Icon
                        name={item.icon || 'redeem'}
                        size={44}
                        className={item.iconColorClass || 'text-coin-gold'}
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                      {item.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                {isOwned ? (
                  <button
                    type="button"
                    onClick={() => onToggleEquip(item.id)}
                    className={`w-full py-2 px-3 rounded-full inline-flex items-center justify-center gap-1.5 transition-all duration-100 cursor-pointer ${
                      isEquipped
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container-low text-light-primary border-2 border-light-primary'
                    }`}
                  >
                    <Icon name={isEquipped ? 'check_circle' : 'checkroom'} size={16} filled={isEquipped} />
                    <span className="font-label text-label-sm whitespace-nowrap">
                      {isEquipped ? 'Equipped' : 'Equip'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item)}
                    className={`w-full py-2 px-3 rounded-full inline-flex items-center justify-center gap-1.5 tabular-nums transition-all duration-100 ${
                      canAfford
                        ? 'bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 hover:bg-light-primary-container active:translate-y-0.5 cursor-pointer'
                        : 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed'
                    }`}
                  >
                    <Icon
                      name={canAfford ? 'monetization_on' : 'lock'}
                      size={16}
                      filled={canAfford}
                    />
                    <span className="font-label text-label-lg whitespace-nowrap">{item.price}</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
