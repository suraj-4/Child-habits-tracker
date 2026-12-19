import React from 'react';
import { ChildProfile, HabitQuest, RewardVoucher, WalletPack } from '../types';
import { WALLET_PACKS } from '../data/seed';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface ParentHomeViewProps {
  childrenList: ChildProfile[];
  activeChildId: string;
  quests: HabitQuest[];
  vouchers: RewardVoucher[];
  onSelectChild: (childId: string) => void;
  onAddHabit: () => void;
  onPlayProof: (quest: HabitQuest) => void;
  onApproveQuest: (questId: string) => void;
  onRejectQuest: (quest: HabitQuest) => void;
  onFulfillVoucher: (voucherId: string) => void;
  onSelectWalletPack: (pack: WalletPack) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const ParentHomeView: React.FC<ParentHomeViewProps> = ({
  childrenList,
  activeChildId,
  quests,
  vouchers,
  onSelectChild,
  onAddHabit,
  onPlayProof,
  onApproveQuest,
  onRejectQuest,
  onFulfillVoucher,
  onSelectWalletPack,
}) => {
  const pendingForActive = quests.filter(
    (q) => q.childId === activeChildId && q.active && q.status === 'waiting'
  );
  const allPending = quests.filter((q) => q.active && q.status === 'waiting');
  const displayPending = pendingForActive.length > 0 ? pendingForActive : allPending;
  const pendingVouchers = vouchers.filter((v) => v.status === 'pending');

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Family Group Switcher */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="grid grid-cols-2 gap-gutter-md">
          {childrenList.map((child) => {
            const isSelected = child.id === activeChildId;
            const childActive = quests.filter((q) => q.childId === child.id && q.active);
            const childDone = childActive.filter((q) => q.status === 'approved').length;

            return (
              <button
                key={child.id}
                type="button"
                onClick={() => onSelectChild(child.id)}
                className={`rounded-lg p-gutter-md flex items-center gap-gutter-md text-left transition-all duration-100 cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-2 border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                {child.avatarUrl ? (
                  <SafeImage
                    src={child.avatarUrl}
                    alt={child.name}
                    fallbackLabel={child.initial}
                    fallbackBgClass={
                      isSelected ? 'bg-light-on-primary/20' : 'bg-light-secondary-container'
                    }
                    fallbackColorClass={
                      isSelected ? 'text-light-on-primary' : 'text-light-on-secondary-container'
                    }
                    className={`w-10 h-10 rounded-full object-cover shrink-0 border-2 ${
                      isSelected ? 'border-light-on-primary' : 'border-light-outline-variant'
                    }`}
                  />
                ) : (
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-headline text-headline-md shrink-0 ${
                      isSelected
                        ? 'bg-light-on-primary text-light-primary'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    {child.initial}
                  </span>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md truncate">
                    {child.name} ({child.age})
                  </span>
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      isSelected ? 'opacity-90' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {childDone}/{childActive.length} today
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pending Video Proof Approvals */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Pending Reviews
            </h2>
            <span
              role="status"
              className={`inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full tabular-nums ${
                displayPending.length > 0
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'bg-light-surface-container-highest text-light-on-surface-variant'
              }`}
            >
              <span className="font-label text-label-sm">{displayPending.length}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onAddHabit}
            className="font-label text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            + Add Habit
          </button>
        </div>

        {displayPending.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container">
              <Icon name="task_alt" size={26} />
            </span>
            <h3 className="font-title text-title-md text-light-on-surface">All caught up!</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No quest videos waiting for review right now.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {displayPending.map((quest) => {
              const owner = childrenList.find((c) => c.id === quest.childId);
              return (
                <article
                  key={quest.id}
                  className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="font-title text-title-lg text-light-on-surface truncate">
                        {quest.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {owner?.name || 'Child'} • Video uploaded{' '}
                        {quest.proof?.uploadedLabel || 'recently'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-coin-surface text-on-coin-surface tabular-nums shrink-0">
                      <span className="font-label text-label-sm">{quest.coins} Coins</span>
                    </span>
                  </header>

                  {/* Video Proof Preview */}
                  <div className="relative rounded-md overflow-hidden aspect-video bg-light-inverse-surface border border-light-outline-variant">
                    <SafeImage
                      src={quest.proof?.thumbnailUrl}
                      alt={`${quest.title} video proof thumbnail`}
                      fallbackIcon="videocam"
                      fallbackBgClass="bg-light-inverse-surface"
                      fallbackColorClass="text-light-inverse-on-surface"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onPlayProof(quest)}
                      aria-label={`Play video proof for ${quest.title}`}
                      className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-light-surface-container-lowest/95 text-light-primary flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Icon name="play_arrow" size={30} filled />
                    </button>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-sm bg-light-inverse-surface/85 text-light-inverse-on-surface font-mono text-label-sm tabular-nums">
                      {formatDuration(quest.proof?.durationSec ?? 24)}
                    </span>
                  </div>

                  <footer className="grid grid-cols-2 gap-gutter-md">
                    <button
                      type="button"
                      onClick={() => onRejectQuest(quest)}
                      className="py-2.5 px-4 rounded-full bg-light-surface-container-lowest text-light-error border-2 border-light-outline-variant hover:bg-light-error-container/40 active:scale-[0.98] transition-all font-label text-label-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="close" size={18} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onApproveQuest(quest.id)}
                      className="py-2.5 px-4 rounded-full bg-light-primary text-light-on-primary border-b-4 border-light-on-primary-container/30 hover:bg-light-primary-container active:translate-y-0.5 transition-all font-label text-label-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="check" size={18} />
                      <span>Confirm</span>
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Pending Reward Redemptions (appears only when kids redeem real treats) */}
      {pendingVouchers.length > 0 && (
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Reward Requests
          </h2>
          {pendingVouchers.map((voucher) => (
            <article
              key={voucher.id}
              className="rounded-lg bg-light-surface-container-lowest border-2 border-coin-gold/50 p-gutter-md flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-md bg-coin-surface text-coin-gold flex items-center justify-center shrink-0">
                  <Icon name={voucher.icon} size={22} />
                </span>
                <div className="flex flex-col min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface truncate">
                    {voucher.itemName}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {voucher.childName} redeemed · {voucher.cost} Coins
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onFulfillVoucher(voucher.id)}
                className="shrink-0 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container whitespace-nowrap"
              >
                Give Reward
              </button>
            </article>
          ))}
        </section>
      )}

      {/* Quick Coin Top-Up Store Teaser */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Top Up Parent Wallet
          </h2>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Save up to 15%
          </span>
        </div>

        <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
          {WALLET_PACKS.map((pack) => {
            const isPopular = pack.highlight === 'popular';
            const isBest = pack.highlight === 'best';
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onSelectWalletPack(pack)}
                className={`rounded-lg p-gutter-md flex flex-col items-center justify-center gap-1 text-center tabular-nums transition-transform active:scale-95 cursor-pointer ${
                  isPopular
                    ? 'bg-coin-surface border-2 border-coin-gold'
                    : 'bg-light-surface-container-lowest border-2 border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span
                  className={`font-title text-title-md ${
                    isPopular ? 'text-on-coin-surface' : 'text-light-on-surface'
                  }`}
                >
                  {pack.coins.toLocaleString()}
                </span>
                <span
                  className={`font-label text-label-sm ${
                    isPopular
                      ? 'text-on-coin-surface'
                      : isBest
                        ? 'text-light-secondary'
                        : 'text-light-on-surface-variant'
                  }`}
                >
                  {pack.label}
                </span>
                <span
                  className={`font-mono text-mono-md mt-1 ${
                    isPopular ? 'text-on-coin-surface' : 'text-light-primary'
                  }`}
                >
                  ₹{pack.priceInr}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
