import React from 'react';
import { ChildProfile, RewardVoucher } from '../types';
import { SHOP_ITEMS } from '../data/seed';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface ProfileViewProps {
  child: ChildProfile;
  vouchers: RewardVoucher[];
  onPetBuddy: () => void;
  onToggleEquip: (itemId: string) => void;
  onGoToShop: () => void;
  onSwitchToParent: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  child,
  vouchers,
  onPetBuddy,
  onToggleEquip,
  onGoToShop,
  onSwitchToParent,
}) => {
  const xpPct = Math.min(100, Math.round((child.xp / child.xpToNext) * 100));
  const ownedGear = SHOP_ITEMS.filter(
    (item) => item.equippable && child.ownedItemIds.includes(item.id)
  );
  const childVouchers = vouchers.filter((v) => v.childId === child.id);

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Explorer Profile Card */}
      <article className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-lg">
          <div className="relative shrink-0">
            {child.avatarUrl ? (
              <SafeImage
                src={child.avatarUrl}
                alt={child.name}
                fallbackLabel={child.initial}
                fallbackBgClass="bg-light-secondary-container"
                fallbackColorClass="text-light-on-secondary-container"
                className="w-20 h-20 rounded-full object-cover border-4 border-light-primary"
              />
            ) : (
              <span className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-display-lg border-4 border-light-primary">
                {child.initial}
              </span>
            )}
            <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-coin-surface text-on-coin-surface border-2 border-coin-gold/50 font-mono text-[12px] font-semibold">
              Lv.{child.level}
            </span>
          </div>

          <div className="flex-1 flex flex-col gap-1 min-w-0">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface leading-tight">
              {child.name} ({child.age})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Level {child.level} Explorer · {child.coins} Coins
            </p>
            <div className="flex flex-col gap-1 mt-1">
              <div className="flex items-center justify-between text-label-sm font-label tabular-nums">
                <span className="text-light-on-surface-variant">XP to Level {child.level + 1}</span>
                <span className="font-mono text-light-primary">
                  {child.xp}/{child.xpToNext}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-primary transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Buddy Care Card */}
      <article className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <SafeImage
            src={child.petImageUrl}
            alt={child.petName}
            fallbackIcon="pets"
            className="w-16 h-16 rounded-md object-cover border-2 border-light-primary/30 shrink-0"
          />
          <div className="flex-1 flex flex-col gap-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-light-on-surface">{child.petName}</h3>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {child.petHappiness}% joy
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary transition-all duration-300"
                style={{ width: `${child.petHappiness}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={onPetBuddy}
            className="py-2.5 px-3 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 hover:bg-light-primary-container active:translate-y-0.5 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="favorite" size={16} filled />
            <span className="font-label text-label-sm whitespace-nowrap">Pat Buddy</span>
          </button>
          <button
            type="button"
            onClick={onGoToShop}
            className="py-2.5 px-3 rounded-full bg-light-surface-container-low text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="storefront" size={16} />
            <span className="font-label text-label-sm whitespace-nowrap">Get Treats</span>
          </button>
        </div>
      </article>

      {/* My Gear */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">My Gear</h2>
          <button
            type="button"
            onClick={onGoToShop}
            className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
          >
            Visit Shop
          </button>
        </div>

        {ownedGear.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <Icon name="checkroom" size={28} className="text-light-on-surface-variant" />
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No outfits unlocked yet. Earn coins to grab the Hero Cape in the Reward Shop!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-gutter-md">
            {ownedGear.map((item) => {
              const isEquipped = child.equippedItemIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm">
                    {item.imageUrl ? (
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-10 h-10 rounded-md object-cover shrink-0"
                      />
                    ) : (
                      <span
                        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
                          item.iconBgClass || 'bg-light-primary-container'
                        } ${item.iconColorClass || 'text-light-on-primary-container'}`}
                      >
                        <Icon name={item.icon || 'checkroom'} size={20} />
                      </span>
                    )}
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleEquip(item.id)}
                    className={`w-full py-1.5 px-3 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                      isEquipped
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container text-light-on-surface'
                    }`}
                  >
                    {isEquipped ? 'Wearing' : 'Wear'}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Parent Reward Vouchers */}
      {childVouchers.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            My Reward Tickets
          </h2>
          <div className="flex flex-col gap-gutter-sm">
            {childVouchers.map((v) => (
              <article
                key={v.id}
                className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="w-10 h-10 rounded-md bg-coin-surface text-coin-gold flex items-center justify-center">
                    <Icon name={v.icon} size={22} />
                  </span>
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-light-on-surface">
                      {v.itemName}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {v.status === 'fulfilled' ? 'Enjoyed!' : 'Ask Mom or Dad to redeem'}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                    v.status === 'fulfilled'
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-coin-surface text-on-coin-surface'
                  }`}
                >
                  {v.status === 'fulfilled' ? 'Done' : 'Ready'}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Quick Switch to Parent Hub */}
      <button
        type="button"
        onClick={onSwitchToParent}
        className="w-full py-3 px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
      >
        <Icon name="supervisor_account" size={20} />
        <span className="font-label text-label-lg whitespace-nowrap">Switch to Parent Hub</span>
      </button>
    </main>
  );
};
