import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Plus,
  SquarePen,
  Star,
  Users,
} from 'lucide-react';
import { BackpackItem } from '../data/backpackData';
import { getEffectiveUserFrameConfig } from '../data/officialPanelData';
import { CUSTOM_FRAMES_UPDATED_EVENT } from '../data/customFramesData';
import {
  RECEIVED_GIFTS_UPDATED_EVENT,
  getReceivedGifts,
  resetReceivedGifts,
} from '../data/receivedGiftsData';
import { ProfileSettingsData } from './MeInnerPages';
import {
  AnimatedVipAvatarFrame,
  VipStyledUserName,
  VipTitleBadge,
} from './VipCenterView';
import {
  AnimatedSvipAvatarFrame,
  SvipNameplateBadge,
  SvipShieldBadge,
} from './SvipClubView';
import {
  AnimatedOfficialBadge,
  OFFICIAL_ACCOUNT_BADGES,
} from './Real3DMedals';
import {
  GenderCircleBadge,
  GrantedRolePills,
  ReceivingLevelRocketBadge,
  SupportLevelRocketBadge,
} from './ProfileLevelBadges';
import { SculptedBackpackFrame } from './BackpackArtwork';
import {
  STATS_UPDATED_EVENT,
  getProfileStats,
  recordProfileVisitor,
} from '../data/profileStatsData';
import { getCpLevelFromIntimacy, loadCpState } from '../data/cpSystemData';

export interface FullProfileTarget {
  id: string;
  name: string;
  displayName: string;
  avatar: string;
  countryFlag: string;
  countryName?: string;
  gender: 'male' | 'female';
  birthday?: string;
  wealthLv: number;
  charmLv: number;
  vipTier: number;
  svipLevel: number;
  isSelf: boolean;
  isOwner: boolean;
  roles: {
    bd: boolean;
    admin: boolean;
    superAdmin: boolean;
    rechargeAgency: boolean;
  };
  roomName: string;
  bio: string;
  followers: number;
  following: number;
  visitors?: number;
  giftsReceived: number;
  familyName: string;
  cpPartner?: {
    name: string;
    avatar: string;
    level: number;
  } | null;
  seatNumber: number;
}

interface CountryOption {
  flag: string;
  name: string;
}

const COUNTRY_OPTIONS: CountryOption[] = [
  { flag: '🇲🇦', name: 'Morocco' },
  { flag: '🇺🇸', name: 'United States' },
  { flag: '🇸🇦', name: 'Saudi Arabia' },
  { flag: '🇪🇬', name: 'Egypt' },
  { flag: '🇦🇪', name: 'UAE' },
  { flag: '🇩🇿', name: 'Algeria' },
  { flag: '🇹🇳', name: 'Tunisia' },
  { flag: '🇮🇶', name: 'Iraq' },
  { flag: '🇯🇴', name: 'Jordan' },
  { flag: '🇰🇼', name: 'Kuwait' },
  { flag: '🇫🇷', name: 'France' },
  { flag: '🇬🇧', name: 'United Kingdom' },
  { flag: '🇩🇪', name: 'Germany' },
  { flag: '🇪🇸', name: 'Spain' },
  { flag: '🇹🇷', name: 'Turkey' },
];

function getCountryNameByFlag(flag: string): string {
  return COUNTRY_OPTIONS.find((c) => c.flag === flag)?.name ?? 'Morocco';
}

function formatBirthdayDisplay(raw?: string): string {
  if (!raw) return '1997/10/31';
  return raw.replace(/-/g, '/');
}

function formatBirthdayInput(raw?: string): string {
  if (!raw) return '1997-10-31';
  return raw.replace(/\//g, '-');
}

function renderStars(count: number) {
  const clamped = Math.max(1, Math.min(5, count));
  return (
    <div className="flex items-center justify-center gap-0.5 mt-1">
      {Array.from({ length: clamped }).map((_, idx) => (
        <Star
          key={idx}
          className="w-2.5 h-2.5 fill-[#FBBF24] text-[#D97706]"
        />
      ))}
    </div>
  );
}

interface FullProfileModalProps {
  target: FullProfileTarget | null;
  onClose: () => void;
  viewerId?: string;
  profile: ProfileSettingsData;
  onUpdateProfile: (next: ProfileSettingsData) => void;
  backpackItems: BackpackItem[];
  equippedBackpackFrame?: BackpackItem;
  isFollowed: boolean;
  onToggleFollow: () => void;
  onSendGift: () => void;
  onOpenMessages: () => void;
  onOpenCpPalace?: () => void;
  onShowToast: (message: string) => void;
  onTargetUpdated?: (patch: Partial<FullProfileTarget>) => void;
  liveWealthLv?: number;
  liveCharmLv?: number;
  liveVipTier?: number;
  liveSvipLevel?: number;
}

export const FullProfileModal: React.FC<FullProfileModalProps> = ({
  target,
  onClose,
  viewerId,
  profile,
  onUpdateProfile,
  backpackItems,
  equippedBackpackFrame,
  isFollowed,
  onToggleFollow,
  onSendGift,
  onOpenMessages,
  onOpenCpPalace,
  onShowToast,
  onTargetUpdated,
  liveWealthLv,
  liveCharmLv,
  liveVipTier,
  liveSvipLevel,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);
  const [showGifts, setShowGifts] = useState(true);
  const [cpInfoOpen, setCpInfoOpen] = useState(false);

  // Edit Profile form states (owner only)
  const [editName, setEditName] = useState('');
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  const [editBirthday, setEditBirthday] = useState('1997-10-31');
  const [editCountryFlag, setEditCountryFlag] = useState('🇲🇦');
  const [editBio, setEditBio] = useState('');
  const [editAvatarPreview, setEditAvatarPreview] = useState('');
  const [editAvatarMode, setEditAvatarMode] = useState<'static' | 'animated'>('static');
  const [editProfileBg, setEditProfileBg] = useState('');
  const [, setStatsRevision] = useState(0);
  const [framesVersion, setFramesVersion] = useState(0);
  const [, setGiftsRevision] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const staticAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const animatedAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const profileBgInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onStatsUpdated = () => setStatsRevision((n) => n + 1);
    window.addEventListener(STATS_UPDATED_EVENT, onStatsUpdated);
    return () => window.removeEventListener(STATS_UPDATED_EVENT, onStatsUpdated);
  }, []);

  useEffect(() => {
    const onGiftsUpdated = () => setGiftsRevision((n) => n + 1);
    window.addEventListener(RECEIVED_GIFTS_UPDATED_EVENT, onGiftsUpdated);
    return () => window.removeEventListener(RECEIVED_GIFTS_UPDATED_EVENT, onGiftsUpdated);
  }, []);

  useEffect(() => {
    const sync = () => setFramesVersion((v) => v + 1);
    window.addEventListener(CUSTOM_FRAMES_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CUSTOM_FRAMES_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    setScrolled(false);
    setEditOpen(false);
    setAvatarSheetOpen(false);
    setCpInfoOpen(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    if (target && !target.isSelf && viewerId && viewerId !== target.id) {
      recordProfileVisitor(target.id, viewerId, target.isOwner || target.id === '10000');
    }
  }, [target?.id, target?.isSelf, target?.isOwner, viewerId]);

  if (!target) return null;

  const isMe = target.isSelf;
  const displayName = isMe ? profile.name || target.name : target.name;
  const displayBio = isMe
    ? profile.bio || target.bio || 'We are masters above your sovereignty'
    : target.bio || 'VIP Member';
  const displayFlag = isMe ? profile.countryFlag || target.countryFlag || '🇲🇦' : target.countryFlag;
  const displayCountryName = isMe
    ? profile.countryName || getCountryNameByFlag(displayFlag)
    : target.countryName || getCountryNameByFlag(displayFlag);
  const displayGender: 'male' | 'female' = isMe
    ? profile.gender === 'female'
      ? 'female'
      : 'male'
    : target.gender;
  const displayAvatar = isMe && profile.customAvatarUrl ? profile.customAvatarUrl : target.avatar;
  const effectiveSvipLevel = isMe
    ? liveSvipLevel !== undefined
      ? liveSvipLevel
      : Math.max(target.svipLevel, profile.activeSvipTier ?? 0)
    : target.svipLevel;
  const effectiveVipTier = isMe
    ? liveVipTier !== undefined
      ? liveVipTier
      : Math.max(target.vipTier, profile.activeVipTier ?? 0)
    : target.vipTier;
  const effectiveWealthLv = isMe && liveWealthLv !== undefined ? liveWealthLv : target.wealthLv;
  const effectiveCharmLv = isMe && liveCharmLv !== undefined ? liveCharmLv : target.charmLv;
  const unifiedStats = getProfileStats(target.id, target.isOwner || target.id === '10000');
  const liveCpState = isMe ? loadCpState() : null;
  const effectiveCpPartner = isMe
    ? liveCpState?.hasCp && liveCpState.partnerName
      ? {
          name: liveCpState.partnerName,
          avatar: liveCpState.partnerAvatar || '',
          level: getCpLevelFromIntimacy(liveCpState.intimacy),
        }
      : null
    : target.cpPartner ?? null;
  const customHeroBg = isMe ? profile.profileBackgroundUrl : undefined;

  const userPhotos = isMe ? profile.photos ?? [] : [];
  const ownedVehicles = backpackItems.filter(
    (it) => it.category === 'car' && it.owned && !it.expired
  );
  const ownedFrames = backpackItems.filter(
    (it) => it.category === 'frame' && it.owned && !it.expired
  );
  const ownedEntries = backpackItems.filter(
    (it) => it.category === 'entrance' && it.owned && !it.expired
  );
  const receivedGifts = getReceivedGifts(target.id);
  const receivedGiftsTotal = receivedGifts.reduce((sum, g) => sum + g.count, 0);
  const badgeShowcase = OFFICIAL_ACCOUNT_BADGES.slice(
    0,
    isMe ? OFFICIAL_ACCOUNT_BADGES.length : 7
  );

  const openEditProfile = () => {
    if (!isMe) return;
    setEditName(profile.name || target.name);
    setEditGender(profile.gender === 'female' ? 'female' : 'male');
    setEditBirthday(formatBirthdayInput(profile.birthday || target.birthday));
    setEditCountryFlag(profile.countryFlag || target.countryFlag || '🇲🇦');
    setEditBio(profile.bio || target.bio || '');
    setEditAvatarPreview(displayAvatar);
    setEditAvatarMode(profile.avatarMode ?? 'static');
    setEditProfileBg(profile.profileBackgroundUrl ?? '');
    setEditOpen(true);
  };

  const handleSaveEditProfile = () => {
    const trimmedName = editName.trim() || profile.name || target.name;
    const trimmedBio = editBio.slice(0, 220);
    const chosenCountryName = getCountryNameByFlag(editCountryFlag);
    const formattedBirthday = formatBirthdayDisplay(editBirthday);

    const nextProfile: ProfileSettingsData = {
      ...profile,
      name: trimmedName,
      gender: editGender,
      birthday: formattedBirthday,
      countryFlag: editCountryFlag,
      countryName: chosenCountryName,
      bio: trimmedBio,
      avatarMode: editAvatarMode,
      profileBackgroundUrl: editProfileBg || undefined,
      ...(editAvatarPreview && editAvatarPreview !== displayAvatar
        ? { avatarType: 'custom' as const, customAvatarUrl: editAvatarPreview }
        : {}),
    };

    onUpdateProfile(nextProfile);
    onTargetUpdated?.({
      name: trimmedName,
      displayName: trimmedName,
      gender: editGender,
      birthday: formattedBirthday,
      countryFlag: editCountryFlag,
      countryName: chosenCountryName,
      bio: trimmedBio,
      avatar:
        editAvatarPreview && editAvatarPreview !== displayAvatar
          ? editAvatarPreview
          : target.avatar,
    });
    setEditOpen(false);
    onShowToast('✓ Profile updated');
  };

  const handleFileToDataUrl = (file: File, onLoaded: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleChooseAvatarType = (type: 'static' | 'animated') => {
    if (type === 'animated' && effectiveSvipLevel < 6) {
      onShowToast('SVIP6 required for Animated Avatar');
      return;
    }
    setAvatarSheetOpen(false);
    if (type === 'static') {
      staticAvatarInputRef.current?.click();
    } else {
      animatedAvatarInputRef.current?.click();
    }
  };

  const initialLetter = (displayName || 'U').trim().charAt(0).toUpperCase();
  const fullRoleFrame =
    framesVersion >= 0
      ? getEffectiveUserFrameConfig({
          id: target.id,
          isOwner: target.isOwner || target.id === '10000',
          roles: target.roles,
        })
      : null;
  const hasGoldRole =
    target.isOwner || target.id === '10000' || target.roles.superAdmin || target.roles.admin;

  const renderHeroAvatar = () => {
    const imgEl = (
      <img
        src={displayAvatar}
        alt={displayName}
        referrerPolicy="no-referrer"
        className="w-full h-full rounded-full object-cover"
      />
    );

    if (isMe) {
      if (equippedBackpackFrame) {
        if (equippedBackpackFrame.id === 'svip-pack-frame') {
          return (
            <AnimatedSvipAvatarFrame tierLevel={effectiveSvipLevel || 1} size={96}>
              {imgEl}
            </AnimatedSvipAvatarFrame>
          );
        }
        if (equippedBackpackFrame.id === 'vip-pack-frame') {
          return (
            <AnimatedVipAvatarFrame tierLevel={effectiveVipTier || 1} size={96}>
              {imgEl}
            </AnimatedVipAvatarFrame>
          );
        }
        return (
          <SculptedBackpackFrame
            variant={equippedBackpackFrame.visualVariant}
            image={equippedBackpackFrame.image}
            videoUrl={equippedBackpackFrame.videoUrl}
            videoLoopEnd={equippedBackpackFrame.videoLoopEnd}
            chromaMode={equippedBackpackFrame.chromaMode}
            frameLabel={equippedBackpackFrame.frameLabel}
            frameLabelBottomPct={equippedBackpackFrame.frameLabelBottomPct}
            size={102}
          >
            {imgEl}
          </SculptedBackpackFrame>
        );
      }

      return (
        <div className="w-[82px] h-[82px] rounded-full overflow-hidden border-[3px] border-white/75 shadow-lg bg-[#9E2A06] flex items-center justify-center">
          {imgEl}
        </div>
      );
    }

    if (fullRoleFrame) {
      return (
        <SculptedBackpackFrame
          variant={fullRoleFrame.visualVariant}
          videoUrl={fullRoleFrame.videoUrl}
          chromaMode={fullRoleFrame.chromaMode}
          frameLabel={fullRoleFrame.frameLabel}
          frameLabelBottomPct={fullRoleFrame.labelBottomPct}
          size={102}
        >
          {imgEl}
        </SculptedBackpackFrame>
      );
    }

    if (effectiveSvipLevel > 0) {
      return (
        <AnimatedSvipAvatarFrame tierLevel={effectiveSvipLevel} size={92}>
          {imgEl}
        </AnimatedSvipAvatarFrame>
      );
    }

    if (effectiveVipTier > 0) {
      return (
        <AnimatedVipAvatarFrame tierLevel={effectiveVipTier} size={92}>
          {imgEl}
        </AnimatedVipAvatarFrame>
      );
    }

    return (
      <div className="w-[82px] h-[82px] rounded-full overflow-hidden border-[3px] border-white/75 shadow-lg bg-[#9E2A06] flex items-center justify-center">
        {imgEl}
      </div>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        key={`full-profile-${target.id}`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[105] bg-white text-slate-900 overflow-hidden flex flex-col"
      >
        {/* Scrollable Full Profile View */}
        <div
          ref={scrollContainerRef}
          onScroll={(e) => {
            setScrolled(e.currentTarget.scrollTop > 130);
          }}
          className="flex-1 min-h-0 overflow-y-auto bg-white"
        >
          <div className="max-w-md mx-auto min-h-full flex flex-col bg-white">
            {/* Sticky Top Nav Bar (transitions cleanly from transparent to white on scroll, like screenshots WA0014 -> WA0011) */}
            <div
              className={`sticky top-0 z-30 flex items-center justify-between px-3.5 py-2.5 transition-colors duration-200 ${
                scrolled
                  ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 text-slate-900'
                  : 'bg-transparent text-white'
              }`}
              style={{ marginBottom: '-48px' }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                  scrolled
                    ? 'hover:bg-slate-100 text-slate-800'
                    : 'bg-black/20 hover:bg-black/35 text-white'
                }`}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {scrolled ? (
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <span className="text-sm font-extrabold text-slate-900 truncate max-w-[165px]">
                    {displayName} {displayFlag}
                  </span>
                </div>
              ) : (
                <div />
              )}

              {/* Edit Profile Button: ONLY visible to the account owner (isMe) */}
              {isMe ? (
                <button
                  type="button"
                  onClick={openEditProfile}
                  aria-label="Edit Profile"
                  title="Edit Profile"
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    scrolled
                      ? 'hover:bg-slate-100 text-slate-800'
                      : 'bg-black/20 hover:bg-black/35 text-white'
                  }`}
                >
                  <SquarePen className="w-5 h-5" />
                </button>
              ) : (
                <div className="w-9 h-9" />
              )}
            </div>

            {/* Hero Header Banner — clean solid #5a1a1a unless user uploads a custom cover in Settings */}
            <div
              className="relative overflow-hidden text-white pt-14 pb-5 px-4"
              style={{ backgroundColor: '#5a1a1a' }}
            >
              {customHeroBg && (
                <>
                  <img
                    src={customHeroBg}
                    alt="Profile Background"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/40" />
                </>
              )}

              <div className="relative z-10 space-y-3">
                {/* Avatar */}
                <div className="flex items-center justify-between gap-3">
                  <div className="shrink-0">{renderHeroAvatar()}</div>
                </div>

                {/* Name + Flag + Gender */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h1 className="text-xl font-black tracking-tight drop-shadow">
                      {hasGoldRole || effectiveVipTier > 0 ? (
                        <VipStyledUserName
                          name={displayName}
                          vipLevel={effectiveVipTier}
                          svipLevel={effectiveSvipLevel}
                          isGoldRole={hasGoldRole}
                        />
                      ) : (
                        displayName
                      )}
                    </h1>
                    {displayFlag && (
                      <span
                        className="text-lg leading-none"
                        title={displayCountryName}
                        aria-label={displayCountryName}
                      >
                        {displayFlag}
                      </span>
                    )}
                    <GenderCircleBadge gender={displayGender} />
                  </div>

                  {/* VIP / Levels x2 / ID + Copy */}
                  <div dir="ltr" className="flex items-center gap-1.5 flex-wrap text-xs">
                    {effectiveSvipLevel > 0 ? (
                      <>
                        <SvipNameplateBadge level={effectiveSvipLevel} height={20} />
                        <SvipShieldBadge level={effectiveSvipLevel} size={22} />
                      </>
                    ) : (
                      effectiveVipTier > 0 && (
                        <VipTitleBadge tierLevel={effectiveVipTier} size="sm" />
                      )
                    )}
                    <SupportLevelRocketBadge level={effectiveWealthLv} />
                    <ReceivingLevelRocketBadge level={effectiveCharmLv} />
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-white/95">
                      <span>ID: {fullRoleFrame?.specialId || target.id}</span>
                      {fullRoleFrame?.specialId && (
                        <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#F5C518] to-[#D97706] text-[#04241C] text-[9px] font-black leading-none">
                          VIP ID
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label="Copy ID"
                        onClick={() => {
                          const idToCopy = String(fullRoleFrame?.specialId || target.id);
                          navigator.clipboard?.writeText(idToCopy).catch(() => {});
                          onShowToast(`ID ${idToCopy} copied!`);
                        }}
                        className="p-0.5 rounded hover:bg-white/15 text-white/85 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  </div>

                  {/* Role Badges: Super / Admin / PD / Agency / Recharge */}
                  <GrantedRolePills
                    className="justify-start pt-0.5"
                    isOfficial={target.isOwner}
                    isSuperAdmin={target.roles.superAdmin}
                    isAdmin={target.roles.admin}
                    isRechargeAgency={target.roles.rechargeAgency}
                    isBD={target.roles.bd}
                  />

                  {/* Official Badges Showcase Row */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pt-1 no-scrollbar">
                    {badgeShowcase.map((b) => (
                      <div key={b.id} className="shrink-0">
                        <AnimatedOfficialBadge badge={b} size={40} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* White Rounded Content Sheet */}
            <div className="relative -mt-3 rounded-t-3xl bg-white px-4 pt-4 pb-24 space-y-5 flex-1">
              {/* Following | Fans | Visitors — unified single source of truth */}
              <div className="flex items-center gap-3 text-sm">
                <span className="text-slate-500 font-medium">
                  Following <strong className="text-slate-900 font-black ml-0.5 tabular-nums">{unifiedStats.following}</strong>
                </span>
                <span className="h-3.5 w-px bg-slate-200" />
                <span className="text-slate-500 font-medium">
                  Fans <strong className="text-slate-900 font-black ml-0.5 tabular-nums">{unifiedStats.fans}</strong>
                </span>
                <span className="h-3.5 w-px bg-slate-200" />
                <span className="text-slate-500 font-medium">
                  Visitors <strong className="text-slate-900 font-black ml-0.5 tabular-nums">{unifiedStats.visitors}</strong>
                </span>
              </div>

              {/* Bio */}
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {displayBio}
              </p>

              {/* Family Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Family</h3>
                {target.familyName ? (
                  <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#2D1A07] via-[#59340B] to-[#2D1A07] px-4 py-3.5 flex items-center gap-3 shadow-md">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#FFE999] to-[#B45309] p-0.5 shrink-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-[10px] bg-[#1F1205] flex items-center justify-center text-[#FFD700]">
                        <Users className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-[#FFE999] truncate">
                        {target.familyName}
                      </p>
                      <p className="text-[11px] font-semibold text-white/75">
                        Verified Voice Family
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-2xl border-2 border-slate-300 bg-gradient-to-r from-[#7F848A] via-[#A8ADB3] to-[#7F848A] px-4 py-4 flex items-center gap-3.5 shadow-inner">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-slate-200 to-slate-500 border-2 border-white/80 flex items-center justify-center shadow shrink-0">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-sm font-semibold text-white drop-shadow-sm">
                      This user hasn&apos;t joined a family yet.
                    </p>
                  </div>
                )}
              </section>

              {/* CP Section */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900">CP</h3>
                  <button
                    type="button"
                    aria-label="CP Info"
                    onClick={() => setCpInfoOpen((v) => !v)}
                    className="text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    <HelpCircle className="w-5 h-5" />
                  </button>
                </div>

                {cpInfoOpen && (
                  <div className="rounded-xl bg-pink-50 border border-pink-200 px-3 py-2 text-xs text-pink-900 font-medium">
                    Send CP gifts together to form a bond and unlock CP levels &amp; exclusive palace privileges.
                  </div>
                )}

                <div
                  role={onOpenCpPalace ? 'button' : undefined}
                  tabIndex={onOpenCpPalace ? 0 : undefined}
                  onClick={() => onOpenCpPalace?.()}
                  onKeyDown={(e) => {
                    if (onOpenCpPalace && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onOpenCpPalace();
                    }
                  }}
                  className={`relative overflow-hidden rounded-2xl border-2 border-[#FDA4AF] bg-gradient-to-r from-[#FF4F8B] via-[#FF6FA5] to-[#FF9FC4] px-4 pt-6 pb-4 shadow-[0_8px_22px_rgba(255,79,139,0.28)] ${
                    onOpenCpPalace ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
                  }`}
                >
                  {/* Top Lv badge */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 px-5 py-0.5 rounded-b-xl bg-gradient-to-b from-[#FDE68A] to-[#F59E0B] text-white text-xs font-black shadow">
                    Lv.{effectiveCpPartner?.level ?? 0}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {/* Left user */}
                    <div className="flex flex-col items-center gap-1.5 w-[34%]">
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md bg-[#1A1A2E]">
                        <img
                          src={displayAvatar}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs font-bold text-white truncate max-w-full drop-shadow">
                        {displayName}
                      </span>
                    </div>

                    {/* Center heartbeat + crystal heart */}
                    <div className="flex items-center justify-center flex-1 gap-1">
                      <span className="h-[2px] flex-1 bg-white/80 rounded-full" />
                      <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FFE4E6] via-[#FB7185] to-[#E11D48] border-2 border-[#FDE68A] flex items-center justify-center shadow-[0_0_18px_rgba(255,255,255,0.65)] shrink-0">
                        <Heart className="w-6 h-6 text-white fill-white" />
                      </div>
                      <span className="h-[2px] flex-1 bg-white/80 rounded-full" />
                    </div>

                    {/* Right partner or empty slot */}
                    {effectiveCpPartner ? (
                      <div className="flex flex-col items-center gap-1.5 w-[34%]">
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md bg-pink-200 flex items-center justify-center">
                          {effectiveCpPartner.avatar ? (
                            <img
                              src={effectiveCpPartner.avatar}
                              alt={effectiveCpPartner.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-lg font-black text-[#BE185D]">
                              {effectiveCpPartner.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold text-white truncate max-w-full drop-shadow">
                          {effectiveCpPartner.name}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCpPalace?.();
                        }}
                        className="flex flex-col items-center gap-1.5 w-[34%] cursor-pointer active:scale-95 transition-transform"
                      >
                        <div className="w-14 h-14 rounded-full border-2 border-dashed border-white/90 bg-white/75 flex items-center justify-center shadow-inner">
                          <Plus className="w-6 h-6 text-[#FF4F8B]" />
                        </div>
                        <span className="text-[11px] font-bold text-white text-center leading-tight drop-shadow">
                          You don&apos;t have a CP yet.
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Photos Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Photos</h3>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    handleFileToDataUrl(file, (url) => {
                      const nextPhotos = [...(profile.photos ?? []), url].slice(-9);
                      onUpdateProfile({ ...profile, photos: nextPhotos });
                      onShowToast('✓ Photo added');
                    });
                    e.target.value = '';
                  }}
                />
                <div className="grid grid-cols-4 gap-2">
                  {userPhotos.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 24)}-${idx}`}
                      className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                    >
                      <img
                        src={src}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {isMe && (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      aria-label="Add Photo"
                      className="aspect-square rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-400 cursor-pointer transition-colors"
                    >
                      <Plus className="w-7 h-7" />
                    </button>
                  )}
                  {!isMe && userPhotos.length === 0 && (
                    <p className="col-span-4 text-xs text-slate-400 font-medium">
                      No photos uploaded yet.
                    </p>
                  )}
                </div>
              </section>

              {/* Vehicles Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Vehicles</h3>
                {ownedVehicles.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2.5">
                    {ownedVehicles.slice(0, 8).map((v, idx) => (
                      <div key={v.id} className="flex flex-col items-center text-center">
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-900 border border-amber-300/60 shadow-sm flex items-center justify-center">
                          {v.image ? (
                            <img
                              src={v.image}
                              alt={v.name}
                              className="w-full h-full object-cover"
                            />
                          ) : v.videoUrl ? (
                            <video
                              src={v.videoUrl}
                              muted
                              loop
                              playsInline
                              autoPlay
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl">🏎️</span>
                          )}
                        </div>
                        {renderStars(Math.min(5, 3 + (idx % 3)))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium">No vehicles yet.</p>
                )}
              </section>

              {/* Frames Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Frames</h3>
                {ownedFrames.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2.5">
                    {ownedFrames.slice(0, 8).map((f, idx) => (
                      <div key={f.id} className="flex flex-col items-center text-center">
                        <div className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1 overflow-hidden">
                          {f.image ? (
                            <img
                              src={f.image}
                              alt={f.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <SculptedBackpackFrame
                              variant={f.visualVariant}
                              videoUrl={f.videoUrl}
                              videoLoopEnd={f.videoLoopEnd}
                              chromaMode={f.chromaMode}
                              frameLabel={f.frameLabel}
                              frameLabelBottomPct={f.frameLabelBottomPct}
                              size={52}
                            >
                              <div className="w-full h-full rounded-full bg-slate-200" />
                            </SculptedBackpackFrame>
                          )}
                        </div>
                        {renderStars(Math.max(1, 4 - idx))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium">No frames yet.</p>
                )}
              </section>

              {/* Entrances Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Entrances</h3>
                {ownedEntries.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2.5">
                    {ownedEntries.slice(0, 8).map((e) => (
                      <div key={e.id} className="flex flex-col items-center text-center">
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-900 border border-amber-300/50 flex items-center justify-center">
                          {e.image ? (
                            <img
                              src={e.image}
                              alt={e.name}
                              className="w-full h-full object-cover"
                            />
                          ) : e.videoUrl ? (
                            <video
                              src={e.videoUrl}
                              muted
                              loop
                              playsInline
                              autoPlay
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl">✨</span>
                          )}
                        </div>
                        {renderStars(4)}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 font-medium">No entrances yet.</p>
                )}
              </section>

              {/* Badges Section */}
              <section className="space-y-2.5">
                <h3 className="text-base font-black text-slate-900">Badges</h3>
                <div className="grid grid-cols-4 gap-3">
                  {badgeShowcase.map((b, idx) => (
                    <div key={b.id} className="flex flex-col items-center text-center">
                      <AnimatedOfficialBadge badge={b} size={56} />
                      {renderStars(idx % 3 === 0 ? 5 : idx % 2 === 0 ? 4 : 1)}
                    </div>
                  ))}
                </div>
              </section>

              {/* Gifts Section — Real received gifts only (starts empty at 0) */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900">
                    Gifts{' '}
                    <span className="text-xs font-bold text-slate-400 tabular-nums">
                      ({receivedGiftsTotal})
                    </span>
                  </h3>
                  <div className="flex items-center gap-2">
                    {isMe && receivedGifts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          resetReceivedGifts(target.id);
                          onShowToast('تم مسح الهدايا — 0');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black cursor-pointer active:scale-95 transition-transform"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={showGifts ? 'Hide gifts' : 'Show gifts'}
                      onClick={() => setShowGifts((v) => !v)}
                      className="text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      {showGifts ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {showGifts ? (
                  receivedGifts.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2.5">
                      {receivedGifts.map((g) => (
                        <div
                          key={g.id}
                          className="relative rounded-xl bg-slate-50 border border-slate-200 p-2 flex flex-col items-center gap-1"
                        >
                          <span className="absolute -top-1.5 -left-1.5 min-w-[22px] h-[22px] px-1 rounded-full bg-[#F5C518] text-[#1A1200] text-[10px] font-black flex items-center justify-center shadow">
                            {g.count}
                          </span>
                          {g.image ? (
                            <img
                              src={g.image}
                              alt={g.name}
                              className="w-11 h-11 object-contain"
                            />
                          ) : (
                            <span className="text-2xl leading-[44px]">🎁</span>
                          )}
                          <span className="text-[10px] font-bold text-slate-700 truncate max-w-full">
                            {g.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 py-5 px-3 text-center">
                      <p className="text-xs text-slate-400 font-semibold">
                        No gifts received yet (0)
                      </p>
                    </div>
                  )
                ) : (
                  <p className="text-xs text-slate-400 font-medium">Gift wall hidden.</p>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar for other users */}
        {!isMe && (
          <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
            <div className="max-w-md mx-auto grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onToggleFollow}
                className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  isFollowed
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                    : 'bg-[#00C2A8] text-white shadow'
                }`}
              >
                {isFollowed ? '✓ Following' : '+ Follow'}
              </button>
              <button
                type="button"
                onClick={onSendGift}
                className="py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-[#F59E0B] to-[#FFD700] text-[#1C0B04] shadow cursor-pointer"
              >
                🎁 Send Gift
              </button>
              <button
                type="button"
                onClick={onOpenMessages}
                className="py-2.5 rounded-xl text-xs font-black bg-slate-100 border border-slate-200 text-slate-800 cursor-pointer"
              >
                Message
              </button>
            </div>
          </div>
        )}

        {/* ==================== EDIT PROFILE PAGE (OWNER ONLY - Screenshots WA0012 & WA0013) ==================== */}
        <AnimatePresence>
          {editOpen && isMe && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="fixed inset-0 z-[115] bg-gradient-to-b from-[#EAF7F9] via-[#F7F8FC] to-[#F3F4F6] text-slate-900 flex flex-col"
            >
              {/* Hidden file inputs for Avatar picker */}
              <input
                ref={staticAvatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  handleFileToDataUrl(file, (url) => {
                    setEditAvatarPreview(url);
                    setEditAvatarMode('static');
                  });
                  e.target.value = '';
                }}
              />
              <input
                ref={animatedAvatarInputRef}
                type="file"
                accept="image/gif,image/webp,image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  handleFileToDataUrl(file, (url) => {
                    setEditAvatarPreview(url);
                    setEditAvatarMode('animated');
                  });
                  e.target.value = '';
                }}
              />

              {/* Top Bar */}
              <div className="shrink-0 max-w-md w-full mx-auto flex items-center justify-between px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  aria-label="Back from Edit Profile"
                  className="w-9 h-9 rounded-full hover:bg-black/5 flex items-center justify-center text-slate-800 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-lg font-extrabold text-slate-900">Edit Profile</h2>
                <button
                  type="button"
                  onClick={handleSaveEditProfile}
                  className="px-3.5 py-1.5 rounded-full bg-[#00C2A8] text-white text-xs font-black shadow cursor-pointer active:scale-95 transition-transform"
                >
                  Save
                </button>
              </div>

              {/* Scrollable Form */}
              <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-8 max-w-md w-full mx-auto space-y-4">
                {/* Avatar with Camera badge */}
                <div className="flex flex-col items-center py-3">
                  <button
                    type="button"
                    onClick={() => setAvatarSheetOpen(true)}
                    aria-label="Change Avatar"
                    className="relative w-24 h-24 rounded-full overflow-hidden bg-[#9E2A06] border-4 border-white shadow-lg cursor-pointer group"
                  >
                    <img
                      src={editAvatarPreview || displayAvatar}
                      alt={editName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center text-slate-700">
                      <Camera className="w-4 h-4" />
                    </div>
                  </button>
                  {editAvatarMode === 'animated' && (
                    <span className="mt-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                      SVIP6 Animated
                    </span>
                  )}
                </div>

                {/* Form Fields Card */}
                <div className="rounded-3xl bg-white shadow-sm border border-slate-100 divide-y divide-slate-100 px-4">
                  {/* Nickname */}
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <label htmlFor="edit-nickname" className="text-sm font-bold text-slate-900 shrink-0">
                      Nickname
                    </label>
                    <div className="flex items-center gap-1 min-w-0 flex-1 justify-end">
                      <input
                        id="edit-nickname"
                        type="text"
                        maxLength={32}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="text-right text-sm font-medium text-slate-600 focus:text-slate-900 focus:outline-none bg-transparent min-w-0 w-full"
                      />
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <label htmlFor="edit-gender" className="text-sm font-bold text-slate-900 shrink-0">
                      Gender
                    </label>
                    <select
                      id="edit-gender"
                      value={editGender}
                      onChange={(e) =>
                        setEditGender(e.target.value === 'female' ? 'female' : 'male')
                      }
                      className="text-right text-sm font-medium text-slate-600 focus:text-slate-900 focus:outline-none bg-transparent cursor-pointer"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>

                  {/* Birthday */}
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <label htmlFor="edit-birthday" className="text-sm font-bold text-slate-900 shrink-0">
                      Birthday
                    </label>
                    <input
                      id="edit-birthday"
                      type="date"
                      value={editBirthday}
                      onChange={(e) => setEditBirthday(e.target.value)}
                      className="text-right text-sm font-medium text-slate-600 focus:text-slate-900 focus:outline-none bg-transparent cursor-pointer"
                    />
                  </div>

                  {/* Country / Region */}
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <label htmlFor="edit-country" className="text-sm font-bold text-slate-900 shrink-0">
                      Country / Region
                    </label>
                    <select
                      id="edit-country"
                      value={editCountryFlag}
                      onChange={(e) => setEditCountryFlag(e.target.value)}
                      className="text-right text-sm font-medium text-slate-600 focus:text-slate-900 focus:outline-none bg-transparent cursor-pointer"
                    >
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c.flag} value={c.flag}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Bio Card */}
                <div className="rounded-3xl bg-white shadow-sm border border-slate-100 p-4 space-y-2.5">
                  <label htmlFor="edit-bio" className="text-sm font-bold text-slate-900 block">
                    Bio
                  </label>
                  <div className="rounded-2xl bg-[#F3F4F6] p-3.5 space-y-2">
                    <textarea
                      id="edit-bio"
                      rows={4}
                      maxLength={220}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="Write something about yourself..."
                      className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
                    />
                    <div className="text-right text-xs font-medium text-slate-400">
                      {editBio.length}/220
                    </div>
                  </div>
                </div>

                {/* Profile Background Card */}
                <div className="rounded-3xl bg-white shadow-sm border border-slate-100 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">Profile Background</span>
                    {editProfileBg && (
                      <button
                        type="button"
                        onClick={() => setEditProfileBg('')}
                        className="text-xs font-bold text-rose-500 hover:text-rose-600 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <input
                    ref={profileBgInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      handleFileToDataUrl(file, (url) => {
                        setEditProfileBg(url);
                      });
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => profileBgInputRef.current?.click()}
                    className="relative w-full h-24 rounded-2xl overflow-hidden border border-dashed border-slate-300 bg-gradient-to-r from-[#1A1A2E] via-[#16213E] to-[#0F172A] flex items-center justify-center cursor-pointer active:scale-[0.99] transition-transform"
                  >
                    {editProfileBg && (
                      <img
                        src={editProfileBg}
                        alt="Profile Background Preview"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                    <div className="relative z-10 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-sm text-white text-xs font-bold flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{editProfileBg ? 'Change Background' : 'Upload Background'}</span>
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveEditProfile}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00C2A8] to-[#0EA5E9] text-white font-black text-sm shadow-lg cursor-pointer active:scale-[0.98] transition-transform"
                >
                  Save Changes
                </button>
              </div>

              {/* Avatar Type Bottom Sheet (matching screenshot WA0013) */}
              <AnimatePresence>
                {avatarSheetOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setAvatarSheetOpen(false)}
                    className="fixed inset-0 z-[125] bg-black/45 flex items-end justify-center"
                  >
                    <motion.div
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '100%' }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full max-w-md bg-white rounded-t-3xl overflow-hidden shadow-2xl divide-y divide-slate-100"
                    >
                      <button
                        type="button"
                        onClick={() => handleChooseAvatarType('static')}
                        className="w-full py-4 text-center text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                      >
                        Static Avatar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChooseAvatarType('animated')}
                        className="w-full py-4 text-center text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#FDE68A] text-white text-[10px] font-black shadow-sm">
                          SVIP6
                        </span>
                        <span>Animated Avatar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAvatarSheetOpen(false)}
                        className="w-full py-4 text-center text-sm font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
