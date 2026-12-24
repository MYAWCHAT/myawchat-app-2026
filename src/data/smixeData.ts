export type SmixePage =
  | 'room'
  | 'discover'
  | 'wallet'
  | 'messages'
  | 'me'
  | 'grade';

export interface ArcadeGame {
  id: string;
  name: string;
  shortName?: string;
  gradient: string;
  arenaBg: string;
  accentColor: string;
  tagline: string;
  iconKey:
    | 'clover'
    | 'slot'
    | 'seven'
    | 'cards'
    | 'coins'
    | 'rocket'
    | 'lion'
    | 'gift'
    | 'burger'
    | 'galaxy'
    | 'fruit'
    | 'cricket'
    | 'gem'
    | 'bolt'
    | 'crown'
    | 'mahjong';
  isNew?: boolean;
  mode: 'slots' | 'crash' | 'cluster7x7' | 'grid3x3' | 'mahjong' | 'superlion';
  jackpotSeed: number;
  symbols: string[];
}

export interface WalletPack {
  id: string;
  title: string;
  coins: number;
  priceLabel: string;
  priceAmount: number;
  expBonus: number;
}

export interface GooglePayProPack {
  id: string;
  priceAmount: number;
  priceText: string;
  baseCoins: number;
  bonusCoins: number;
  totalCoins: number;
  bonusPct: string;
  artVariant: 'coin1' | 'coin2' | 'coin4' | 'pile' | 'chest1' | 'chest2';
}

export interface SmixeTablePack {
  id: string;
  priceLabel: string;
  priceAmount: number;
  coinsDisplay: string;
  coins: number;
  svipReward?: number;
  bonusLabel?: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  preview: string;
  time: string;
  unread: boolean;
  targetPage?: SmixePage;
}

export interface RoomSeat {
  seatNumber: number;
  occupant: string | null;
  occupantId?: string | null;
  occupantAvatar?: string | null;
  agoraUid?: number | null;
  isHost?: boolean;
  isThrone?: boolean;
  isLocked?: boolean;
  isMuted?: boolean;
  avatarEmoji?: string;
}

export type RoomCountryFilter = 'ALL' | 'Morocco' | 'Saudi' | 'Egypt';

export interface RoomListing {
  id: string;
  name: string;
  host: string;
  flag: string;
  country: 'Morocco' | 'Saudi' | 'Egypt';
  members: number;
  fireCount: string;
  isLive: boolean;
  isPinned?: boolean;
  category: 'Mine' | 'Room' | 'Fun';
  tag: string;
  coverImage: string;
  isPrivate?: boolean;
  privatePassword?: string;
  announcement?: string;
}

export interface RoomGift {
  id: string;
  name: string;
  price: number;
  icon: string;
  flag?: string;
  accent: string;
  category: 'country' | 'luxury' | 'medal' | 'rebate' | 'cp';
  tab: 'gift' | 'Medal' | 'Events' | 'rebate' | 'Pro' | 'CP';
  image?: string;
  linkedMedalId?: string;
  isRebate?: boolean;
  rebateTier?: 'normal' | 'pro';
  locked?: boolean;
  videoUrl?: string;
  isNew?: boolean;
}

export interface RoomTaskItem {
  id: string;
  title: string;
  desc: string;
  rewardCoins: number;
}

export interface PartyToolItem {
  id: string;
  name: string;
  icon: string;
  category: 'control' | 'party' | 'game';
  description: string;
}

export interface RoomChatEntry {
  id: string;
  sender: string;
  text?: string;
  imageUrl?: string;
  svipEmoji?: 'lion_crown' | 'crown' | 'diamond' | 'fire' | 'trophy';
  catSticker?: 'default' | 'happy' | 'love' | 'gift' | 'crown' | 'wink' | 'cheer';
  isSystem?: boolean;
  isEntry?: boolean;
  isGiftLine?: boolean;
  time: string;
}

export const INITIAL_COINS = 1_232_407;
export const INITIAL_SMIXE_ID = '10000';

export const TOP_JACKPOTS = [
  {
    id: 'slot-master',
    name: 'Slot Master',
    variant: 'purple' as const,
    basePool: 12_524_409,
    winners: ['Layla', 'Adam', 'Karim'],
  },
  {
    id: 'greedy-master',
    name: 'Greedy Master',
    variant: 'blue' as const,
    basePool: 35_035_477,
    winners: ['Sara', 'Zayd', 'Nour'],
  },
];

// Exact unique games featuring Super Lion
export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: 'super-lion',
    name: 'Super Lion',
    shortName: 'SuperLion',
    gradient: 'from-[#F59E0B] to-[#92400E]',
    arenaBg: 'from-[#451A03] via-[#2A1003] to-[#1A0802]',
    accentColor: '#FDE047',
    tagline: '8 Desert Food Houses · Up to ×45 Jackpot',
    iconKey: 'lion',
    isNew: true,
    mode: 'superlion',
    jackpotSeed: 1_294_897_203,
    symbols: ['🦁', '🍗', '🐟', '🥦', '🍓', '🌽'],
  },
  {
    id: 'real-slot-777',
    name: 'Super 777 Slot',
    shortName: '777 Slot',
    gradient: 'from-[#9333EA] via-[#D97706] to-[#B91C1C]',
    arenaBg: 'from-[#2E0A4F] via-[#4C1D04] to-[#1A0602]',
    accentColor: '#FFD700',
    tagline: '1M–20M Bets · Bonus Multiplier Reel · SUPER WIN ×50',
    iconKey: 'seven',
    isNew: true,
    mode: 'slots',
    jackpotSeed: 5_000_000_000,
    symbols: ['7️⃣', 'BAR', '🍒', '⭐', '🔔', '🍋', '💎'],
  },
];

// Exact 6 Google Pay Pro Coin Packages (0.99$ = 499,000,000 total rate)
export const GOOGLE_PAY_PRO_PACKS: GooglePayProPack[] = [
  {
    id: 'gp-099',
    priceAmount: 0.99,
    priceText: '0.99$',
    baseCoins: 480_000_000,
    bonusCoins: 19_000_000,
    totalCoins: 499_000_000,
    bonusPct: '+4.0%',
    artVariant: 'coin1',
  },
  {
    id: 'gp-499',
    priceAmount: 4.99,
    priceText: '4.99$',
    baseCoins: 2_380_000_000,
    bonusCoins: 143_000_000,
    totalCoins: 2_523_000_000,
    bonusPct: '+6.0%',
    artVariant: 'coin2',
  },
  {
    id: 'gp-999',
    priceAmount: 9.99,
    priceText: '9.99$',
    baseCoins: 4_750_000_000,
    bonusCoins: 380_000_000,
    totalCoins: 5_130_000_000,
    bonusPct: '+8.0%',
    artVariant: 'coin4',
  },
  {
    id: 'gp-1999',
    priceAmount: 19.99,
    priceText: '19.99$',
    baseCoins: 9_500_000_000,
    bonusCoins: 855_000_000,
    totalCoins: 10_355_000_000,
    bonusPct: '+9.0%',
    artVariant: 'pile',
  },
  {
    id: 'gp-4999',
    priceAmount: 49.99,
    priceText: '49.99$',
    baseCoins: 23_800_000_000,
    bonusCoins: 2_261_000_000,
    totalCoins: 26_061_000_000,
    bonusPct: '+9.5%',
    artVariant: 'chest1',
  },
  {
    id: 'gp-9999',
    priceAmount: 99.99,
    priceText: '99.99$',
    baseCoins: 47_500_000_000,
    bonusCoins: 4_750_000_000,
    totalCoins: 52_250_000_000,
    bonusPct: '+10.0%',
    artVariant: 'chest2',
  },
];

// Wallet Packs synced to exact 0.99$–99.99$ pricing
export const WALLET_PACKS: WalletPack[] = GOOGLE_PAY_PRO_PACKS.map((p, idx) => ({
  id: p.id,
  title: ['Starter Gold', 'Royal Bag', 'Elite Chest', 'Palace Vault', 'Sovereign Chest', 'Imperial Double Chest'][idx],
  coins: p.totalCoins,
  priceLabel: p.priceText,
  priceAmount: p.priceAmount,
  expBonus: p.totalCoins,
}));

// SMIXE Official Recharge Table synced to exact 0.99$–99.99$ pricing
export const SMIXE_TABLE_PACKS: SmixeTablePack[] = [
  { id: 'sm-099', priceLabel: '0.99$', priceAmount: 0.99, coinsDisplay: '499,000,000', coins: 499_000_000, bonusLabel: '+4.0%' },
  { id: 'sm-499', priceLabel: '4.99$', priceAmount: 4.99, coinsDisplay: '2,523,000,000', coins: 2_523_000_000, bonusLabel: '+6.0%' },
  { id: 'sm-999', priceLabel: '9.99$', priceAmount: 9.99, coinsDisplay: '5,130,000,000', coins: 5_130_000_000, svipReward: 1, bonusLabel: '+8.0% · SVIP1' },
  { id: 'sm-1999', priceLabel: '19.99$', priceAmount: 19.99, coinsDisplay: '10,355,000,000', coins: 10_355_000_000, svipReward: 2, bonusLabel: '+9.0% · SVIP2' },
  { id: 'sm-4999', priceLabel: '49.99$', priceAmount: 49.99, coinsDisplay: '26,061,000,000', coins: 26_061_000_000, svipReward: 3, bonusLabel: '+9.5% · SVIP3' },
  { id: 'sm-9999', priceLabel: '99.99$', priceAmount: 99.99, coinsDisplay: '52,250,000,000', coins: 52_250_000_000, svipReward: 4, bonusLabel: '+10.0% · SVIP4' },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'notice',
    sender: 'Notice',
    preview: '📢 إعلان هام بشأن منع الحصول على الكوينزات بطرق غير قانونية',
    time: '08:00',
    unread: true,
  },
  {
    id: 'reward_records',
    sender: 'Reward Records',
    preview: 'Congratulations on getting coins x1,792,800 (Coin Rain Task)',
    time: '17:00',
    unread: true,
  },
  {
    id: 'official_assistant',
    sender: 'Official Assistant',
    preview: 'تمت إزالة عضو الغرفة في... (ID:10125377)',
    time: '11-23',
    unread: true,
  },
  {
    id: 'new_followers',
    sender: 'new followers',
    preview: 'رغد followed you',
    time: '11-16',
    unread: false,
  },
  {
    id: 'family_notice',
    sender: 'family notice',
    preview: 'The family handler distributed #coin# from the vault',
    time: '11-09',
    unread: false,
  },
];

// Single Host Seat (0) + 8 Mics (1..8) — NO 2 big thrones; User enters as Spectator and chooses mic!
export const INITIAL_ROOM_SEATS: RoomSeat[] = [
  { seatNumber: 0, occupant: null, isHost: true, isLocked: false, isMuted: false },
  { seatNumber: 1, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 2, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 3, occupant: null, isLocked: true, isMuted: false },
  { seatNumber: 4, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 5, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 6, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 7, occupant: null, isLocked: false, isMuted: false },
  { seatNumber: 8, occupant: null, isLocked: false, isMuted: false },
];

// YoYo-style Room List:
// FIRST room ALWAYS: My Room - OFFICIEL Royal Palace - ID 10000 - Morocco flag 🇲🇦 - LIVE - pinned top
// SECOND room ALWAYS: Customer Service - خدمة العملاء 1063 - Morocco flag 🇲🇦 - NOT Saudi
export const ROOM_LISTINGS: RoomListing[] = [
  {
    id: '10000',
    name: 'My Room - OFFICIEL Royal Palace',
    host: 'OFFICIEL',
    flag: '🇲🇦',
    country: 'Morocco',
    members: 0,
    fireCount: '98.6K',
    isLive: true,
    isPinned: false,
    category: 'Mine',
    tag: 'Official',
    coverImage: '/src/assets/images/palace_room_bg_1796559229360.jpg',
  },
  {
    id: '1063',
    name: 'Customer Service - خدمة العملاء',
    host: 'SMIXE Support MA',
    flag: '🇲🇦',
    country: 'Morocco',
    members: 0,
    fireCount: '45.2K',
    isLive: true,
    isPinned: false,
    category: 'Room',
    tag: '24/7 Support',
    coverImage: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
  },
];

export const ROOM_GIFTS: RoomGift[] = [
  // Kept classic gifts
  { id: 'g-lord', name: 'The Lord', price: 10_800_000, icon: '👑', accent: '#D4AF37', category: 'luxury', tab: 'gift', image: '/src/assets/images/smixe_vip_crown_1796573943289.jpg' },
  { id: 'g-royal-watch', name: 'Royal Watch', price: 1_599_999_999, icon: '⌚', accent: '#A855F7', category: 'luxury', tab: 'gift' },

  // 6 NEW animated MP4 video gifts
  {
    id: 'g-egg-2027',
    name: 'Golden Egg 2027',
    price: 99_000_000,
    icon: '🥚',
    accent: '#FFD700',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0037_d39f6749.mp4',
    isNew: true,
  },
  {
    id: 'g-box-2027',
    name: 'Gift Box 2027',
    price: 59_000_000,
    icon: '🎁',
    accent: '#EF4444',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0042_eb517f4a.mp4',
    isNew: true,
  },
  {
    id: 'g-red-princess',
    name: 'Red Princess',
    price: 3_999_999_999,
    icon: '👸',
    accent: '#E11D48',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0039_16838213.mp4',
    isNew: true,
  },
  {
    id: 'g-crystal-castle',
    name: 'Crystal Castle',
    price: 6_999_999_999,
    icon: '🏰',
    accent: '#38BDF8',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0040_dcba9c13.mp4',
    isNew: true,
  },
  {
    id: 'g-pink-castle',
    name: 'Pink Castle',
    price: 2_250_000_000,
    icon: '🏯',
    accent: '#F472B6',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0041_3d0c2452.mp4',
    isNew: true,
  },
  {
    id: 'g-gift-1',
    name: 'Gift 1',
    price: 4_999_999_999,
    icon: '🧚',
    accent: '#C084FC',
    category: 'luxury',
    tab: 'gift',
    videoUrl: '/assets/aistudio/VID-20261220-WA0036_8ebfa1db.mp4',
    isNew: true,
  },

  // All 18 Medal Gifts inside Gift Box (Medal Tab — sending unlocks & upgrades each Gift Medal automatically!)
  { id: 'gm-flower-sea', name: 'Flower Sea', price: 9_999, icon: '🌸', accent: '#38bdf8', category: 'medal', tab: 'Medal', image: '/assets/medals/hero_flower_sea_1_color.png', linkedMedalId: 'gift-flower-sea' },
  { id: 'gm-perfume', name: 'Perfume', price: 5_000, icon: '💐', accent: '#c084fc', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_perfume.png', linkedMedalId: 'gift-perfume' },
  { id: 'gm-ice-fire', name: 'Ice vs. Fire', price: 12_000, icon: '🔥', accent: '#f97316', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_ice_fire.png', linkedMedalId: 'gift-ice-fire' },
  { id: 'gm-golden-hammer', name: 'Golden Hammer', price: 15_000, icon: '🔨', accent: '#facc15', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_golden_hammer.png', linkedMedalId: 'gift-golden-hammer' },
  { id: 'gm-iraq', name: 'Iraq Independence', price: 9_950, icon: '🇮🇶', flag: '🇮🇶', accent: '#10b981', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_iraq_ind.png', linkedMedalId: 'gift-iraq' },
  { id: 'gm-waltz', name: 'Waltz', price: 18_000, icon: '💃', accent: '#f472b6', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_waltz.png', linkedMedalId: 'gift-waltz' },
  { id: 'gm-rose-rings', name: 'Rose rings', price: 25_000, icon: '💍', accent: '#fb7185', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_rose_rings.png', linkedMedalId: 'gift-rose-rings' },
  { id: 'gm-bahrain', name: 'Bahrain 2025', price: 9_950, icon: '🇧🇭', flag: '🇧🇭', accent: '#ef4444', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_bahrain_2025.png', linkedMedalId: 'gift-bahrain' },
  { id: 'gm-love-penguin', name: 'Love Penguin', price: 10_000, icon: '🐧', accent: '#38bdf8', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_love_penguin.png', linkedMedalId: 'gift-love-penguin' },
  { id: 'gm-floats', name: 'Floats', price: 30_000, icon: '🏎️', accent: '#fb7185', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_floats.png', linkedMedalId: 'gift-floats' },
  { id: 'gm-bear-bouquet', name: 'Bear Bouquet', price: 14_000, icon: '🧸', accent: '#f472b6', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_bear_bouquet.png', linkedMedalId: 'gift-bear-bouquet' },
  { id: 'gm-fireworks', name: 'Fireworks', price: 22_000, icon: '🎆', accent: '#a855f7', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_fireworks.png', linkedMedalId: 'gift-fireworks' },
  { id: 'gm-piano-music', name: 'Piano music', price: 19_999, icon: '🎹', accent: '#8b5cf6', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_piano_music.png', linkedMedalId: 'gift-piano-music' },
  { id: 'gm-wealthy', name: 'Wealthy', price: 50_000, icon: '💎', accent: '#facc15', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_wealthy.png', linkedMedalId: 'gift-wealthy' },
  { id: 'gm-wealth-club', name: 'Wealth Club', price: 66_000, icon: '🥂', accent: '#f59e0b', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_wealth_club.png', linkedMedalId: 'gift-wealth-club' },
  { id: 'gm-oil-tycoon', name: 'Oil Tycoon', price: 88_000, icon: '🛢️', accent: '#eab308', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_oil_tycoon.png', linkedMedalId: 'gift-oil-tycoon' },
  { id: 'gm-wedding', name: 'Wedding', price: 99_999, icon: '💒', accent: '#f472b6', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_wedding.png', linkedMedalId: 'gift-wedding' },
  { id: 'gm-love-palace', name: 'Love Palace', price: 120_000, icon: '🏰', accent: '#ec4899', category: 'medal', tab: 'Medal', image: '/assets/medals/gift_love_palace.png', linkedMedalId: 'gift-love-palace' },

  { id: 'g-ksa', name: 'KSA', price: 9_950, icon: '🇸🇦', flag: '🇸🇦', accent: '#10b981', category: 'country', tab: 'Events' },
  { id: 'g-saudi-flag', name: 'Saudi Flag', price: 50_000, icon: '🏴', flag: '🇸🇦', accent: '#22c55e', category: 'country', tab: 'Events' },
  { id: 'g-turkey', name: 'Turkey', price: 9_950, icon: '🇹🇷', flag: '🇹🇷', accent: '#ef4444', category: 'country', tab: 'Events' },
  // CP Gifts — ONLY THESE 2 REAL VIDEO GIFTS (100% value enters CP)
  {
    id: 'cp_gift_1',
    name: 'CP Crown',
    price: 2_999_999_999,
    icon: '👑',
    accent: '#F472B6',
    category: 'cp',
    tab: 'CP',
    image: '/assets/cp/cp_crown_poster.jpg',
    videoUrl: '/assets/aistudio/Abiti_da_sposa___Bellezza__Come_vestirsi__Da_sofia_MP4__f6ae2dec.mp4',
    isNew: true,
  },
  {
    id: 'cp_gift_2',
    name: 'CP Ring',
    price: 2_599_999_999,
    icon: '💍',
    accent: '#FBBF24',
    category: 'cp',
    tab: 'CP',
    image: '/assets/cp/cp_ring_poster.jpg',
    videoUrl: '/assets/aistudio/Pink_and_champagne_quince_dress___Pink_quinceanera_dresses__Rose_gold_dresses_quinceanera__Fairytale_MP4__c174afc2.mp4',
    isNew: true,
  },
];

export const ROOM_TASKS: RoomTaskItem[] = [
  { id: 'rt-1', title: 'حضور الغرفة اليومي', desc: 'ادخل لقصر Adam_Royal واضغط استلام', rewardCoins: 500 },
  { id: 'rt-2', title: 'اركب المايك وتحدث 3 دقائق', desc: 'اختر أي مايك من المايكات الـ 8', rewardCoins: 1_200 },
  { id: 'rt-3', title: 'إرسال هدية في الغرفة', desc: 'يحصل صاحب الروم على 5% كوينز إضافية', rewardCoins: 2_500 },
  { id: 'rt-4', title: 'إطلاق صاروخ في الروم', desc: 'ارفع مستوى صاروخ الغرفة نحو Lv1', rewardCoins: 5_000 },
];

export const PARTY_TOOLS: PartyToolItem[] = [
  { id: 'gold-box', name: 'Gold Treasure Box', icon: '🧰', category: 'control', description: 'Drop or open a royal coin treasure box for everyone in the room.' },
  { id: 'mic-lock', name: 'Mic lock', icon: '🔒', category: 'control', description: 'Lock or unlock all guest microphones in the palace room.' },
  { id: 'room-pk', name: 'Room PK', icon: '⚔️', category: 'control', description: 'Start a 3-minute live PK battle against another VIP room.' },
  { id: 'video', name: 'Video', icon: '📹', category: 'control', description: 'Share live stage camera feed or palace theater backdrop.' },
  { id: 'lucky-number', name: 'Lucky Number', icon: '🔢', category: 'party', description: 'Draw a golden lucky number from 1 to 100 for room prizes.' },
  { id: 'dice', name: 'Dice', icon: '🎲', category: 'party', description: 'Roll the royal golden dice live in chat.' },
  { id: 'rashambo', name: 'rashambo', icon: '✊', category: 'party', description: 'Play Rock · Paper · Scissors in the voice room.' },
  { id: 'mic-order', name: 'Mic Order', icon: '📋', category: 'control', description: 'Manage the speaker queue and priority VIP invites.' },
  { id: 'music', name: 'Music', icon: '🎵', category: 'control', description: 'Play royal ambient Oud & Chill Lounge tracks.' },
  { id: 'clear', name: 'Clear', icon: '🧹', category: 'control', description: 'Clear current room chat messages cleanly.' },
  { id: 'effect', name: 'Effect', icon: '🐆', category: 'control', description: 'Replay the Leopard x50K royal entrance effect.' },
  { id: 'jackaroo-live', name: 'JackarooLive', icon: '🃏', category: 'game', description: 'Launch live Jackaroo table inside the voice room.' },
  { id: 'leaping-cluck', name: 'LeapingCluck', icon: '🐔', category: 'game', description: 'Jump & multiply coins in LeapingCluck mini-game.' },
  { id: 'snake-ladder', name: 'SnakeLadder', icon: '🪜', category: 'game', description: 'Roll & climb the golden palace SnakeLadder board.' },
  { id: 'golden-miner', name: 'GoldenMiner', icon: '⛏️', category: 'game', description: 'Mine gold nuggets and diamonds for instant bonus coins.' },
  { id: 'carrom-live', name: 'Carrom Live', icon: '🎯', category: 'game', description: 'Strike and pocket coins in live Carrom.' },
  { id: 'ludo-plus', name: 'LudoPlus', icon: '♟️', category: 'game', description: '4-player VIP LudoPlus room match.' },
  { id: 'uno-plus', name: 'UnoPlus', icon: '🟥', category: 'game', description: 'Fast card showdown in UnoPlus.' },
];

export const QUICK_CHAT_PHRASES = [
  'Hello',
  'Thank you',
  'Give me mic',
  'Please chat friendly',
];

export const INITIAL_ROOM_CHAT: RoomChatEntry[] = [];

export const BESTIE_RANKING: { rank: number; pair: string; score: string; badge: string }[] = [];

