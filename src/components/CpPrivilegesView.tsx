import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUp, Check, ChevronLeft, HelpCircle, Sparkles, X, Heart, Play } from 'lucide-react';

export interface RelationshipPrivilegesConfig {
  relationshipMode: 'cp' | 'bestfriend';
  applied: boolean;
  frameLevel: number;
  micEffectLevel: number;
  ringLevel: number;
  relCardLevel: number;
  nestBgLevel: number;
  levelTagRange: string;
  chatBgLevel: number;
  micEmojiEnabled: boolean;
  nestLightingEnabled: boolean;
  entryReminderEnabled: boolean;
  giftFloatTier: 'low' | 'medium' | 'high';
  roomGiftTipsEnabled: boolean;
}

export const DEFAULT_CP_PRIVILEGES: RelationshipPrivilegesConfig = {
  relationshipMode: 'cp',
  applied: true,
  frameLevel: 58,
  micEffectLevel: 50,
  ringLevel: 35,
  relCardLevel: 50,
  nestBgLevel: 60,
  levelTagRange: 'Lv.56~60',
  chatBgLevel: 56,
  micEmojiEnabled: true,
  nestLightingEnabled: true,
  entryReminderEnabled: true,
  giftFloatTier: 'high',
  roomGiftTipsEnabled: true,
};

interface CpPrivilegesViewProps {
  config: RelationshipPrivilegesConfig;
  userName: string;
  onApplyConfig: (next: RelationshipPrivilegesConfig) => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

type SectionKey =
  | 'frame'
  | 'mic'
  | 'ring'
  | 'relcard'
  | 'nest'
  | 'tag'
  | 'chatbg'
  | 'micemoji'
  | 'lighting'
  | 'entry'
  | 'floating'
  | 'tips';

interface PreviewModalData {
  title: string;
  levelLabel: string;
  image: string;
  description: string;
  aspectClass?: string;
}

const CATALOG_ITEMS: {
  key: SectionKey;
  label: string;
  image: string;
  padded?: boolean;
}[] = [
  { key: 'frame', label: 'Profile photo\nframe', image: '/assets/cp_privileges/cat_frame.jpg' },
  { key: 'mic', label: 'Microphone\nEffects', image: '/assets/cp_privileges/cat_mic.jpg' },
  { key: 'ring', label: 'Ring', image: '/assets/cp_privileges/cat_ring.jpg' },
  {
    key: 'relcard',
    label: 'Personal Page\nRelationship Card',
    image: '/assets/cp_privileges/relcard_lv50.jpg',
    padded: true,
  },
  { key: 'nest', label: 'CP Nest\nbackground', image: '/assets/cp_privileges/nest_lv60.jpg' },
  { key: 'tag', label: 'Level tag', image: '/assets/cp_privileges/tag_56_60.jpg', padded: true },
  {
    key: 'chatbg',
    label: 'Couple chat\nbackground',
    image: '/assets/cp_privileges/chat_lv56.jpg',
  },
  {
    key: 'micemoji',
    label: 'Microphone Emoji',
    image: '/assets/cp_privileges/mic_emoji_panel.jpg',
    padded: true,
  },
  {
    key: 'lighting',
    label: 'Nest Lighting\nEffect',
    image: '/assets/cp_privileges/nest_lighting.jpg',
  },
  { key: 'entry', label: 'room entry\nreminder', image: '/assets/cp_privileges/cat_entry.jpg' },
  {
    key: 'floating',
    label: 'Gift floating\nscreen',
    image: '/assets/cp_privileges/cat_floating.jpg',
  },
  { key: 'tips', label: 'Room gift tips', image: '/assets/cp_privileges/cat_tips.jpg' },
];

const FRAME_ITEMS = [
  { level: 3, image: '/assets/cp_privileges/frame_lv3.jpg', days: '30days' },
  { level: 8, image: '/assets/cp_privileges/frame_lv8.jpg', days: '30days' },
  { level: 13, image: '/assets/cp_privileges/frame_lv13.jpg', days: '60days' },
  { level: 18, image: '/assets/cp_privileges/frame_lv18.jpg', days: '60days' },
  { level: 23, image: '/assets/cp_privileges/frame_lv23.jpg', days: '60days' },
  { level: 28, image: '/assets/cp_privileges/frame_lv28.jpg', days: '90days' },
  { level: 33, image: '/assets/cp_privileges/frame_lv33.jpg', days: '90days' },
  { level: 38, image: '/assets/cp_privileges/frame_lv38.jpg', days: '90days' },
  { level: 43, image: '/assets/cp_privileges/frame_lv43.jpg', days: '90days' },
  { level: 48, image: '/assets/cp_privileges/frame_lv48.jpg', days: '90days' },
  { level: 53, image: '/assets/cp_privileges/frame_lv53.jpg', days: '90days' },
  { level: 58, image: '/assets/cp_privileges/frame_lv58.jpg', days: '90days' },
];

const MIC_FX_ITEMS = [
  { level: 10, image: '/assets/cp_privileges/mic_fx1.jpg', desc: 'Soft Pink Pulse Heart Aura' },
  { level: 20, image: '/assets/cp_privileges/mic_fx2.jpg', desc: 'Twin Winged Radiant Heart Beam' },
  { level: 40, image: '/assets/cp_privileges/mic_fx3.jpg', desc: 'Golden Seraph Crystal Heart Wings' },
  { level: 50, image: '/assets/cp_privileges/mic_fx4.jpg', desc: 'Cupid Arrow Guardian Animation' },
];

const RING_ITEMS = [
  { level: 29, image: '/assets/cp_privileges/ring_lv29.jpg', name: 'Starlight Promise Ring' },
  { level: 32, image: '/assets/cp_privileges/ring_lv32.jpg', name: 'Crystal Palace Wing Ring' },
  { level: 35, image: '/assets/cp_privileges/ring_lv35.jpg', name: 'Amethyst Seraph Sovereign Ring' },
];

const RELCARD_ITEMS = [
  { level: 0, image: '/assets/cp_privileges/relcard_lv0.jpg' },
  { level: 10, image: '/assets/cp_privileges/relcard_lv10.jpg' },
  { level: 20, image: '/assets/cp_privileges/relcard_lv20.jpg' },
  { level: 30, image: '/assets/cp_privileges/relcard_lv30.jpg' },
  { level: 40, image: '/assets/cp_privileges/relcard_lv40.jpg' },
  { level: 50, image: '/assets/cp_privileges/relcard_lv50.jpg' },
];

const NEST_BG_ITEMS = [
  { level: 0, image: '/assets/cp_privileges/nest_lv0.jpg' },
  { level: 5, image: '/assets/cp_privileges/nest_lv5.jpg' },
  { level: 10, image: '/assets/cp_privileges/nest_lv10.jpg' },
  { level: 15, image: '/assets/cp_privileges/nest_lv15.jpg' },
  { level: 20, image: '/assets/cp_privileges/nest_lv20.jpg' },
  { level: 25, image: '/assets/cp_privileges/nest_lv25.jpg' },
  { level: 30, image: '/assets/cp_privileges/nest_lv30.jpg' },
  { level: 34, image: '/assets/cp_privileges/nest_lv34.jpg' },
  { level: 40, image: '/assets/cp_privileges/nest_lv40.jpg' },
  { level: 45, image: '/assets/cp_privileges/nest_lv45.jpg' },
  { level: 50, image: '/assets/cp_privileges/nest_lv50.jpg' },
  { level: 55, image: '/assets/cp_privileges/nest_lv55.jpg' },
  { level: 60, image: '/assets/cp_privileges/nest_lv60.jpg' },
];

const TAG_ROWS = [
  {
    rowImage: '/assets/cp_privileges/tags_row1.jpg',
    labels: ['Lv.0', 'Lv.1~5', 'Lv.6~10', 'Lv.11~15'],
  },
  {
    rowImage: '/assets/cp_privileges/tags_row2.jpg',
    labels: ['Lv.16~20', 'Lv.21~25', 'Lv.26~30', 'Lv.31~35'],
  },
  {
    rowImage: '/assets/cp_privileges/tags_row3.jpg',
    labels: ['Lv.36~40', 'Lv.41~45', 'Lv.46~50', 'Lv.51~55'],
  },
];

const CHAT_BG_ITEMS = [
  { level: 1, image: '/assets/cp_privileges/chat_lv1.jpg' },
  { level: 7, image: '/assets/cp_privileges/chat_lv7.jpg' },
  { level: 11, image: '/assets/cp_privileges/chat_lv11.jpg' },
  { level: 16, image: '/assets/cp_privileges/chat_lv16.jpg' },
  { level: 21, image: '/assets/cp_privileges/chat_lv21.jpg' },
  { level: 26, image: '/assets/cp_privileges/chat_lv26.jpg' },
  { level: 36, image: '/assets/cp_privileges/chat_lv36.jpg' },
  { level: 41, image: '/assets/cp_privileges/chat_lv41.jpg' },
  { level: 46, image: '/assets/cp_privileges/chat_lv46.jpg' },
  { level: 51, image: '/assets/cp_privileges/chat_lv51.jpg' },
  { level: 56, image: '/assets/cp_privileges/chat_lv56.jpg' },
];

const MIC_EMOJIS = [
  '😍',
  '🥺',
  '🤤',
  '😎',
  '😘',
  '😜',
  '🫰',
  '💖 YES!',
  '💘 I❤️U',
  '💃 Dance',
  '💍 Propose',
];

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="pt-5 pb-3 text-center space-y-1.5">
      <div className="flex items-center justify-center gap-2.5 px-4">
        <span className="h-[1px] flex-1 max-w-[92px] bg-gradient-to-r from-transparent to-[#DF2A7E]/65" />
        <span className="w-1 h-1 rounded-full bg-[#DF2A7E]" />
        <h3 className="text-[15px] sm:text-base font-bold text-[#E11D74] tracking-wide whitespace-nowrap">
          {title}
        </h3>
        <span className="w-1 h-1 rounded-full bg-[#DF2A7E]" />
        <span className="h-[1px] flex-1 max-w-[92px] bg-gradient-to-l from-transparent to-[#DF2A7E]/65" />
      </div>
      {subtitle && (
        <p className="text-[11.5px] sm:text-xs font-medium text-[#D81B6F]/90 leading-relaxed px-5">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function CpPrivilegesView({
  config,
  userName,
  onApplyConfig,
  onShowToast,
  onBack,
}: CpPrivilegesViewProps) {
  const [draft, setDraft] = useState<RelationshipPrivilegesConfig>(config);
  const [previewModal, setPreviewModal] = useState<PreviewModalData | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [activeMicEmojiBurst, setActiveMicEmojiBurst] = useState<string | null>(null);

  const topAnchorRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<SectionKey, HTMLDivElement | null>>({
    frame: null,
    mic: null,
    ring: null,
    relcard: null,
    nest: null,
    tag: null,
    chatbg: null,
    micemoji: null,
    lighting: null,
    entry: null,
    floating: null,
    tips: null,
  });

  const scrollToSection = (key: SectionKey) => {
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApply = () => {
    const next = { ...draft, applied: true };
    setDraft(next);
    onApplyConfig(next);
    onShowToast(
      `💖 ${next.relationshipMode === 'cp' ? 'CP' : 'BestFriend'} Privileges Applied! All features enabled & active!`
    );
  };

  return (
    <motion.div
      key="cp-privileges-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className="-mx-3 sm:-mx-4 min-h-screen bg-gradient-to-b from-[#F4A6BE] via-[#F9C6D6] to-[#F3A5BC] text-[#C8186A] select-none overflow-x-hidden pb-28"
    >
      <div
        ref={topAnchorRef}
        className="mx-auto w-full max-w-[480px] relative bg-gradient-to-b from-[#F4A6BE] via-[#F8C2D3] to-[#F2A3BB] shadow-2xl"
      >
        {/* ===================== HERO MARBLE STAGE (EXACT REFERENCE ARTWORK) ===================== */}
        <div className="relative w-full aspect-[1080/1100] overflow-hidden">
          <img
            src="/assets/cp_privileges/hero_banner.jpg"
            alt="Relationship Privileges"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover block"
          />

          {/* Shimmer glint over winged crystal pink hearts */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.18, 0.55, 0.18], scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute left-[34%] top-[14%] w-[32%] h-[28%] rounded-full bg-radial from-white/55 via-[#F9A8D4]/25 to-transparent blur-md"
          />

          {/* Top-Left Back Button Hotspot */}
          <button
            onClick={onBack}
            aria-label="Back to My CP Palace"
            className="absolute left-[2%] top-[2%] w-[12%] h-[11%] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <span className="sr-only">Back</span>
          </button>

          {/* Top-Right Help (?) Button Hotspot */}
          <button
            onClick={() => setRulesOpen(true)}
            aria-label="Relationship Privileges Rules"
            className="absolute right-[2%] top-[2%] w-[12%] h-[11%] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <span className="sr-only">Rules</span>
          </button>

          {/* CP Jewel Plaque Interactive Selector */}
          <button
            onClick={() => {
              setDraft((d) => ({ ...d, relationshipMode: 'cp' }));
              onShowToast('💖 CP Privileges mode selected');
            }}
            aria-label="Select CP Privileges"
            className={`absolute left-[11%] top-[71.5%] w-[33%] h-[14.5%] rounded-full cursor-pointer transition-all active:scale-95 ${
              draft.relationshipMode === 'cp'
                ? 'ring-2 ring-[#FFF3C4]/90 shadow-[0_0_22px_rgba(255,215,120,0.75)]'
                : 'bg-black/15 opacity-80'
            }`}
          />

          {/* BestFriend Jewel Plaque Interactive Selector */}
          <button
            onClick={() => {
              setDraft((d) => ({ ...d, relationshipMode: 'bestfriend' }));
              onShowToast('✨ BestFriend Privileges mode selected');
            }}
            aria-label="Select BestFriend Privileges"
            className={`absolute right-[11%] top-[71.5%] w-[33%] h-[14.5%] rounded-full cursor-pointer transition-all active:scale-95 ${
              draft.relationshipMode === 'bestfriend'
                ? 'ring-2 ring-[#E0F2FE] bg-gradient-to-r from-[#F472B6]/35 via-[#FDE68A]/25 to-[#F472B6]/35 shadow-[0_0_24px_rgba(244,114,182,0.85)]'
                : 'hover:bg-white/10'
            }`}
          />
        </div>

        {/* Active Mode Sub-ribbon (subtle clarity indicator when switching CP <-> BestFriend) */}
        <div className="px-3.5 -mt-1 pb-2 flex items-center justify-between text-[11px] font-bold text-[#B9125F]">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E11D74]" />
            {draft.relationshipMode === 'cp' ? 'CP Bond Active' : 'BestFriend Bond Active'}
          </span>
          <span className="text-[#9D174D] font-extrabold">
            All 12 Features Unlocked ✓
          </span>
        </div>

        {/* ===================== — CATALOG — (12 STUDIO TILES, 4x3) ===================== */}
        <div className="px-[3.6%] pb-3">
          <div className="grid grid-cols-3 gap-x-[2.8%] gap-y-4">
            {CATALOG_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => scrollToSection(item.key)}
                className="flex flex-col items-center gap-2 group cursor-pointer active:scale-[0.97] transition-transform"
              >
                <div className="w-full aspect-square rounded-[16px] overflow-hidden border border-white/80 bg-[#FBE5EA] shadow-[0_3px_10px_rgba(190,40,105,0.12)] flex items-center justify-center">
                  {item.padded ? (
                    <img
                      src={item.image}
                      alt={item.label.replace('\n', ' ')}
                      referrerPolicy="no-referrer"
                      className="w-[86%] h-[86%] object-contain rounded-xl drop-shadow-sm group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <img
                      src={item.image}
                      alt={item.label.replace('\n', ' ')}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  )}
                </div>
                <span className="text-[11.5px] sm:text-xs font-semibold text-[#DE1D73] text-center leading-tight whitespace-pre-line">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ===================== — ALL PRIVILEGES — DIVIDER ===================== */}
        <div className="pt-5 pb-2 px-6">
          <div className="mx-auto max-w-[300px] py-1.5 rounded-full bg-gradient-to-r from-transparent via-[#EC4899]/75 to-transparent text-center shadow-[0_2px_10px_rgba(236,72,153,0.2)]">
            <span className="text-[15px] font-extrabold text-white tracking-wide drop-shadow-sm">
              — All Privileges —
            </span>
          </div>
        </div>

        {/* ===================== 1. PROFILE PHOTO FRAME (Lv.3 – Lv.58) ===================== */}
        <div ref={(el) => { sectionRefs.current.frame = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Profile photo frame"
            subtitle="Male and female characters can obtain different avatar frames (only the avatar frame corresponding to their own gender can be obtained). The avatar frame can be renewed for a fee in the inventory after it expires."
          />

          <div className="grid grid-cols-2 gap-x-[3%] gap-y-3.5">
            {FRAME_ITEMS.map((item) => {
              const isEquipped = draft.frameLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <div
                    onClick={() => {
                      setDraft((d) => ({ ...d, frameLevel: item.level }));
                      onShowToast(`✨ Profile Photo Frame Lv.${item.level} selected`);
                    }}
                    className={`relative w-full aspect-[482/326] rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)] scale-[1.01]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`Profile Frame Lv.${item.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    {/* Play button preview hotspot */}
                    <button
                      type="button"
                      aria-label={`Preview Lv.${item.level} frame`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewModal({
                          title: 'Profile Photo Frame',
                          levelLabel: `Lv.${item.level} · ${item.days}`,
                          image: item.image,
                          description:
                            'Animated dual Male/Female ornate avatar frame with luminous rose petals & crystal sheen.',
                        });
                      }}
                      className="absolute right-[4%] bottom-[16%] w-[15%] h-[22%] rounded-full cursor-pointer"
                    />
                  </div>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 2. MICROPHONE EFFECTS (Lv.10 – Lv.50) ===================== */}
        <div ref={(el) => { sectionRefs.current.mic = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Microphone Effects"
            subtitle="After a relationship is established, a special effect will appear between the microphones when both sides sit in adjacent microphone positions on the left and right sides of the room."
          />

          <div className="grid grid-cols-2 gap-x-[3%] gap-y-3.5">
            {MIC_FX_ITEMS.map((item) => {
              const isEquipped = draft.micEffectLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <div
                    onClick={() => {
                      setDraft((d) => ({ ...d, micEffectLevel: item.level }));
                      onShowToast(`🎤 Microphone Effect Lv.${item.level} selected`);
                    }}
                    className={`relative w-full aspect-[482/262] rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`Mic Effect Lv.${item.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Preview Mic Effect Lv.${item.level}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewModal({
                          title: 'Adjacent Microphone Effect',
                          levelLabel: `Lv.${item.level}`,
                          image: item.image,
                          description: `${item.desc} — illuminates automatically whenever you and your partner take adjacent room mics.`,
                        });
                      }}
                      className="absolute right-[4%] bottom-[8%] w-[14%] h-[25%] rounded-full cursor-pointer"
                    />
                  </div>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 3. RING (Lv.29, Lv.32, Lv.35) ===================== */}
        <div ref={(el) => { sectionRefs.current.ring = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Ring"
            subtitle="The ring can be worn in the Nest and displayed on the personal profile page and information card."
          />

          <div className="grid grid-cols-3 gap-x-[2.8%] gap-y-3">
            {RING_ITEMS.map((item) => {
              const isEquipped = draft.ringLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <div
                    onClick={() => {
                      setDraft((d) => ({ ...d, ringLevel: item.level }));
                      onShowToast(`💍 ${item.name} (Lv.${item.level}) selected`);
                    }}
                    className={`relative w-full aspect-square rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Preview ${item.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewModal({
                          title: item.name,
                          levelLabel: `Lv.${item.level}`,
                          image: item.image,
                          description:
                            'Crystal jewel ring worn in My CP Palace, Personal Page & Room Profile Card.',
                        });
                      }}
                      className="absolute right-[5%] bottom-[5%] w-[20%] h-[20%] rounded-full cursor-pointer"
                    />
                  </div>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 4. PERSONAL PAGE RELATIONSHIP CARD (Lv.0 – Lv.50) ===================== */}
        <div ref={(el) => { sectionRefs.current.relcard = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Personal Page Relationship Card"
            subtitle="This card will be displayed on your personal page."
          />

          <div className="grid grid-cols-2 gap-x-[3%] gap-y-3.5">
            {RELCARD_ITEMS.map((item) => {
              const isEquipped = draft.relCardLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <div
                    onClick={() => {
                      setDraft((d) => ({ ...d, relCardLevel: item.level }));
                      onShowToast(`❤️ Relationship Card Lv.${item.level} selected`);
                    }}
                    className={`relative w-full aspect-[482/238] rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`Relationship Card Lv.${item.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Preview Relationship Card Lv.${item.level}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewModal({
                          title: 'Personal Page Relationship Card',
                          levelLabel: `Lv.${item.level}`,
                          image: item.image,
                          description:
                            'Displayed on your Personal Profile & My CP Palace showing both partner avatars, ECG pulse & days together.',
                        });
                      }}
                      className="absolute right-[3%] bottom-[6%] w-[14%] h-[26%] rounded-full cursor-pointer"
                    />
                  </div>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 5. CP NEST BACKGROUND (Lv.0 – Lv.60) ===================== */}
        <div ref={(el) => { sectionRefs.current.nest = el; }} className="px-[3.6%]">
          <SectionHeading title="CP Nest background" />

          <div className="grid grid-cols-3 gap-x-[2.8%] gap-y-3.5">
            {NEST_BG_ITEMS.map((item) => {
              const isEquipped = draft.nestBgLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <div
                    onClick={() => {
                      setDraft((d) => ({ ...d, nestBgLevel: item.level }));
                      onShowToast(`🏰 CP Nest Background Lv.${item.level} selected`);
                    }}
                    className={`relative w-full aspect-square rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`CP Nest Lv.${item.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Preview Nest Background Lv.${item.level}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewModal({
                          title: 'CP Nest Palace Stage',
                          levelLabel: `Lv.${item.level}`,
                          image: item.image,
                          description:
                            'Transforms your CP Nest pedestal & palace backdrop with royal crystal sheen.',
                        });
                      }}
                      className="absolute right-[5%] bottom-[5%] w-[20%] h-[20%] rounded-full cursor-pointer"
                    />
                  </div>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 6. LEVEL TAG (Lv.0 – Lv.56~60) ===================== */}
        <div ref={(el) => { sectionRefs.current.tag = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Level tag"
            subtitle="The level tag will be displayed in places such as the Relationship Nest."
          />

          <div className="space-y-3">
            {TAG_ROWS.map((row, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="relative w-full aspect-[995/158]">
                  <img
                    src={row.rowImage}
                    alt={`Level tags row ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-xl block"
                  />
                  {/* 4 interactive clickable hotspots matching exact 4 card cells */}
                  <div className="absolute inset-0 grid grid-cols-4 gap-x-[3.3%]">
                    {row.labels.map((lbl) => {
                      const isSel = draft.levelTagRange === lbl;
                      return (
                        <button
                          key={lbl}
                          onClick={() => {
                            setDraft((d) => ({ ...d, levelTagRange: lbl }));
                            onShowToast(`🪽 Level Tag ${lbl} selected`);
                          }}
                          aria-label={`Select Level Tag ${lbl}`}
                          className={`relative rounded-[13px] cursor-pointer transition-all ${
                            isSel
                              ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_12px_rgba(255,30,142,0.5)]'
                              : 'hover:bg-white/10'
                          }`}
                        >
                          {isSel && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-x-[3.3%] text-center">
                  {row.labels.map((lbl) => (
                    <span key={lbl} className="text-xs font-semibold text-[#DE1D73]">
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {/* 4th row single Lv.56~60 winged ruby heart */}
            <div className="grid grid-cols-4 gap-x-[3.3%]">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  onClick={() => {
                    setDraft((d) => ({ ...d, levelTagRange: 'Lv.56~60' }));
                    onShowToast('🪽 Level Tag Lv.56~60 selected');
                  }}
                  className={`relative w-full aspect-[224/158] rounded-[13px] overflow-hidden cursor-pointer transition-all ${
                    draft.levelTagRange === 'Lv.56~60'
                      ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_12px_rgba(255,30,142,0.5)]'
                      : 'hover:brightness-[1.03]'
                  }`}
                >
                  <img
                    src="/assets/cp_privileges/tag_56_60.jpg"
                    alt="Lv.56~60"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                  {draft.levelTagRange === 'Lv.56~60' && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
                <span className="text-xs font-semibold text-[#DE1D73]">Lv.56~60</span>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== 7. COUPLE CHAT BACKGROUND (Lv.1 – Lv.56) ===================== */}
        <div ref={(el) => { sectionRefs.current.chatbg = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Couple chat background"
            subtitle="The chat background will be displayed on both sides' private chat pages."
          />

          <div className="grid grid-cols-3 gap-x-[2.8%] gap-y-3.5">
            {CHAT_BG_ITEMS.map((item) => {
              const isEquipped = draft.chatBgLevel === item.level;
              return (
                <div key={item.level} className="flex flex-col items-center gap-1.5">
                  <button
                    onClick={() => {
                      setDraft((d) => ({ ...d, chatBgLevel: item.level }));
                      onShowToast(`💬 Couple Chat Background Lv.${item.level} selected`);
                    }}
                    className={`relative w-full aspect-[310/446] rounded-[16px] overflow-hidden cursor-pointer transition-all ${
                      isEquipped
                        ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_16px_rgba(255,30,142,0.45)]'
                        : 'hover:brightness-[1.03]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`Couple Chat Background Lv.${item.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                    {isEquipped && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#FF1E8E] text-white flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                  <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">
                    Lv.{item.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================== 8. MICROPHONE EMOJI (Lv.4) ===================== */}
        <div ref={(el) => { sectionRefs.current.micemoji = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Microphone Emoji"
            subtitle="You can use a wider variety of microphone emojis"
          />

          <div className="mx-auto max-w-[330px] flex flex-col items-center gap-2">
            <div className="relative w-full aspect-[804/378] rounded-[18px] overflow-hidden shadow-md border border-white/60">
              <img
                src="/assets/cp_privileges/mic_emoji_panel.jpg"
                alt="Microphone Emoji Pack"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
              {/* Interactive clickable emoji grid matching the 11 heart icons */}
              <div className="absolute inset-0 grid grid-cols-5 grid-rows-3 p-[3%]">
                {MIC_EMOJIS.map((em) => (
                  <button
                    key={em}
                    onClick={() => {
                      setDraft((d) => ({ ...d, micEmojiEnabled: true }));
                      setActiveMicEmojiBurst(em);
                      window.setTimeout(() => setActiveMicEmojiBurst(null), 1300);
                      onShowToast(`❤️ Mic Emoji triggered: ${em}`);
                    }}
                    aria-label={`Test mic emoji ${em}`}
                    className="rounded-lg hover:bg-white/10 active:scale-90 transition-transform cursor-pointer"
                  />
                ))}
              </div>
              <AnimatePresence>
                {activeMicEmojiBurst && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0, y: 12 }}
                    animate={{ scale: 1.25, opacity: 1, y: -14 }}
                    exit={{ scale: 0.8, opacity: 0, y: -28 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center text-3xl drop-shadow-[0_4px_12px_rgba(255,30,142,0.85)]"
                  >
                    {activeMicEmojiBurst}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">Lv.4</span>
          </div>
        </div>

        {/* ===================== 9. NEST LIGHTING EFFECT (Lv.0) ===================== */}
        <div ref={(el) => { sectionRefs.current.lighting = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Nest Lighting Effect"
            subtitle="The nest will feature exquisite lighting effects."
          />

          <div className="mx-auto max-w-[330px] flex flex-col items-center gap-2">
            <button
              onClick={() => {
                setDraft((d) => ({ ...d, nestLightingEnabled: !d.nestLightingEnabled }));
                onShowToast(
                  !draft.nestLightingEnabled
                    ? '✨ Nest Lighting Effect Enabled'
                    : 'Nest Lighting Effect Paused'
                );
              }}
              className={`relative w-full aspect-[804/770] rounded-[20px] overflow-hidden cursor-pointer transition-all ${
                draft.nestLightingEnabled
                  ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_22px_rgba(253,224,71,0.55)]'
                  : 'opacity-80'
              }`}
            >
              <img
                src="/assets/cp_privileges/nest_lighting.jpg"
                alt="Nest Lighting Effect"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
              {draft.nestLightingEnabled && (
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#FF1E8E] text-white text-[10px] font-extrabold shadow flex items-center gap-1">
                  <Check className="w-3 h-3 stroke-[3]" /> Enabled
                </span>
              )}
            </button>
            <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">Lv.0</span>
          </div>
        </div>

        {/* ===================== 10. ROOM ENTRY REMINDER (Lv.0) ===================== */}
        <div ref={(el) => { sectionRefs.current.entry = el; }} className="px-[3.6%]">
          <SectionHeading
            title="room entry reminder"
            subtitle="When entering the room where your CP is, there is a special entry reminder."
          />

          <div className="mx-auto max-w-[330px] flex flex-col items-center gap-2">
            <button
              onClick={() => {
                setDraft((d) => ({ ...d, entryReminderEnabled: !d.entryReminderEnabled }));
                onShowToast(
                  !draft.entryReminderEnabled
                    ? '🚪 CP Room Entry Reminder Enabled'
                    : 'CP Room Entry Reminder Paused'
                );
              }}
              className={`relative w-full aspect-[804/495] rounded-[20px] overflow-hidden cursor-pointer transition-all ${
                draft.entryReminderEnabled
                  ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_18px_rgba(168,85,247,0.5)]'
                  : 'opacity-80'
              }`}
            >
              <img
                src="/assets/cp_privileges/entry_reminder.jpg"
                alt="CP Room Entry Reminder"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
              {draft.entryReminderEnabled && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FF1E8E] text-white text-[10px] font-extrabold shadow flex items-center gap-1">
                  <Check className="w-3 h-3 stroke-[3]" /> Enabled
                </span>
              )}
            </button>
            <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">Lv.0</span>
          </div>
        </div>

        {/* ===================== 11. GIFT FLOATING SCREEN (LOW / MED / HIGH) ===================== */}
        <div ref={(el) => { sectionRefs.current.floating = el; }} className="px-[3.6%]">
          <SectionHeading
            title="Gift floating screen"
            subtitle="Sending gifts to reach a certain amount will unlock exquisite floating screen effects, with three styles available: high, medium, and low, depending on the amount of the gift sent in a single instance."
          />

          <div className="mx-auto max-w-[330px] space-y-3">
            {(
              [
                { key: 'low', label: 'Low', img: '/assets/cp_privileges/gift_float_low.jpg' },
                { key: 'medium', label: 'Medium', img: '/assets/cp_privileges/gift_float_med.jpg' },
                { key: 'high', label: 'High', img: '/assets/cp_privileges/gift_float_high.jpg' },
              ] as const
            ).map((tier) => {
              const isSelected = draft.giftFloatTier === tier.key;
              return (
                <button
                  key={tier.key}
                  onClick={() => {
                    setDraft((d) => ({ ...d, giftFloatTier: tier.key }));
                    onShowToast(`🎁 Gift Floating Screen (${tier.label}) active`);
                  }}
                  className={`relative w-full aspect-[804/376] rounded-[18px] overflow-hidden cursor-pointer transition-all block ${
                    isSelected
                      ? 'ring-2 ring-[#FF1E8E] shadow-[0_0_18px_rgba(255,30,142,0.5)]'
                      : 'hover:brightness-[1.04]'
                  }`}
                >
                  <img
                    src={tier.img}
                    alt={`Gift Floating Screen ${tier.label}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                  {isSelected && (
                    <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FF1E8E] text-white text-[10px] font-extrabold shadow flex items-center gap-1">
                      <Check className="w-3 h-3 stroke-[3]" /> {tier.label}
                    </span>
                  )}
                </button>
              );
            })}
            <p className="text-center text-xs sm:text-[13px] font-semibold text-[#DE1D73]">Lv.0</p>
          </div>
        </div>

        {/* ===================== 12. ROOM GIFT TIPS (Lv.0) ===================== */}
        <div ref={(el) => { sectionRefs.current.tips = el; }} className="px-[3.6%] pb-4">
          <SectionHeading
            title="Room gift tips"
            subtitle="Exclusive golden wishing-bottle & VIP banner tip displayed inside active rooms when sending gifts."
          />

          <div className="mx-auto max-w-[330px] flex flex-col items-center gap-2">
            <button
              onClick={() => {
                setDraft((d) => ({ ...d, roomGiftTipsEnabled: !d.roomGiftTipsEnabled }));
                onShowToast(
                  !draft.roomGiftTipsEnabled
                    ? '🪄 Room Gift Tips Enabled'
                    : 'Room Gift Tips Paused'
                );
              }}
              className={`relative w-full rounded-[18px] bg-[#0B061F] p-3.5 overflow-hidden cursor-pointer transition-all border ${
                draft.roomGiftTipsEnabled
                  ? 'border-[#FF1E8E] ring-2 ring-[#FF1E8E] shadow-[0_0_18px_rgba(255,30,142,0.45)]'
                  : 'border-white/20 opacity-85'
              }`}
            >
              <img
                src="/assets/cp_privileges/room_gift_tips_banner.jpg"
                alt="Room gift tips preview"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-xl object-contain block"
              />
              {draft.roomGiftTipsEnabled && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FF1E8E] text-white text-[10px] font-extrabold shadow flex items-center gap-1">
                  <Check className="w-3 h-3 stroke-[3]" /> Enabled
                </span>
              )}
            </button>
            <span className="text-xs sm:text-[13px] font-semibold text-[#DE1D73]">Lv.0</span>
          </div>
        </div>
      </div>

      {/* ===================== STICKY TOP BACK BAR FOR LONG SCROLL ===================== */}
      <div className="fixed top-2 left-1/2 -translate-x-1/2 w-full max-w-[480px] px-3 pointer-events-none z-40 flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label="Back"
          className="pointer-events-auto w-9 h-9 rounded-full bg-black/25 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/40 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setRulesOpen(true)}
          aria-label="Rules"
          className="pointer-events-auto w-9 h-9 rounded-full bg-black/25 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/40 cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* ===================== STICKY BOTTOM APPLY RELATIONSHIP & SCROLL UP ===================== */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-[480px] px-8 z-50 flex items-center justify-center pointer-events-none">
        <button
          onClick={handleApply}
          className="pointer-events-auto w-full max-w-[350px] min-h-[48px] rounded-full bg-gradient-to-r from-[#FF178B] via-[#FF2896] to-[#FF178B] text-white font-bold text-base tracking-wide shadow-[0_8px_24px_rgba(255,23,139,0.5),inset_0_1px_1px_rgba(255,255,255,0.45)] active:scale-[0.97] transition-transform cursor-pointer"
        >
          Apply Relationship
        </button>

        {/* Floating Golden-Rose Scroll-to-Top Arrow */}
        <button
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="pointer-events-auto absolute right-4 -top-11 w-11 h-11 rounded-full bg-gradient-to-b from-[#FF99C8] via-[#FF5CA8] to-[#FF3D8E] border-[2.5px] border-[#FDE68A] shadow-[0_6px_18px_rgba(225,29,116,0.45)] flex items-center justify-center text-white active:scale-90 transition-transform cursor-pointer"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.6]" />
        </button>
      </div>

      {/* ===================== ANIMATED PREVIEW MODAL ===================== */}
      <AnimatePresence>
        {previewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewModal(null)}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#FFF1F5] to-[#FBD5E2] border-2 border-white p-5 space-y-4 text-center shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF1E8E] text-white text-[11px] font-extrabold flex items-center gap-1">
                  <Play className="w-3 h-3 fill-white" /> Live Preview · {previewModal.levelLabel}
                </span>
                <button
                  onClick={() => setPreviewModal(null)}
                  className="w-8 h-8 rounded-full bg-black/10 text-[#C8186A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h4 className="text-base font-extrabold text-[#C8186A]">{previewModal.title}</h4>

              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="rounded-2xl overflow-hidden border-2 border-white shadow-[0_8px_24px_rgba(225,29,116,0.25)]"
              >
                <img
                  src={previewModal.image}
                  alt={previewModal.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain block"
                />
              </motion.div>

              <p className="text-xs text-[#9D174D] font-medium leading-relaxed">
                {previewModal.description}
              </p>

              <button
                onClick={() => {
                  setPreviewModal(null);
                  handleApply();
                }}
                className="w-full min-h-[44px] rounded-full bg-gradient-to-r from-[#FF178B] to-[#FF3B9A] text-white font-bold text-sm shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Heart className="w-4 h-4 fill-white" />
                Activate & Apply for {userName}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== RELATIONSHIP RULES MODAL (?) ===================== */}
      <AnimatePresence>
        {rulesOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRulesOpen(false)}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#FFF1F5] to-[#FBD5E2] border-2 border-white p-5 space-y-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-base font-extrabold text-[#C8186A] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF1E8E]" />
                  Relationship Privileges Guide
                </h4>
                <button
                  onClick={() => setRulesOpen(false)}
                  className="w-8 h-8 rounded-full bg-black/10 text-[#C8186A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-xs text-[#9D174D] leading-relaxed">
                <p>
                  • Relationship levels are <strong>valid indefinitely</strong> and never expire once unlocked.
                </p>
                <p>
                  • Switch between <strong>CP</strong> and <strong>BestFriend</strong> at the top to configure and apply frames, mic effects, rings, nest stages, level tags, and couple chat wallpapers.
                </p>
                <p>
                  • All 12 privilege categories are enabled and sync straight into My CP Palace, Private Chat, and Active Voice Rooms when you tap <strong>Apply Relationship</strong>.
                </p>
              </div>
              <button
                onClick={() => setRulesOpen(false)}
                className="w-full min-h-[42px] rounded-full bg-gradient-to-r from-[#FF178B] to-[#FF3B9A] text-white font-bold text-sm cursor-pointer"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
