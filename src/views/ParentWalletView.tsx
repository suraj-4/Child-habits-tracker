import React from 'react';
import { RewardVoucher, WalletPack, WalletTransaction } from '../types';
import { WALLET_PACKS } from '../data/seed';
import { Icon } from '../components/Icon';

interface ParentWalletViewProps {
  parentWallet: number;
  vouchers: RewardVoucher[];
  transactions: WalletTransaction[];
  onSelectWalletPack: (pack: WalletPack) => void;
  onFulfillVoucher: (voucherId: string) => void;
}

export const ParentWalletView: React.FC<ParentWalletViewProps> = ({
  parentWallet,
  vouchers,
  transactions,
  onSelectWalletPack,
  onFulfillVoucher,
}) => {
  const totalAwarded = transactions
    .filter((tx) => tx.type === 'reward_payout')
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-section">
      {/* Balance Hero */}
      <article className="rounded-lg bg-coin-surface border-2 border-coin-gold p-gutter-xl flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm text-on-coin-surface">
            Family Coin Balance
          </span>
          <Icon name="account_balance_wallet" size={26} filled className="text-coin-gold" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-headline text-display-lg text-on-coin-surface tabular-nums leading-none">
            {parentWallet.toLocaleString()}
          </span>
          <span className="font-title text-title-md text-on-coin-surface/80">Coins</span>
        </div>
        <p className="font-body text-body-sm text-on-coin-surface/90">
          {totalAwarded.toLocaleString()} coins awarded to kids from completed quests.
        </p>
      </article>

      {/* Top Up Packs */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
            Top Up Packs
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

      {/* Reward Vouchers */}
      {vouchers.length > 0 && (
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Kids&apos; Reward Tickets
          </h2>
          {vouchers.map((v) => (
            <article
              key={v.id}
              className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span className="w-10 h-10 rounded-md bg-coin-surface text-coin-gold flex items-center justify-center shrink-0">
                  <Icon name={v.icon} size={22} />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-light-on-surface truncate">
                    {v.itemName}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {v.childName} · {v.cost} Coins
                  </span>
                </div>
              </div>
              {v.status === 'pending' ? (
                <button
                  type="button"
                  onClick={() => onFulfillVoucher(v.id)}
                  className="px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer whitespace-nowrap"
                >
                  Fulfill
                </button>
              ) : (
                <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                  Done
                </span>
              )}
            </article>
          ))}
        </section>
      )}

      {/* Transaction History */}
      <section className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface">Activity Log</h2>
        <div className="rounded-lg bg-light-surface-container-lowest border-2 border-light-outline-variant divide-y divide-light-outline-variant/50">
          {transactions.map((tx) => {
            const positive = tx.amount >= 0;
            return (
              <div
                key={tx.id}
                className="p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      positive
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                    }`}
                  >
                    <Icon
                      name={tx.type === 'topup' ? 'add_card' : tx.type === 'voucher_redeem' ? 'redeem' : 'check_circle'}
                      size={20}
                    />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {tx.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {tx.subtitle}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-mono-md tabular-nums shrink-0 ${
                    positive ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }`}
                >
                  {positive ? '+' : ''}
                  {tx.amount.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
