export type AppMode = 'child' | 'parent';

export type ChildTab = 'quests' | 'streaks' | 'shop' | 'profile';
export type ParentTab = 'home' | 'habits' | 'wallet' | 'reports';

export type QuestStatus = 'pending' | 'waiting' | 'approved' | 'rejected';

export type QuestIconTone = 'primary' | 'secondary' | 'neutral';

export type ShopCategory = 'gear' | 'pets' | 'treats';

export interface VideoProof {
  id: string;
  mediaUrl: string; // Object URL or data URL or fallback sample image
  thumbnailUrl: string;
  isVideo: boolean;
  isSimulated?: boolean;
  durationSec: number;
  uploadedAt: string; // e.g., ISO string
  uploadedLabel: string; // e.g., "10m ago"
  note?: string;
}

export interface HabitQuest {
  id: string;
  childId: string;
  title: string;
  subtitle: string;
  prompt: string;
  icon: string;
  iconTone: QuestIconTone;
  coins: number;
  status: QuestStatus;
  statusLabel?: string; // e.g. "Mom approved!"
  rejectReason?: string;
  proof?: VideoProof;
  active: boolean;
  completedDays: boolean[]; // Mon..Sun
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  initial: string;
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  streakDays: number;
  bestStreak: number;
  avatarUrl?: string;
  petName: string;
  petImageUrl: string;
  petHappiness: number; // 0..100
  ownedItemIds: string[];
  equippedItemIds: string[];
  mysteryBoxClaimedToday: boolean;
  badges: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    earned: boolean;
    progress: number;
    target: number;
  }>;
}

export interface ShopItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  category: ShopCategory;
  featuredOnGear: boolean; // Preserves the exact 4-item Stitch showcase grid on the default Gear tab
  imageUrl?: string;
  icon?: string;
  iconBgClass?: string;
  iconColorClass?: string;
  kind: 'gear' | 'pet_treat' | 'parent_reward';
  equippable?: boolean;
  happinessBoost?: number;
}

export interface RewardVoucher {
  id: string;
  childId: string;
  childName: string;
  itemId: string;
  itemName: string;
  icon: string;
  cost: number;
  redeemedAt: string;
  status: 'pending' | 'fulfilled';
}

export interface WalletPack {
  id: string;
  coins: number;
  priceInr: number;
  label: string;
  highlight?: 'popular' | 'best';
}

export interface WalletTransaction {
  id: string;
  type: 'topup' | 'reward_payout' | 'mystery_bonus' | 'voucher_redeem';
  title: string;
  subtitle: string;
  amount: number; // positive adds to parent wallet, negative subtracts
  timestamp: string;
}

export interface AppState {
  mode: AppMode;
  childTab: ChildTab;
  parentTab: ParentTab;
  activeChildId: string;
  parentWallet: number;
  children: ChildProfile[];
  quests: HabitQuest[];
  vouchers: RewardVoucher[];
  transactions: WalletTransaction[];
}
