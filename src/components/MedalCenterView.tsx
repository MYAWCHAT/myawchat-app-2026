import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Check, Sparkles, X, Crown } from 'lucide-react';
import {
  MEDAL_CATALOG,
  MedalCategory,
  MedalDefinitionItem,
  MedalProgressState,
  ComputedMedalStatus,
  computeSingleMedalStatus,
  formatMedalReqText,
} from '../data/medalData';
import { getMedalColorSpec } from './MedalColorEngine';

interface MedalCenterViewProps {
  medalState: MedalProgressState;
  wealthLevel: number;
  wealthExp: number;
  charmExp: number;
  onUpdateMedalState: (next: MedalProgressState) => void;
  onOpenRoomGift: (giftId?: string) => void;
  onLaunchGame: (gameId: string) => void;
  onOpenGrade: () => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

export function MedalVisual({
  def,
  unlocked,
  level,
  sizeClass = 'w-28 h-28',
  showLevelBadge: _showLevelBadge = false,
  isShowcase = false,
}: {
  def: MedalDefinitionItem;
  unlocked: boolean;
  level: number;
  sizeClass?: string;
  showLevelBadge?: boolean;
  isShowcase?: boolean;
}) {
  const tierImg = level > 0 && def.tierImages?.[level] ? def.tierImages[level] : undefined;
  const imgSrc = isShowcase
    ? def.showcaseImage ?? tierImg ?? (unlocked ? def.colorImage : def.silverImage)
    : unlocked
    ? tierImg ?? def.colorImage
    : def.silverImage;

  const needsColorize =
    unlocked &&
    !tierImg &&
    Boolean(def.isSilverBase);

  const colorSpec = needsColorize ? getMedalColorSpec(def) : null;

  return (
    <div className={`relative flex items-center justify-center select-none ${sizeClass}`}>
      {/* Radiant jewel aura when earned */}
      {unlocked && (
        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-full blur-md opacity-75 pointer-events-none"
          style={{ background: def.unlockTint }}
        />
      )}

      {/* Isolated layer so mix-blend-mode colors only the medal PNG and never bleeds into the page */}
      <div className="relative z-10 w-full h-full isolate">
        <img
          src={imgSrc}
          alt={def.titleEn}
          referrerPolicy="no-referrer"
          style={{
            filter: unlocked
              ? colorSpec
                ? `url(#${colorSpec.filterId}) saturate(1.22) brightness(1.06) contrast(1.06) drop-shadow(0 0 9px ${def.glowColor})`
                : `brightness(1.08) contrast(1.05) drop-shadow(0 0 10px ${def.glowColor})`
              : 'grayscale(1) brightness(0.85) contrast(1.05)',
          }}
          className="w-full h-full object-contain transition-transform duration-300"
        />

        {colorSpec && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full"
            style={{
              background: colorSpec.spatialOverlay,
              mixBlendMode: 'color',
              opacity: colorSpec.overlayOpacity,
              WebkitMaskImage: `url(${imgSrc})`,
              maskImage: `url(${imgSrc})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        )}
      </div>

      {/* Gloss sheen sweep on unlocked medals */}
      {unlocked && (
        <span className="animate-shimmer pointer-events-none absolute inset-y-0 z-20 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-full" />
      )}
    </div>
  );
}

export function MedalCenterView({
  medalState,
  wealthLevel,
  wealthExp,
  charmExp,
  onUpdateMedalState,
  onOpenRoomGift,
  onLaunchGame,
  onOpenGrade,
  onShowToast,
  onBack,
}: MedalCenterViewProps) {
  const [activeTab, setActiveTab] = useState<MedalCategory>('achievement');
  const [selectedMedalId, setSelectedMedalId] = useState<string | null>(null);
  const [previewLevel, setPreviewLevel] = useState<number>(1);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);

  const computedList: ComputedMedalStatus[] = useMemo(
    () =>
      MEDAL_CATALOG.map((def) =>
        computeSingleMedalStatus(def, medalState, wealthLevel, wealthExp, charmExp)
      ),
    [medalState, wealthLevel, wealthExp, charmExp]
  );

  const statusMap = useMemo(() => {
    const map: Record<string, ComputedMedalStatus> = {};
    computedList.forEach((item) => {
      map[item.def.id] = item;
    });
    return map;
  }, [computedList]);

  const earnedMedals = useMemo(
    () => computedList.filter((m) => m.unlocked),
    [computedList]
  );

  const tabItems = useMemo(
    () => computedList.filter((m) => m.def.category === activeTab),
    [computedList, activeTab]
  );

  const showcaseStatuses = useMemo(
    () =>
      medalState.showcaseIds
        .slice(0, 10)
        .map((id) => statusMap[id])
        .filter(Boolean),
    [medalState.showcaseIds, statusMap]
  );

  const openDetail = (id: string) => {
    const st = statusMap[id];
    if (!st) return;
    setSelectedMedalId(id);
    setPreviewLevel(st.unlocked ? st.currentLevel : st.def.maxLevel > 1 ? 1 : 1);
  };

  const handleToggleShowcase = (id: string) => {
    const st = statusMap[id];
    if (!st?.unlocked) {
      onShowToast('افتح هذه الميدالية أولاً بإرسال الهدية أو لعب اللعبة الخاصة بها');
      return;
    }
    const exists = medalState.showcaseIds.includes(id);
    if (exists) {
      if (medalState.showcaseIds.length <= 1) {
        onShowToast('يجب الإبقاء على ميدالية واحدة على الأقل في الواجهة');
        return;
      }
      onUpdateMedalState({
        ...medalState,
        showcaseIds: medalState.showcaseIds.filter((x) => x !== id),
      });
      onShowToast(`تمت إزالة ${st.def.titleAr} من الواجهة الحالية`);
      return;
    }

    const nextIds =
      medalState.showcaseIds.length >= 10
        ? [id, ...medalState.showcaseIds.slice(0, 9)]
        : [...medalState.showcaseIds, id];

    onUpdateMedalState({
      ...medalState,
      showcaseIds: nextIds,
      equippedPrimaryMedalId: id,
    });
    onShowToast(`✨ تم عرض ${st.def.titleAr} في الميدالية الحالية وتجهيزها بحسابك!`);
  };

  const handleEquipPrimary = (id: string) => {
    const st = statusMap[id];
    if (!st?.unlocked) return;
    const nextShowcase = medalState.showcaseIds.includes(id)
      ? medalState.showcaseIds
      : [id, ...medalState.showcaseIds.slice(0, 9)];
    onUpdateMedalState({
      ...medalState,
      showcaseIds: nextShowcase,
      equippedPrimaryMedalId: id,
    });
    onShowToast(`🏅 تم تجهيز ${st.def.titleAr} بجانب اسمك في الروم والبروفايل!`);
  };

  const handleDetailAction = (st: ComputedMedalStatus) => {
    const { def } = st;
    if (def.sourceType === 'gift' && def.linkedGiftId) {
      onOpenRoomGift(def.linkedGiftId);
      return;
    }
    if ((def.sourceType === 'game' || def.sourceType === 'pk') && def.linkedGameIds?.length) {
      onLaunchGame(def.linkedGameIds[0]);
      return;
    }
    if (def.sourceType === 'level' || def.sourceType === 'wealth' || def.sourceType === 'charm') {
      onOpenGrade();
      return;
    }
    if (def.sourceType === 'login') {
      const nextCount = (medalState.counters['login-star'] ?? 9) + 1;
      onUpdateMedalState({
        ...medalState,
        counters: { ...medalState.counters, 'login-star': nextCount },
      });
      onShowToast('✅ تم تسجيل حضورك اليومي ورفع تقدم نجمة تسجيل الدخول!');
      return;
    }
    onOpenRoomGift();
  };

  const detailStatus = selectedMedalId ? statusMap[selectedMedalId] : null;

  // ==================== DETAIL SPOTLIGHT PEDESTAL VIEW ====================
  if (detailStatus) {
    const { def, unlocked, currentLevel, currentValue, earnedDate } = detailStatus;
    const isMultiTier = def.maxLevel > 1;
    const viewedTier = Math.min(def.maxLevel, Math.max(1, previewLevel));
    const tierTarget = def.thresholds[viewedTier - 1] ?? def.thresholds[0];
    const isTierUnlocked = currentLevel >= viewedTier || (unlocked && def.maxLevel === 1);
    const tierRemaining = Math.max(0, tierTarget - currentValue);
    const tierPct = Math.min(100, Math.max(0, Math.round((currentValue / Math.max(1, tierTarget)) * 100)));
    const isPrimary = medalState.equippedPrimaryMedalId === def.id;

    // Show descending tiers like screenshot (9, 8, 7 ... 1) when multi-level
    const tierNumbers = Array.from({ length: def.maxLevel }, (_, i) => def.maxLevel - i);

    return (
      <div
        dir="rtl"
        className="min-h-screen text-white flex flex-col justify-between relative overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #091336 0%, #10245E 44%, #0B1945 100%)',
        }}
      >
        {/* Subtle Radial Light Rays behind Hero Medal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[540px] h-[540px] opacity-30"
          style={{
            background:
              'repeating-conic-gradient(from 0deg, rgba(147,197,253,0.22) 0deg 12deg, transparent 12deg 28deg)',
            maskImage: 'radial-gradient(circle, black 15%, transparent 66%)',
            WebkitMaskImage: 'radial-gradient(circle, black 15%, transparent 66%)',
          }}
        />

        {/* Top Header */}
        <div className="relative z-20 px-4 pt-4 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSelectedMedalId(null)}
            aria-label="العودة للميداليات"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <h2 className="text-lg font-extrabold text-[#FDE68A] tracking-wide text-center">
            {def.titleAr}
          </h2>

          {unlocked ? (
            <button
              type="button"
              onClick={() => handleEquipPrimary(def.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold border cursor-pointer transition-all ${
                isPrimary
                  ? 'bg-[#FACC15] text-[#0B163B] border-[#FFFBEB]'
                  : 'bg-white/10 text-[#FDE68A] border-[#FACC15]/50 hover:bg-white/20'
              }`}
            >
              {isPrimary ? 'مجهّزة ✓' : 'تجهيز'}
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>

        {/* Giant Central Medal + Blue Velvet Pedestal */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-3 px-5 text-center">
          <div className="relative flex items-center justify-center my-1">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <MedalVisual
                def={def}
                unlocked={isTierUnlocked}
                level={viewedTier}
                sizeClass="w-56 h-56 sm:w-64 sm:h-64"
                showLevelBadge={
                  isMultiTier &&
                  isTierUnlocked &&
                  !def.tierImages?.[viewedTier] &&
                  def.category !== 'achievement'
                }
              />
            </motion.div>

            {/* Animated Sparkles */}
            {isTierUnlocked && (
              <>
                <motion.span
                  animate={{ scale: [0.6, 1.3, 0.6], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.9, repeat: Infinity }}
                  className="absolute top-5 right-6 text-white text-sm pointer-events-none"
                >
                  ✦
                </motion.span>
                <motion.span
                  animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.35, 0.95, 0.35] }}
                  transition={{ duration: 2.3, delay: 0.6, repeat: Infinity }}
                  className="absolute bottom-8 left-6 text-[#FEF08A] text-xs pointer-events-none"
                >
                  ✦
                </motion.span>
              </>
            )}
          </div>

          {/* 3D Blue Velvet Pedestal Stage */}
          <div className="w-full max-w-sm -mt-4 pt-6 pb-5 px-5 relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 bottom-0 rounded-t-3xl"
              style={{
                background:
                  'linear-gradient(180deg, #1E449E 0%, #122B72 34%, rgba(11,25,69,0.2) 100%)',
                boxShadow: 'inset 0 2px 14px rgba(147,197,253,0.35)',
                transform: 'perspective(360px) rotateX(8deg)',
              }}
            />

            <div className="relative z-10 space-y-3">
              {/* Gold Stars */}
              <div className="flex items-center justify-center gap-1 text-lg text-[#FACC15] drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
                {Array.from({ length: def.stars }).map((_, idx) => (
                  <span key={idx}>★</span>
                ))}
              </div>

              {/* Requirement Text */}
              <p className="text-sm font-semibold text-white/95 leading-relaxed">
                {formatMedalReqText(def, tierTarget, 'ar')}
              </p>

              {/* Progress Bar (target <--------> current) */}
              <div className="flex items-center justify-center gap-3 text-xs font-mono tabular-nums">
                <span className="text-white/90 font-bold">{currentValue.toLocaleString('en-US')}</span>
                <div className="flex-1 max-w-[160px] h-2 rounded-full bg-white/15 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${tierPct}%` }}
                    transition={{ duration: 0.55 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FACC15] to-[#FEF08A]"
                  />
                </div>
                <span className="text-white/90 font-bold">{tierTarget.toLocaleString('en-US')}</span>
              </div>

              {/* Date Earned OR Remaining Needed */}
              {isTierUnlocked ? (
                <p className="text-sm font-semibold text-white/90">
                  تمّ الحصول عليها في: {earnedDate ?? '28/11/2024'}
                </p>
              ) : (
                <p className="text-sm font-semibold text-[#CBD5E1]">
                  هناك حاجة إلى {tierRemaining.toLocaleString('en-US')}
                </p>
              )}
            </div>
          </div>

          {/* CTA Pill Button OR Multi-Level Tier Selector */}
          {isMultiTier ? (
            <div className="w-full max-w-md pt-2 pb-4 space-y-4">
              <div className="flex gap-3.5 overflow-x-auto no-scrollbar px-2 py-2">
                {tierNumbers.map((lv) => {
                  const active = viewedTier === lv;
                  const lvUnlocked = currentLevel >= lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setPreviewLevel(lv)}
                      className={`min-w-[104px] flex flex-col items-center gap-2 shrink-0 cursor-pointer transition-transform ${
                        active ? 'scale-105' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className={lvUnlocked ? '' : 'grayscale opacity-55'}>
                        <MedalVisual
                          def={def}
                          unlocked={lvUnlocked}
                          level={lv}
                          sizeClass="w-24 h-24"
                          showLevelBadge={!def.tierImages?.[lv] && def.category !== 'achievement'}
                        />
                      </div>
                      <span
                        className={`px-3.5 py-1 rounded-full text-xs font-extrabold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-gradient-to-r from-[#FACC15] to-[#FDE047] text-[#111827] shadow-[0_2px_10px_rgba(250,204,21,0.45)]'
                            : 'bg-[#334155]/75 text-white/80'
                        }`}
                      >
                        المستوى {lv}
                      </span>
                      <div className="flex items-center justify-center gap-0.5 text-[11px] text-[#FACC15]">
                        {Array.from({ length: Math.min(4, Math.max(2, def.stars - (lv < 7 ? 1 : 0))) }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Jump Action Button below Carousel so user can immediately earn/upgrade */}
              <button
                type="button"
                onClick={() => handleDetailAction(detailStatus)}
                className="w-full max-w-xs mx-auto min-h-[46px] rounded-full bg-gradient-to-r from-[#5B5FEF] via-[#4F46E5] to-[#6366F1] text-white font-extrabold text-sm shadow-[0_6px_22px_rgba(79,70,229,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{def.ctaLabelAr}</span>
              </button>
            </div>
          ) : (
            <div className="w-full max-w-xs pt-5 pb-6">
              <button
                type="button"
                onClick={() => handleDetailAction(detailStatus)}
                className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#5B5FEF] via-[#4F46E5] to-[#6366F1] text-white font-extrabold text-sm shadow-[0_8px_24px_rgba(79,70,229,0.55)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
              >
                {def.ctaLabelAr}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== MAIN MEDAL PALACE GALLERY ====================
  return (
    <div
      dir="rtl"
      className="min-h-screen text-white flex flex-col relative overflow-x-hidden"
      style={{
        background: 'linear-gradient(180deg, #0D1B4D 0%, #15296B 34%, #0E1943 100%)',
      }}
    >
      {/* Subtle Crest Silhouette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-80 opacity-20"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(96, 165, 250, 0.45), transparent 65%)',
        }}
      />

      {/* Top Navigation Bar */}
      <div className="relative z-20 px-4 pt-4 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="العودة"
          className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <h1 className="text-lg font-extrabold text-white tracking-wide">الميدالية</h1>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="text-xs font-bold text-[#93C5FD] hover:text-white cursor-pointer whitespace-nowrap px-2 py-1"
        >
          تخصيص
        </button>
      </div>

      {/* Top Showcase Section: — الميدالية الحالية — */}
      <div className="relative z-10 px-3 pt-1 pb-4">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="h-[1px] w-14 bg-gradient-to-l from-white/50 to-transparent" />
          <span className="text-xs sm:text-sm font-bold text-white/95">الميدالية الحالية</span>
          <span className="h-[1px] w-14 bg-gradient-to-r from-white/50 to-transparent" />
        </div>

        {/* 5x2 Equipped Showcase Grid */}
        <div className="relative z-20 grid grid-cols-5 gap-y-2.5 gap-x-1 max-w-md mx-auto px-1">
          {showcaseStatuses.map((st, idx) => (
            <motion.button
              key={`${st.def.id}-${idx}`}
              type="button"
              onClick={() => openDetail(st.def.id)}
              animate={{ y: [0, -2.5, 0] }}
              transition={{ duration: 2.6 + (idx % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
              className="group flex flex-col items-center justify-center cursor-pointer active:scale-95"
              title={`${st.def.titleAr} · Lv.${st.currentLevel}`}
            >
              <MedalVisual
                def={st.def}
                unlocked={st.unlocked}
                level={st.currentLevel}
                sizeClass="w-15 h-15 sm:w-16 sm:h-16"
                isShowcase
                showLevelBadge={!st.def.showcaseImage}
              />
            </motion.button>
          ))}
        </div>

        {/* 3D Blue Showcase Stage Base + Earned Medals Count */}
        <div className="relative max-w-md mx-auto -mt-2 pt-3 pb-1">
          <div
            aria-hidden="true"
            className="mx-2 h-11 rounded-b-xl border-t border-[#60A5FA]/40"
            style={{
              background:
                'linear-gradient(180deg, #1F47A6 0%, #153482 55%, #0B1B4B 100%)',
              boxShadow:
                '0 10px 26px rgba(0,0,0,0.45), inset 0 1px 6px rgba(191,219,254,0.35)',
              clipPath: 'polygon(4% 0%, 96% 0%, 100% 62%, 95% 100%, 5% 100%, 0% 62%)',
            }}
          />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="relative -mt-8 mx-auto w-full flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-white/95 hover:text-[#FDE047] cursor-pointer py-1"
          >
            <span>الميداليات المكتسبة: {earnedMedals.length}</span>
            <span className="text-white/80">تحقق</span>
            <ChevronLeft className="w-4 h-4 text-white/85" />
          </button>
        </div>
      </div>

      {/* Bottom Sheet: 3 Category Tabs + 2-Column Medal Gallery */}
      <div className="relative z-10 flex-1 rounded-t-[26px] bg-[#131F4E] border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.35)] px-4 pt-3 pb-24">
        {/* 3 Tabs: نشاط | هدية | إنجاز (matching screenshot right-to-left / left-to-right layout) */}
        <div className="grid grid-cols-3 max-w-md mx-auto pb-4 pt-1">
          {(
            [
              { id: 'achievement' as const, label: 'إنجاز' },
              { id: 'gift' as const, label: 'هدية' },
              { id: 'activity' as const, label: 'نشاط' },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-2 text-sm sm:text-base font-extrabold transition-colors cursor-pointer ${
                  active ? 'text-[#FACC15]' : 'text-[#8B98B8] hover:text-white'
                }`}
              >
                <span>{t.label}</span>
                {active && (
                  <motion.span
                    layoutId="medal-tab-smile"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[3px] rounded-full bg-[#FACC15] shadow-[0_0_8px_rgba(250,204,21,0.75)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 2-Column Medal Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 max-w-md mx-auto pt-1">
          {tabItems.map((st) => {
            const { def, unlocked, currentLevel, currentValue, nextThreshold } = st;
            const isPrimary = medalState.equippedPrimaryMedalId === def.id;

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => openDetail(def.id)}
                className="group relative flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
              >
                <div className="relative flex items-center justify-center mb-1.5">
                  <MedalVisual
                    def={def}
                    unlocked={unlocked}
                    level={currentLevel}
                    sizeClass="w-32 h-32 sm:w-36 sm:h-36 group-hover:scale-[1.04]"
                    showLevelBadge={
                      unlocked &&
                      def.maxLevel > 1 &&
                      !def.tierImages?.[currentLevel] &&
                      def.category !== 'achievement'
                    }
                  />
                  {isPrimary && (
                    <span
                      title="الميدالية المجهزة بجانب الاسم"
                      className="absolute -top-1 right-1 z-30 w-5 h-5 rounded-full bg-[#FACC15] text-[#0B163B] flex items-center justify-center shadow"
                    >
                      <Crown className="w-3 h-3" />
                    </span>
                  )}
                </div>

                {/* Stars Row */}
                <div className="flex items-center justify-center gap-0.5 text-sm text-[#FACC15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] mb-1">
                  {Array.from({ length: def.stars }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>

                {/* Medal Title */}
                <p className="text-sm font-bold text-white leading-snug line-clamp-1 max-w-[160px]">
                  {def.titleAr}
                </p>

                {/* Subtle status text */}
                {unlocked ? (
                  <span className="text-[11px] font-semibold text-[#FDE047]/90 mt-0.5 tabular-nums">
                    {def.maxLevel > 1 ? `المستوى ${currentLevel}` : 'مكتسبة ✓'}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#94A3B8] mt-0.5 tabular-nums">
                    {currentValue.toLocaleString('en-US')} / {nextThreshold.toLocaleString('en-US')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Earned Medals & Showcase Picker Sheet */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPickerOpen(false)}
            className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[82vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0F1C47] border border-[#60A5FA]/35 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    الميداليات المكتسبة ({earnedMedals.length})
                  </h3>
                  <p className="text-xs text-[#93C5FD]">
                    اضغط على أي ميدالية مكتسبة لعرضها في الواجهة (10 أماكن) أو تجهيزها
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {earnedMedals.map((st) => {
                  const inShowcase = medalState.showcaseIds.includes(st.def.id);
                  const isPrimary = medalState.equippedPrimaryMedalId === st.def.id;
                  return (
                    <div
                      key={st.def.id}
                      className={`rounded-2xl p-2.5 border flex flex-col items-center gap-1.5 text-center ${
                        inShowcase
                          ? 'bg-[#1D357A] border-[#FACC15]'
                          : 'bg-black/25 border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleShowcase(st.def.id)}
                        className="flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <MedalVisual
                          def={st.def}
                          unlocked
                          level={st.currentLevel}
                          sizeClass="w-16 h-16"
                          isShowcase
                          showLevelBadge={!st.def.showcaseImage && st.def.maxLevel > 1}
                        />
                        <span className="text-[11px] font-bold text-white line-clamp-1">
                          {st.def.titleAr}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleShowcase(st.def.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                            inShowcase
                              ? 'bg-[#FACC15] text-[#0B163B]'
                              : 'bg-white/10 text-white/80'
                          }`}
                        >
                          {inShowcase ? (
                            <span className="flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> معروضة
                            </span>
                          ) : (
                            'عرض'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEquipPrimary(st.def.id)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                            isPrimary
                              ? 'bg-[#22C55E] text-[#052E16]'
                              : 'bg-white/10 text-white/80'
                          }`}
                        >
                          {isPrimary ? 'أساسية ✓' : 'تجهيز'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
