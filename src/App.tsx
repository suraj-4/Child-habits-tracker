import React, { useCallback, useEffect, useState } from 'react';
import {
  AppState,
  ChildTab,
  HabitQuest,
  ParentTab,
  ShopItem,
  VideoProof,
  WalletPack,
} from './types';
import { STORAGE_KEY, createInitialState } from './data/seed';
import { ChildHeader } from './components/ChildHeader';
import { ChildBottomNav } from './components/ChildBottomNav';
import { ParentHeader } from './components/ParentHeader';
import { ParentBottomNav } from './components/ParentBottomNav';
import { ChildHomeView } from './views/ChildHomeView';
import { RecordProofView } from './views/RecordProofView';
import { ShopView } from './views/ShopView';
import { StreaksView } from './views/StreaksView';
import { ProfileView } from './views/ProfileView';
import { ParentHomeView } from './views/ParentHomeView';
import { ParentHabitsView } from './views/ParentHabitsView';
import { ParentWalletView } from './views/ParentWalletView';
import { ParentReportsView } from './views/ParentReportsView';
import { VideoProofModal } from './components/VideoProofModal';
import { AddHabitModal } from './components/AddHabitModal';
import { RejectProofModal } from './components/RejectProofModal';
import { MysteryBoxModal } from './components/MysteryBoxModal';
import { WalletTopUpModal } from './components/WalletTopUpModal';
import { Icon } from './components/Icon';

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.children) || !Array.isArray(parsed.quests)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [recordingQuestId, setRecordingQuestId] = useState<string | null>(null);
  const [viewingProofQuestId, setViewingProofQuestId] = useState<string | null>(null);
  const [rejectingQuest, setRejectingQuest] = useState<HabitQuest | null>(null);
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [selectedPack, setSelectedPack] = useState<WalletPack | null>(null);
  const [mysteryReward, setMysteryReward] = useState<{ coins: number; label: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Persist to localStorage, sanitizing transient blob URLs so reloads never break previews
  useEffect(() => {
    try {
      const serializable: AppState = {
        ...state,
        quests: state.quests.map((q) => {
          if (!q.proof || !q.proof.mediaUrl.startsWith('blob:')) return q;
          const safeThumb = q.proof.thumbnailUrl.startsWith('blob:')
            ? ''
            : q.proof.thumbnailUrl;
          return {
            ...q,
            proof: {
              ...q.proof,
              mediaUrl: safeThumb,
              thumbnailUrl: safeThumb,
              isSimulated: true,
            },
          };
        }),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activeChild =
    state.children.find((c) => c.id === state.activeChildId) || state.children[0];
  const childQuests = state.quests.filter((q) => q.childId === activeChild.id);
  const pendingReviewCount = state.quests.filter((q) => q.active && q.status === 'waiting').length;

  const recordingQuest = recordingQuestId
    ? state.quests.find((q) => q.id === recordingQuestId) || null
    : null;
  const viewingProofQuest = viewingProofQuestId
    ? state.quests.find((q) => q.id === viewingProofQuestId) || null
    : null;
  const viewingProofOwner = viewingProofQuest
    ? state.children.find((c) => c.id === viewingProofQuest.childId)
    : undefined;

  // Navigation helpers
  const setChildTab = (tab: ChildTab) => {
    setRecordingQuestId(null);
    setState((s) => ({ ...s, mode: 'child', childTab: tab }));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const setParentTab = (tab: ParentTab) => {
    setRecordingQuestId(null);
    setState((s) => ({ ...s, mode: 'parent', parentTab: tab }));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Child submits video proof
  const handleSubmitProof = (questId: string, proof: VideoProof) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === questId
          ? {
              ...q,
              status: 'waiting',
              subtitle: 'Video sent',
              rejectReason: undefined,
              proof,
            }
          : q
      ),
    }));
    setRecordingQuestId(null);
    showToast('Video sent to Parent Hub for review!');
  };

  // Parent approves quest proof
  const handleApproveQuest = (questId: string) => {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;
    const owner = state.children.find((c) => c.id === quest.childId);
    if (!owner) return;

    setState((prev) => {
      const updatedQuests = prev.quests.map((q) => {
        if (q.id !== questId) return q;
        const nextDays = [...q.completedDays];
        nextDays[4] = true; // Today (Fri)
        return {
          ...q,
          status: 'approved' as const,
          subtitle: 'Mom approved!',
          statusLabel: 'Mom approved!',
          completedDays: nextDays,
        };
      });

      const ownerQuests = updatedQuests.filter((q) => q.childId === owner.id && q.active);
      const allDoneNow =
        ownerQuests.length > 0 && ownerQuests.every((q) => q.status === 'approved');

      const updatedChildren = prev.children.map((c) => {
        if (c.id !== owner.id) return c;
        const nextXp = c.xp + quest.coins * 2;
        const leveledUp = nextXp >= c.xpToNext;
        const nextStreak = allDoneNow ? c.streakDays + 1 : c.streakDays;
        return {
          ...c,
          coins: c.coins + quest.coins,
          xp: leveledUp ? nextXp - c.xpToNext : nextXp,
          level: leveledUp ? c.level + 1 : c.level,
          xpToNext: leveledUp ? c.xpToNext + 100 : c.xpToNext,
          petHappiness: Math.min(100, c.petHappiness + 10),
          streakDays: nextStreak,
          bestStreak: Math.max(c.bestStreak, nextStreak),
        };
      });

      return {
        ...prev,
        parentWallet: Math.max(0, prev.parentWallet - quest.coins),
        quests: updatedQuests,
        children: updatedChildren,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            type: 'reward_payout',
            title: `${quest.title} · ${owner.name}`,
            subtitle: 'Quest approved',
            amount: -quest.coins,
            timestamp: new Date().toISOString(),
          },
          ...prev.transactions,
        ],
      };
    });

    showToast(`Confirmed! +${quest.coins} coins sent to ${owner.name}.`);
  };

  // Parent rejects proof with friendly note
  const handleConfirmReject = (questId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === questId
          ? {
              ...q,
              status: 'rejected',
              rejectReason: reason,
            }
          : q
      ),
    }));
    showToast('Retry note sent to your child.');
  };

  // Parent adds a new habit quest
  const handleCreateHabit = (
    draft: Omit<HabitQuest, 'id' | 'status' | 'active' | 'completedDays'>
  ) => {
    const newQuest: HabitQuest = {
      ...draft,
      id: `q-${Date.now()}`,
      status: 'pending',
      active: true,
      completedDays: [false, false, false, false, false, false, false],
    };
    setState((prev) => ({
      ...prev,
      activeChildId: draft.childId,
      quests: [newQuest, ...prev.quests],
    }));
    showToast(`Added "${draft.title}" quest!`);
  };

  const handleToggleQuestActive = (questId: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => (q.id === questId ? { ...q, active: !q.active } : q)),
    }));
  };

  const handleDeleteQuest = (questId: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== questId),
    }));
    showToast('Habit removed.');
  };

  const handleResetQuestForToday = (questId: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === questId
          ? {
              ...q,
              status: 'pending',
              subtitle: q.statusLabel ? 'Ready again' : q.subtitle,
              rejectReason: undefined,
              proof: undefined,
            }
          : q
      ),
    }));
    showToast('Quest reset for today.');
  };

  // Shop purchase / equip / mystery box
  const handleBuyItem = (item: ShopItem) => {
    if (activeChild.coins < item.price) {
      showToast('Complete more quests to earn coins!');
      return;
    }

    setState((prev) => {
      const updatedChildren = prev.children.map((c) => {
        if (c.id !== prev.activeChildId) return c;
        const base = { ...c, coins: c.coins - item.price };
        if (item.kind === 'gear') {
          return {
            ...base,
            ownedItemIds: c.ownedItemIds.includes(item.id)
              ? c.ownedItemIds
              : [...c.ownedItemIds, item.id],
            equippedItemIds: c.equippedItemIds.includes(item.id)
              ? c.equippedItemIds
              : [...c.equippedItemIds, item.id],
          };
        }
        if (item.kind === 'pet_treat') {
          return {
            ...base,
            petHappiness: Math.min(100, c.petHappiness + (item.happinessBoost ?? 20)),
          };
        }
        return base;
      });

      const nextVouchers =
        item.kind === 'parent_reward'
          ? [
              {
                id: `v-${Date.now()}`,
                childId: activeChild.id,
                childName: activeChild.name,
                itemId: item.id,
                itemName: item.name,
                icon: item.icon || 'redeem',
                cost: item.price,
                redeemedAt: new Date().toISOString(),
                status: 'pending' as const,
              },
              ...prev.vouchers,
            ]
          : prev.vouchers;

      const nextTx =
        item.kind === 'parent_reward'
          ? [
              {
                id: `tx-${Date.now()}`,
                type: 'voucher_redeem' as const,
                title: `${item.name} · ${activeChild.name}`,
                subtitle: 'Reward ticket redeemed',
                amount: 0,
                timestamp: new Date().toISOString(),
              },
              ...prev.transactions,
            ]
          : prev.transactions;

      return {
        ...prev,
        children: updatedChildren,
        vouchers: nextVouchers,
        transactions: nextTx,
      };
    });

    if (item.kind === 'gear') {
      showToast(`Unlocked & equipped ${item.name}!`);
    } else if (item.kind === 'pet_treat') {
      showToast(`Yum! ${activeChild.petName} loved ${item.name}!`);
    } else {
      showToast(`${item.name} ticket sent to Mom & Dad!`);
    }
  };

  const handleToggleEquip = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) => {
        if (c.id !== prev.activeChildId) return c;
        const equipped = c.equippedItemIds.includes(itemId)
          ? c.equippedItemIds.filter((id) => id !== itemId)
          : [...c.equippedItemIds, itemId];
        return { ...c, equippedItemIds: equipped };
      }),
    }));
  };

  const handleOpenMysteryBox = () => {
    if (activeChild.coins < 100 || activeChild.mysteryBoxClaimedToday) return;
    const prizes = [
      { coins: 150, label: 'Golden Bone Bonus!' },
      { coins: 200, label: 'Super Star Jackpot!' },
      { coins: 120, label: 'Lucky Sprout Gift!' },
    ];
    const won = prizes[Math.floor(Math.random() * prizes.length)];
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId
          ? {
              ...c,
              coins: c.coins - 100 + won.coins,
              petHappiness: Math.min(100, c.petHappiness + 15),
              mysteryBoxClaimedToday: true,
            }
          : c
      ),
    }));
    setMysteryReward(won);
  };

  const handlePetBuddy = () => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId
          ? { ...c, petHappiness: Math.min(100, c.petHappiness + 5) }
          : c
      ),
    }));
    showToast(`${activeChild.petName} wagged its tail!`);
  };

  const handleFulfillVoucher = (voucherId: string) => {
    setState((prev) => ({
      ...prev,
      vouchers: prev.vouchers.map((v) =>
        v.id === voucherId ? { ...v, status: 'fulfilled' } : v
      ),
    }));
    showToast('Reward marked as fulfilled!');
  };

  const handleConfirmTopUp = (pack: WalletPack) => {
    setState((prev) => ({
      ...prev,
      parentWallet: prev.parentWallet + pack.coins,
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'topup',
          title: 'Wallet Top-Up',
          subtitle: `${pack.coins.toLocaleString()} Coins pack · ₹${pack.priceInr}`,
          amount: pack.coins,
          timestamp: new Date().toISOString(),
        },
        ...prev.transactions,
      ],
    }));
    showToast(`Added ${pack.coins.toLocaleString()} coins to Parent Wallet!`);
  };

  const handleResetDemoData = () => {
    const fresh = createInitialState();
    fresh.mode = 'parent';
    fresh.parentTab = 'home';
    setState(fresh);
    window.localStorage.removeItem(STORAGE_KEY);
    showToast('Sample data restored.');
  };

  const childHeaderTitle =
    state.childTab === 'quests'
      ? `Hey, ${activeChild.name}!`
      : state.childTab === 'shop'
        ? 'Reward Shop'
        : state.childTab === 'streaks'
          ? 'My Streaks'
          : 'My Profile';

  const parentHeaderTitle =
    state.parentTab === 'home'
      ? 'Parent Hub'
      : state.parentTab === 'habits'
        ? 'Manage Habits'
        : state.parentTab === 'wallet'
          ? 'Family Wallet'
          : 'Weekly Reports';

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low">
      <div className="min-h-screen max-w-md mx-auto flex flex-col bg-light-surface md:shadow-[0_8px_40px_rgba(0,100,63,0.08)] md:border-x md:border-light-outline-variant/40 relative">
        {/* Full-screen Record Video Proof task flow */}
        {state.mode === 'child' && recordingQuest ? (
          <RecordProofView
            quest={recordingQuest}
            onBack={() => setRecordingQuestId(null)}
            onSubmitProof={handleSubmitProof}
          />
        ) : state.mode === 'child' ? (
          <>
            <ChildHeader
              child={activeChild}
              title={childHeaderTitle}
              pendingReviewCount={pendingReviewCount}
              onSwitchToParent={() => setParentTab('home')}
              onOpenCoins={() => setChildTab('shop')}
            />

            {state.childTab === 'quests' && (
              <ChildHomeView
                child={activeChild}
                quests={childQuests}
                onRecordQuest={(q) => setRecordingQuestId(q.id)}
                onViewWaitingProof={(q) => setViewingProofQuestId(q.id)}
                onOpenStreaks={() => setChildTab('streaks')}
                onOpenProfile={() => setChildTab('profile')}
              />
            )}

            {state.childTab === 'streaks' && (
              <StreaksView
                child={activeChild}
                quests={childQuests}
                onGoToQuests={() => setChildTab('quests')}
              />
            )}

            {state.childTab === 'shop' && (
              <ShopView
                child={activeChild}
                onBuyItem={handleBuyItem}
                onToggleEquip={handleToggleEquip}
                onOpenMysteryBox={handleOpenMysteryBox}
              />
            )}

            {state.childTab === 'profile' && (
              <ProfileView
                child={activeChild}
                vouchers={state.vouchers}
                onPetBuddy={handlePetBuddy}
                onToggleEquip={handleToggleEquip}
                onGoToShop={() => setChildTab('shop')}
                onSwitchToParent={() => setParentTab('home')}
              />
            )}

            <ChildBottomNav activeTab={state.childTab} onSelectTab={setChildTab} />
          </>
        ) : (
          <>
            <ParentHeader
              parentWallet={state.parentWallet}
              title={parentHeaderTitle}
              subtitle="Family Group"
              onOpenWallet={() => setParentTab('wallet')}
              onSwitchToChild={() => setChildTab('quests')}
            />

            {state.parentTab === 'home' && (
              <ParentHomeView
                childrenList={state.children}
                activeChildId={state.activeChildId}
                quests={state.quests}
                vouchers={state.vouchers}
                onSelectChild={(id) => setState((s) => ({ ...s, activeChildId: id }))}
                onAddHabit={() => setShowAddHabit(true)}
                onPlayProof={(q) => setViewingProofQuestId(q.id)}
                onApproveQuest={handleApproveQuest}
                onRejectQuest={(q) => setRejectingQuest(q)}
                onFulfillVoucher={handleFulfillVoucher}
                onSelectWalletPack={(pack) => setSelectedPack(pack)}
              />
            )}

            {state.parentTab === 'habits' && (
              <ParentHabitsView
                childrenList={state.children}
                activeChildId={state.activeChildId}
                quests={state.quests}
                onSelectChild={(id) => setState((s) => ({ ...s, activeChildId: id }))}
                onAddHabit={() => setShowAddHabit(true)}
                onToggleActive={handleToggleQuestActive}
                onDeleteQuest={handleDeleteQuest}
                onResetQuestForToday={handleResetQuestForToday}
              />
            )}

            {state.parentTab === 'wallet' && (
              <ParentWalletView
                parentWallet={state.parentWallet}
                vouchers={state.vouchers}
                transactions={state.transactions}
                onSelectWalletPack={(pack) => setSelectedPack(pack)}
                onFulfillVoucher={handleFulfillVoucher}
              />
            )}

            {state.parentTab === 'reports' && (
              <ParentReportsView
                childrenList={state.children}
                quests={state.quests}
                onResetDemoData={handleResetDemoData}
              />
            )}

            <ParentBottomNav
              activeTab={state.parentTab}
              pendingCount={pendingReviewCount}
              onSelectTab={setParentTab}
            />
          </>
        )}

        {/* Modals */}
        {viewingProofQuest && (
          <VideoProofModal
            quest={viewingProofQuest}
            childName={viewingProofOwner?.name || activeChild.name}
            isParentMode={state.mode === 'parent'}
            onClose={() => setViewingProofQuestId(null)}
            onApprove={state.mode === 'parent' ? handleApproveQuest : undefined}
            onReject={state.mode === 'parent' ? (q) => setRejectingQuest(q) : undefined}
          />
        )}

        {showAddHabit && (
          <AddHabitModal
            childrenList={state.children}
            defaultChildId={state.activeChildId}
            onClose={() => setShowAddHabit(false)}
            onCreate={handleCreateHabit}
          />
        )}

        {rejectingQuest && (
          <RejectProofModal
            quest={rejectingQuest}
            onClose={() => setRejectingQuest(null)}
            onConfirmReject={handleConfirmReject}
          />
        )}

        {selectedPack && (
          <WalletTopUpModal
            pack={selectedPack}
            currentBalance={state.parentWallet}
            onClose={() => setSelectedPack(null)}
            onConfirm={handleConfirmTopUp}
          />
        )}

        {mysteryReward && (
          <MysteryBoxModal
            rewardCoins={mysteryReward.coins}
            rewardLabel={mysteryReward.label}
            onClose={() => setMysteryReward(null)}
          />
        )}

        {/* Crisp Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-32px)] px-4 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface shadow-lg inline-flex items-center gap-2 animate-toast-pop"
          >
            <Icon name="check_circle" size={18} filled className="text-light-inverse-primary" />
            <span className="font-label text-label-sm whitespace-nowrap truncate">{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
