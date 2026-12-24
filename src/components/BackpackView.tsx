import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, Play, X, Heart, Check } from 'lucide-react';
import {
  BACKPACK_CATEGORIES,
  BackpackCategoryId,
  BackpackItem,
} from '../data/backpackData';
import {
  BackpackCategoryCircleIcon,
  BackpackChatBubbleBox,
  BackpackItemVisual,
  EmptyRingBoxIllustration,
  EntranceShowRibbon,
  EventTitleCrest,
  SculptedBackpackFrame,
} from './BackpackArtwork';
import { ProfileSettingsData } from './MeInnerPages';
import { AnimatedVipAvatarFrame } from './VipCenterView';
import { AnimatedSvipAvatarFrame } from './SvipClubView';
import { playCoinSound } from '../utils/soundFx';

interface BackpackViewProps {
  initialMode: 'backpack' | 'shop';
  items: BackpackItem[];
  coins: number;
  profile: ProfileSettingsData;
  onUpdateProfile: (next: ProfileSettingsData) => void;
  onPurchaseItem: (item: BackpackItem) => boolean;
  onShowToast: (msg: string) => void;
  onOpenWallet: () => void;
  onEnterRoom?: () => void;
  onBack: () => void;
}

export function BackpackView({
  initialMode,
  items,
  coins,
  profile,
  onUpdateProfile,
  onPurchaseItem,
  onShowToast,
  onOpenWallet,
  onEnterRoom,
  onBack,
}: BackpackViewProps) {
  const [mode, setMode] = useState<'backpack' | 'shop'>(initialMode);
  const [selectedCategory, setSelectedCategory] = useState<BackpackCategoryId>(
    initialMode === 'shop' ? 'frame' : 'car'
  );
  const [previewItem, setPreviewItem] = useState<BackpackItem | null>(null);
  const [entranceShowItem, setEntranceShowItem] = useState<BackpackItem | null>(null);
  const [selectedShopItemId, setSelectedShopItemId] = useState<string>(
    initialMode === 'shop' ? 'frm-video-21m' : 'car-fire-moto'
  );

  useEffect(() => {
    setMode(initialMode);
    if (initialMode === 'shop') {
      setSelectedCategory('frame');
    }
  }, [initialMode]);

  useEffect(() => {
    if (!previewItem) return;
    const t = window.setTimeout(() => setPreviewItem(null), 4500);
    return () => window.clearTimeout(t);
  }, [previewItem]);

  const userAvatarSrc =
    profile.avatarType === 'custom' && profile.customAvatarUrl
      ? profile.customAvatarUrl
      : profile.avatarType === 'real_cat'
      ? '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg'
      : '/src/assets/images/vip_user_avatar_1796472708211.jpg';

  const isEquipped = (item: BackpackItem): boolean => {
    if (item.category === 'car') return profile.equippedCarId === item.id;
    if (item.category === 'frame') return profile.equippedBackpackFrameId === item.id;
    if (item.category === 'ring') return profile.equippedRingId === item.id;
    if (item.category === 'background') return profile.equippedCardBgId === item.id;
    if (item.category === 'entrance') return profile.equippedEntranceId === item.id;
    if (item.category === 'title') return profile.equippedEventTitleId === item.id;
    if (item.category === 'bubble') return profile.equippedBubbleId === item.id;
    return false;
  };

  const handleEquipToggle = (item: BackpackItem) => {
    if (item.expired) return;
    const currentlyEquipped = isEquipped(item);
    const nextVal = currentlyEquipped ? undefined : item.id;

    const patch: Partial<ProfileSettingsData> = {};
    if (item.category === 'car') {
      // Strictly one active entrance/car at a time; removing leaves NONE active.
      patch.equippedCarId = nextVal;
      if (nextVal) patch.equippedEntranceId = undefined;
    } else if (item.category === 'entrance') {
      patch.equippedEntranceId = nextVal;
      if (nextVal) patch.equippedCarId = undefined;
    } else if (item.category === 'frame') {
      patch.equippedBackpackFrameId = nextVal;
    } else if (item.category === 'ring') {
      patch.equippedRingId = nextVal;
    } else if (item.category === 'background') {
      patch.equippedCardBgId = nextVal;
    } else if (item.category === 'title') {
      patch.equippedEventTitleId = nextVal;
    } else if (item.category === 'bubble') {
      patch.equippedBubbleId = nextVal;
    }

    onUpdateProfile({ ...profile, ...patch });
    playCoinSound(false);
    if (!currentlyEquipped && (item.category === 'entrance' || item.category === 'car') && item.videoUrl) {
      setEntranceShowItem(item);
    }
    onShowToast(
      currentlyEquipped
        ? `تمت إزالة ${item.name} — حتى حاجة مفعلة دابا`
        : `✓ ${item.name} مفعّل دابا بوحدو!`
    );
  };

  const visibleItems = useMemo(() => {
    if (mode === 'backpack') {
      return items.filter((it) => it.category === selectedCategory && it.owned);
    }
    if (selectedCategory === 'frame') {
      return items
        .filter((it) => it.category === 'frame' && Boolean(it.videoUrl) && !it.expired && it.priceCoins > 0)
        .sort((a, b) => a.priceCoins - b.priceCoins);
    }
    return items.filter((it) => it.category === selectedCategory && !it.expired && it.priceCoins > 0);
  }, [items, mode, selectedCategory]);

  // Keep a valid selected shop item when switching categories in Shop
  useEffect(() => {
    if (mode !== 'shop') return;
    if (!visibleItems.some((it) => it.id === selectedShopItemId) && visibleItems[0]) {
      setSelectedShopItemId(visibleItems[0].id);
    }
  }, [mode, visibleItems, selectedShopItemId]);

  const selectedShopItem =
    visibleItems.find((it) => it.id === selectedShopItemId) ?? visibleItems[0] ?? null;

  const activeVipLevel = profile.activeVipTier ?? 0;

  return (
    <div className="min-h-screen w-full bg-[#09351F] text-white flex flex-col select-none">
      {/* ==================== TOP CURVED EMERALD & GOLD HEADER ==================== */}
      <header className="relative shrink-0 bg-gradient-to-b from-[#07301C] to-[#0D4A2B] pt-2 pb-3 px-3 overflow-hidden border-b border-[#D4AF37]/40 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
        {/* Subtle Damask / Emerald Shimmer Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #34D399 1px, transparent 1px), radial-gradient(circle at 75% 65%, #FDE047 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        {/* Curved Gold Bottom Trim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 -bottom-2 h-6 rounded-b-[100%] border-b-2 border-[#E6C465] bg-gradient-to-b from-[#17683E]/85 to-[#0D4A2B]/90"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Profile"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10 active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          <h1 className="text-base sm:text-lg font-extrabold tracking-wide text-white drop-shadow">
            {mode === 'backpack' ? 'My backpack' : 'Shop'}
          </h1>

          {/* Gold Drawstring Bag Toggle (My backpack <-> Shop) */}
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'backpack' ? 'shop' : 'backpack'))}
            aria-label={mode === 'backpack' ? 'Open Shop' : 'Open My backpack'}
            title={mode === 'backpack' ? 'Open Shop' : 'Open My backpack'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10 active:scale-95 transition-transform cursor-pointer"
          >
            <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-[0_2px_6px_rgba(255,215,0,0.6)]">
              <defs>
                <linearGradient id="gold-bag-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF7CC" />
                  <stop offset="50%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#B45309" />
                </linearGradient>
              </defs>
              <path
                d="M12 10 C12 7, 24 7, 24 10 L21 14 H15 Z"
                fill="url(#gold-bag-grad)"
                stroke="#92400E"
                strokeWidth="1.2"
              />
              <path
                d="M14 14 H22 C27 17, 29 24, 27 29 C25 32, 11 32, 9 29 C7 24, 9 17, 14 14 Z"
                fill="url(#gold-bag-grad)"
                stroke="#78350F"
                strokeWidth="1.3"
              />
              <path
                d="M13 14.5 H23"
                stroke="#EF4444"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="18" cy="22.5" r="3" fill="#FFFBEB" opacity="0.9" />
            </svg>
          </button>
        </div>
      </header>

      {/* ==================== TOP LIVE FLOATING ANIMATION PREVIEW BANNER (▶ PLAY) ==================== */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            key={previewItem.id}
            initial={{ opacity: 0, y: -24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mx-3 mt-2.5 relative z-30 rounded-2xl p-[2px] shadow-[0_10px_30px_rgba(0,0,0,0.65)]"
            style={{
              background: `linear-gradient(90deg, ${previewItem.accentFrom}, #FFF3B0, ${previewItem.accentTo})`,
            }}
          >
            <div className="relative rounded-[14px] bg-gradient-to-r from-[#280D47] via-[#4C1D95] to-[#1E3A8A] px-3 py-2.5 overflow-hidden">
              {/* Floating Sparkle Particles */}
              <motion.div
                animate={{ x: ['-15%', '115%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-18deg]"
              />

              <div className="relative z-10 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {previewItem.category === 'frame' ? (
                    previewItem.id === 'svip-pack-frame' ? (
                      <AnimatedSvipAvatarFrame
                        tierLevel={Math.min(9, profile.activeSvipTier || 1)}
                        size={68}
                      >
                        <img
                          src={userAvatarSrc}
                          alt={profile.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </AnimatedSvipAvatarFrame>
                    ) : previewItem.id === 'vip-pack-frame' ? (
                      <AnimatedVipAvatarFrame tierLevel={activeVipLevel || 1} size={68}>
                        <img
                          src={userAvatarSrc}
                          alt={profile.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </AnimatedVipAvatarFrame>
                    ) : (
                      <SculptedBackpackFrame
                        variant={previewItem.visualVariant}
                        image={previewItem.image}
                        videoUrl={previewItem.videoUrl}
                        videoLoopEnd={previewItem.videoLoopEnd}
                        chromaMode={previewItem.chromaMode}
                        frameLabel={previewItem.frameLabel}
                        frameLabelBottomPct={previewItem.frameLabelBottomPct}
                        size={68}
                      >
                        <img
                          src={userAvatarSrc}
                          alt={profile.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </SculptedBackpackFrame>
                    )
                  ) : (
                    <div className="w-11 h-11 rounded-full border-2 border-[#FDE047] overflow-hidden shrink-0 shadow">
                      <img
                        src={userAvatarSrc}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-white truncate">
                        {profile.name}
                      </span>
                      {activeVipLevel > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#00C2A8]/25 border border-[#00C2A8]/70 text-[9px] font-black text-[#A7F3D0]">
                          VIP{activeVipLevel}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-[#FDE047] truncate">
                      ✨ {previewItem.name} · Live Effect
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {previewItem.category === 'car' && previewItem.videoUrl ? (
                    <video
                      src={previewItem.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-16 h-12 rounded-xl object-cover border border-[#FDE047]/70 shadow-lg"
                    />
                  ) : (
                    previewItem.category === 'car' &&
                    previewItem.image && (
                      <motion.img
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        src={previewItem.image}
                        alt={previewItem.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-12 rounded-xl object-cover border border-[#FDE047]/70 shadow-lg"
                      />
                    )
                  )}
                  {previewItem.category === 'title' && (
                    <EventTitleCrest item={previewItem} compact />
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close preview"
                    className="w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 flex items-center justify-center text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {previewItem.category === 'entrance' && (
                <div className="mt-2">
                  {previewItem.videoUrl ? (
                    <div className="rounded-xl overflow-hidden bg-black h-44 flex items-center justify-center border border-[#FFD700]/40">
                      <video
                        src={previewItem.videoUrl}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <EntranceShowRibbon
                      item={previewItem}
                      avatarUrl={userAvatarSrc}
                      userName={profile.name}
                    />
                  )}
                </div>
              )}

              {previewItem.category === 'bubble' && (
                <div className="mt-2">
                  <BackpackChatBubbleBox item={previewItem}>
                    <p className="text-xs font-bold">
                      Hello everyone in SMIXE Palace! 👑✨
                    </p>
                  </BackpackChatBubbleBox>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== MAIN SPLIT BODY (LEFT 7 CATEGORIES + RIGHT 2-COL GRID) ==================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT VERTICAL SIDEBAR */}
        <aside className="w-[88px] sm:w-[104px] shrink-0 bg-[#082E1B] border-r border-white/10 overflow-y-auto no-scrollbar pb-24">
          <div className="flex flex-col">
            {BACKPACK_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full px-1.5 py-3 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer relative ${
                    active
                      ? 'bg-gradient-to-b from-[#2EA043] to-[#238636] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                      : 'text-white/80 hover:bg-white/[0.04]'
                  }`}
                >
                  <BackpackCategoryCircleIcon category={cat.id} size={48} />
                  <span className="text-[11px] font-semibold leading-tight px-0.5 break-words">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT CONTENT AREA */}
        <section className="flex-1 min-w-0 overflow-y-auto px-2.5 sm:px-3.5 pt-3 pb-28">
          {/* LIVE PROFILE ACTIVE STATUS CARD IN MY BACKPACK */}
          {mode === 'backpack' && (() => {
            const equippedFrameObj = profile.equippedBackpackFrameId
              ? items.find((it) => it.id === profile.equippedBackpackFrameId)
              : undefined;
            const equippedEntryObj = profile.equippedEntranceId
              ? items.find((it) => it.id === profile.equippedEntranceId)
              : profile.equippedCarId
              ? items.find((it) => it.id === profile.equippedCarId)
              : undefined;
            return (
              <div className="mb-3 rounded-2xl bg-[#0D3822]/90 border border-[#FFD700]/35 px-3 py-2.5 flex items-center gap-3 shadow">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <img
                    src={userAvatarSrc}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className={`w-10 h-10 rounded-full object-cover z-0 ${
                      equippedFrameObj ? '' : 'border-2 border-white/25'
                    }`}
                  />
                  {equippedFrameObj?.image && equippedFrameObj.chromaMode === 'flood_black' && (
                    <img
                      src={equippedFrameObj.image}
                      alt={equippedFrameObj.name}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none mix-blend-screen z-[5]"
                    />
                  )}
                  {equippedFrameObj?.videoUrl && (
                    <video
                      src={equippedFrameObj.videoUrl}
                      poster={equippedFrameObj.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none mix-blend-screen z-10"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 text-[11px] leading-tight space-y-0.5">
                  <p className="font-extrabold text-white truncate">{profile.name}</p>
                  <p className="text-white/75 truncate">
                    الإطار:{' '}
                    <span className={equippedFrameObj ? 'text-[#FFE999] font-bold' : 'text-white/50'}>
                      {equippedFrameObj ? equippedFrameObj.name : 'بلا إطار'}
                    </span>
                  </p>
                  <p className="text-white/75 truncate">
                    الدخولية:{' '}
                    <span className={equippedEntryObj ? 'text-[#6EE7B7] font-bold' : 'text-white/50'}>
                      {equippedEntryObj ? equippedEntryObj.name : 'بلا دخولية'}
                    </span>
                  </p>
                </div>
              </div>
            );
          })()}

          {/* EXACT RING EMPTY STATE IN MY BACKPACK */}
          {mode === 'backpack' &&
          selectedCategory === 'ring' &&
          visibleItems.length === 0 ? (
            <div className="h-full min-h-[380px] flex flex-col">
              {/* Top Pink Heart CP Banner */}
              <div className="flex items-start gap-2.5 px-1.5 py-2 text-xs text-white/80 leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-pink-500/20 border border-pink-400/50 flex items-center justify-center shrink-0 mt-0.5">
                  <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                </span>
                <p>After becoming CP, you can also give a pair of new rings...</p>
              </div>

              {/* Centered Open White Gift Box + No rings yet */}
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-3">
                <EmptyRingBoxIllustration size={118} />
                <p className="text-sm font-medium text-white/55">No rings yet</p>
                <button
                  type="button"
                  onClick={() => setMode('shop')}
                  className="mt-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFE680] to-[#E5B82E] text-[#1A2E1A] text-xs font-extrabold shadow cursor-pointer hover:brightness-105 active:scale-95 transition-transform"
                >
                  Explore CP Rings in Shop
                </button>
              </div>
            </div>
          ) : mode === 'backpack' &&
            selectedCategory === 'car' &&
            visibleItems.length === 0 ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center py-8 space-y-3">
              <p className="text-sm font-medium text-white/65">No vehicles yet</p>
              <button
                type="button"
                onClick={() => {
                  setMode('shop');
                  setSelectedCategory('car');
                }}
                className="mt-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFE680] to-[#E5B82E] text-[#1A2E1A] text-xs font-extrabold shadow cursor-pointer hover:brightness-105 active:scale-95 transition-transform"
              >
                Explore Cars in Shop
              </button>
            </div>
          ) : mode === 'backpack' &&
            selectedCategory === 'frame' &&
            visibleItems.length === 0 ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center py-8 space-y-3">
              <p className="text-sm font-medium text-white/65">No profile frames yet</p>
              <button
                type="button"
                onClick={() => setMode('shop')}
                className="mt-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFE680] to-[#E5B82E] text-[#1A2E1A] text-xs font-extrabold shadow cursor-pointer hover:brightness-105 active:scale-95 transition-transform"
              >
                Explore Frames in Shop
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* FEATURED BLACK SHOWCASE FOR THE 4 ANIMATED VIDEO FRAMES IN SHOP MODE */}
              {mode === 'shop' && selectedCategory === 'frame' ? (
                <div className="rounded-2xl bg-black border border-[#FFD700]/45 p-3 sm:p-4 shadow-[0_8px_28px_rgba(0,0,0,0.75)]">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 justify-items-center">
                    {visibleItems.map((item) => {
                      const equipped = isEquipped(item);
                      const shopSelected = selectedShopItem?.id === item.id;
                      const priceMillions = Math.round(item.priceCoins / 1_000_000);
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedShopItemId(item.id)}
                          className={`w-full rounded-xl p-2 text-center cursor-pointer transition-all flex flex-col items-center ${
                            shopSelected
                              ? 'ring-2 ring-[#FFD700] bg-white/[0.04]'
                              : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
                            <video
                              src={item.videoUrl}
                              autoPlay
                              loop
                              muted
                              playsInline
                              onTimeUpdate={
                                item.videoLoopEnd
                                  ? (e) => {
                                      if (e.currentTarget.currentTime >= item.videoLoopEnd!) {
                                        e.currentTarget.currentTime = 0;
                                      }
                                    }
                                  : undefined
                              }
                              className="w-full h-full object-contain pointer-events-none"
                            />
                          </div>

                          <div className="text-white text-xs sm:text-sm font-bold mt-1.5">
                            {priceMillions}M / 7 days
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShopItemId(item.id);
                              if (item.owned) {
                                handleEquipToggle(item);
                                setPreviewItem(item);
                              } else {
                                const ok = onPurchaseItem(item);
                                if (ok) {
                                  setPreviewItem(item);
                                }
                              }
                            }}
                            className={`mt-2 px-4 py-1.5 rounded-[20px] text-xs font-bold cursor-pointer transition-transform active:scale-95 ${
                              equipped
                                ? 'bg-[#22C55E] text-white'
                                : 'bg-[#FFD700] text-black hover:brightness-105'
                            }`}
                          >
                            {equipped ? 'Active ✓' : item.owned ? 'Use' : 'Buy Now'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : mode === 'shop' && selectedCategory === 'car' ? (
                <div className="space-y-3">
                  {/* FEATURED ANIMATED VIDEO VEHICLES SHOP (FIRE MOTO / BLUE CAR / NEON CAR) */}
                  <div className="rounded-2xl bg-[#111111] border border-[#FFD700]/45 p-3 shadow-[0_8px_28px_rgba(0,0,0,0.75)]">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {visibleItems
                        .filter((it) => Boolean(it.videoUrl))
                        .map((item) => {
                          const equipped = isEquipped(item);
                          const shopSelected = selectedShopItem?.id === item.id;
                          return (
                            <div
                              key={item.id}
                              onClick={() => setSelectedShopItemId(item.id)}
                              className={`rounded-[15px] bg-[#222222] p-2.5 text-center text-white cursor-pointer transition-all flex flex-col justify-between ${
                                shopSelected
                                  ? 'ring-2 ring-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.35)]'
                                  : 'border border-white/10 hover:border-[#FFD700]/40'
                              }`}
                            >
                              <div>
                                <div className="relative rounded-xl overflow-hidden bg-black h-36 sm:h-40">
                                  <video
                                    src={item.videoUrl}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    className="w-full h-full object-cover pointer-events-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPreviewItem(item);
                                    }}
                                    aria-label={`Preview ${item.name}`}
                                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 border border-white/25 flex items-center justify-center cursor-pointer"
                                  >
                                    <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                                  </button>
                                </div>
                                <h3 className="text-sm font-black tracking-wide text-white mt-2.5">
                                  {item.name}
                                </h3>
                                <span className="block text-[#FFD700] font-black text-lg sm:text-xl font-mono tabular-nums my-1.5">
                                  {item.priceCoins.toLocaleString()}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedShopItemId(item.id);
                                  if (item.owned) {
                                    handleEquipToggle(item);
                                    setPreviewItem(item);
                                  } else {
                                    const ok = onPurchaseItem(item);
                                    if (ok) {
                                      setPreviewItem(item);
                                    }
                                  }
                                }}
                                className={`w-full py-2 px-5 rounded-[20px] font-black text-xs sm:text-sm cursor-pointer transition-transform active:scale-95 ${
                                  equipped
                                    ? 'bg-[#22C55E] text-white'
                                    : 'bg-[#FFD700] text-black hover:brightness-105'
                                }`}
                              >
                                {equipped ? 'Active ✓' : item.owned ? 'Use' : 'شراء · Buy'}
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {visibleItems.map((item) => {
                    const equipped = isEquipped(item);
                    const shopSelected = mode === 'shop' && selectedShopItem?.id === item.id;
                    const highlight = mode === 'backpack' ? equipped : shopSelected;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (mode === 'shop') {
                        setSelectedShopItemId(item.id);
                      }
                    }}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                      mode === 'shop' ? 'cursor-pointer' : ''
                    } ${
                      highlight
                        ? 'bg-gradient-to-b from-[#2A7E3E] to-[#1D572B] border-[#FFD700] shadow-[0_0_16px_rgba(255,215,0,0.35)]'
                        : 'bg-[#1D4B34] border-[#4D9E6E]/45 hover:border-[#6EC28E]/70'
                    }`}
                  >
                    {/* Card Top Strip: Left Duration / Right ▶ Play Button */}
                    <div className="px-2.5 pt-2 flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-semibold truncate ${
                          item.expired ? 'text-white/65' : 'text-white/95'
                        }`}
                      >
                        {item.durationLabel}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewItem(item);
                        }}
                        aria-label={`Preview ${item.name}`}
                        className="w-6 h-6 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      >
                        <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                      </button>
                    </div>

                    {/* Card Middle Visual + Title */}
                    <div className="px-2 pt-2 pb-1.5 space-y-1.5">
                      <BackpackItemVisual item={item} avatarUrl={userAvatarSrc} />
                      <p className="text-[11px] font-bold text-white/95 text-center truncate px-0.5">
                        {item.name}
                      </p>
                    </div>

                    {/* Card Bottom Action */}
                    {mode === 'backpack' ? (
                      item.expired ? (
                        <div className="bg-[#153A28] border-t border-white/10 py-2 px-2 text-center">
                          <span className="text-[11px] font-medium text-white/75">
                            cannot be renewed
                          </span>
                        </div>
                      ) : (
                        <div className="bg-[#163D2A]/90 border-t border-white/10 p-2 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => handleEquipToggle(item)}
                            className={`w-full min-h-[32px] rounded-full text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${
                              equipped
                                ? 'bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white border border-[#FFF3B0]/70 shadow'
                                : 'bg-gradient-to-b from-[#FFE885] via-[#FACC15] to-[#D99B16] text-[#1A2E1A] shadow-[0_2px_10px_rgba(250,204,21,0.35)]'
                            }`}
                          >
                            {equipped && <Check className="w-3.5 h-3.5" />}
                            <span>{equipped ? 'Using' : 'Use'}</span>
                          </button>
                        </div>
                      )
                    ) : (
                      <div className="bg-[#163D2A]/90 border-t border-white/10 py-2 px-2 flex items-center justify-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-gradient-to-b from-[#FFF3B0] to-[#D97706] text-[#78350F] text-[9px] font-black flex items-center justify-center shrink-0">
                          ★
                        </span>
                        <span className="text-xs font-mono tabular-nums font-extrabold text-white">
                          {item.priceCoins}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ==================== BOTTOM PURCHASE BAR IN SHOP MODE (EXACT SCREENSHOT MATCH) ==================== */}
      {mode === 'shop' && (
        <div className="sticky bottom-0 z-30 bg-gradient-to-r from-[#0A4A29] via-[#13693B] to-[#0A4A29] border-t border-[#4D9E6E]/60 px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]">
          <button
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-1.5 min-h-[40px] cursor-pointer"
          >
            <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#FFF3B0] to-[#D97706] text-[#78350F] text-xs font-black flex items-center justify-center shadow">
              ★
            </span>
            <span className="font-mono tabular-nums text-sm font-extrabold text-white">
              {coins.toLocaleString()}
            </span>
            <span className="text-white/75 text-sm font-bold">›</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!selectedShopItem) return;
                onShowToast(`Sent ${selectedShopItem.name} gift preview to CP! 💝`);
              }}
              className="min-h-[38px] px-5 rounded-full border border-[#FACC15]/80 bg-[#0F4D2D] text-[#FFE885] text-xs font-extrabold cursor-pointer hover:bg-[#14633A]"
            >
              Send
            </button>

            <button
              type="button"
              onClick={() => {
                if (!selectedShopItem) return;
                const ok = onPurchaseItem(selectedShopItem);
                if (ok) {
                  setPreviewItem(selectedShopItem);
                }
              }}
              className="min-h-[38px] px-5 rounded-full bg-gradient-to-b from-[#FFF099] to-[#E5B82E] text-[#1A2E1A] text-xs font-extrabold shadow-[0_4px_14px_rgba(250,204,21,0.45)] cursor-pointer hover:brightness-105 active:scale-95 transition-transform"
            >
              Purchase
            </button>
          </div>
        </div>
      )}

      {/* ==================== FULLSCREEN ENTRANCE SHOW PREVIEW (e.g. دخولية الأسد - Official) ==================== */}
      <AnimatePresence>
        {entranceShowItem && entranceShowItem.videoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/95 flex flex-col items-center justify-center p-4 gap-4"
            onClick={() => setEntranceShowItem(null)}
          >
            <div
              className="relative w-full max-w-[360px] flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                src={entranceShowItem.videoUrl}
                poster={entranceShowItem.image}
                autoPlay
                loop
                playsInline
                controls
                className="w-full max-h-[70vh] rounded-2xl object-contain bg-black border border-[#FFD700]/45 shadow-[0_0_40px_rgba(249,115,22,0.4)]"
              />
              <p className="text-sm font-black text-[#FFE999] text-center">
                {entranceShowItem.name}
              </p>
              <div className="flex items-center gap-2.5">
                {onEnterRoom && (
                  <button
                    type="button"
                    onClick={() => {
                      setEntranceShowItem(null);
                      onEnterRoom();
                    }}
                    className="min-h-[42px] px-7 rounded-xl bg-gradient-to-b from-[#FFF099] to-[#E5B82E] text-[#1A2E1A] font-black text-sm shadow cursor-pointer active:scale-95 transition-transform"
                  >
                    دخل
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEntranceShowItem(null)}
                  className="min-h-[42px] px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm cursor-pointer active:scale-95 transition-transform"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
