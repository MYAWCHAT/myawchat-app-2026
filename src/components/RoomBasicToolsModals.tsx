import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  X,
  Check,
  Sparkles,
  Users,
  ShieldAlert,
  Camera,
} from 'lucide-react';
import { RoomListing, RoomSeat } from '../data/smixeData';
import { ManagedUserRecord } from '../data/officialPanelData';
import { ROOM_SUPPORT_LEVELS } from '../data/roomSupportData';
import { RoyalThroneChair } from './RoomLuxuryArt';

export type BasicToolModalType =
  | null
  | 'sound'
  | 'room-mode'
  | 'block-effects'
  | 'room-theme'
  | 'seat'
  | 'private-room'
  | 'counter'
  | 'public-screen'
  | 'setting'
  | 'report';

export interface RoomThemeOption {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  overlayStyle: string;
  accentColor: string;
}

export const ROOM_THEMES: RoomThemeOption[] = [
  {
    id: 'royal-palace',
    name: 'Royal Palace Gold',
    subtitle: 'Crimson velvet & golden spotlights',
    image: '/src/assets/images/palace_room_bg_1796559229360.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 24%, rgba(212,155,39,0.28) 0%, rgba(120,18,22,0.58) 42%, rgba(12,8,5,0.92) 86%)',
    accentColor: '#FFD700',
  },
  {
    id: 'emerald-garden',
    name: 'Emerald Oasis',
    subtitle: 'Deep emerald & turquoise palace aura',
    image: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 22%, rgba(0,194,168,0.28) 0%, rgba(0,59,63,0.72) 48%, rgba(4,20,22,0.94) 88%)',
    accentColor: '#00C2A8',
  },
  {
    id: 'velvet-rose',
    name: 'Crimson Rose Hall',
    subtitle: 'Imperial rose & chandelier glow',
    image: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 24%, rgba(244,63,94,0.28) 0%, rgba(88,12,34,0.72) 48%, rgba(18,5,12,0.94) 88%)',
    accentColor: '#FB7185',
  },
  {
    id: 'obsidian-phoenix',
    name: 'Obsidian Phoenix',
    subtitle: 'Dark purple aurora & mythic embers',
    image: '/src/assets/images/vip8_obsidian_phoenix_frame_1796663067144.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 24%, rgba(168,85,247,0.3) 0%, rgba(36,14,68,0.72) 48%, rgba(10,6,18,0.94) 88%)',
    accentColor: '#C084FC',
  },
  {
    id: 'sovereign-dragon',
    name: 'Sovereign Dragon',
    subtitle: 'Golden imperial sanctuary',
    image: '/src/assets/images/vip10_sovereign_dragon_frame_1796663066980.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 24%, rgba(250,204,21,0.26) 0%, rgba(62,38,8,0.7) 48%, rgba(14,9,3,0.95) 88%)',
    accentColor: '#FACC15',
  },
  {
    id: 'cyber-starlight',
    name: 'Starlight Lounge',
    subtitle: 'Neon midnight & sapphire stage',
    image: '/src/assets/images/super_rich_banner_1796472707659.jpg',
    overlayStyle:
      'radial-gradient(circle at 50% 24%, rgba(56,189,248,0.26) 0%, rgba(12,35,72,0.72) 48%, rgba(6,12,24,0.95) 88%)',
    accentColor: '#38BDF8',
  },
];

export interface KickedMemberRecord {
  id: string;
  userId: string;
  userName: string;
  reason: string;
  kickedAt: string;
}

interface RoomBasicToolsModalsProps {
  activeToolModal: BasicToolModalType;
  onClose: () => void;
  onSwitchModal: (next: BasicToolModalType) => void;
  activeRoom: RoomListing;
  roomSeats: RoomSeat[];
  managedUsers: ManagedUserRecord[];
  // 1. Sound
  roomSoundMuted: boolean;
  onToggleRoomSoundMuted: (muted: boolean) => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  // 2. Room mode
  roomModeType: 'Friends-making Party' | 'Event hosting mode';
  roomMicCount: 10 | 12 | 14 | 17;
  onConfirmRoomMode: (mode: 'Friends-making Party' | 'Event hosting mode', mics: 10 | 12 | 14 | 17) => void;
  // 3. Block effects
  blockEffects: boolean;
  onToggleBlockEffects: (val: boolean) => void;
  // 4. Room theme
  roomThemeId: string;
  onSelectRoomTheme: (themeId: string) => void;
  // 5. Seat
  allMicsLocked: boolean;
  onToggleSeatLock: (seatNumber: number) => void;
  onSetAllMicsLocked: (locked: boolean) => void;
  // 6. Private room
  isPrivateRoom: boolean;
  onTogglePrivateRoom: (val: boolean) => void;
  privateRoomPassword: string;
  onChangePrivateRoomPassword: (val: string) => void;
  // 7. Counter
  counterVisible: boolean;
  onResetCounter: () => void;
  onToggleCounterVisible: () => void;
  // 8. Public Screen
  ownerAdminCommentOnly: boolean;
  onOpenPublicScreenInput: () => void;
  onToggleOwnerAdminCommentOnly: () => void;
  onClearComments: () => void;
  // 9. Setting (Room information)
  roomAnnouncement: string;
  roomTopic: string;
  membershipTag: string;
  kickedRecords: KickedMemberRecord[];
  onUpdateRoomInfo: (updates: {
    name?: string;
    coverImage?: string;
    country?: 'Morocco' | 'Saudi' | 'Egypt';
    flag?: string;
    tag?: string;
    isPrivate?: boolean;
  }) => void;
  onUpdateAnnouncement: (val: string) => void;
  onUpdateTopic: (val: string) => void;
  onUpdateMembershipTag: (val: string) => void;
  onRemoveKickedRecord: (id: string) => void;
  // Room Support Partners
  roomSupportPartners?: string[];
  roomSupportLevel?: number;
  onUpdateRoomSupportPartners?: (partners: string[]) => void;
  isRoomOwner?: boolean;
  // 10. Report
  onSubmitReport: (reason: string, details: string) => void;
  onShowToast: (msg: string) => void;
}

const FORBIDDEN_ANNOUNCEMENT_TERMS: string[] = [
  // Arabic vulgar / temptation / fraud / illegal / politics
  'جنس',
  'سكس',
  'اباح',
  'إباح',
  'عاري',
  'عارية',
  'شرموط',
  'قحب',
  'نيك',
  'عاهرة',
  'دعارة',
  'إغراء',
  'اغراء',
  'مبتذل',
  'احتيال',
  'نصب',
  'محتال',
  'نصاب',
  'سرقة',
  'تبييض',
  'ايداع نيابة',
  'إيداع نيابة',
  'مخدرات',
  'حشيش',
  'كوكايين',
  'هيروين',
  'خمر',
  'سلاح',
  'قتل',
  'ارهاب',
  'إرهاب',
  'سياسة',
  'سياسي',
  'انتخاب',
  'حزب',
  'حكومة',
  'انقلاب',
  'تظاهر',
  'قمار',
  'رهان',
  // English
  'sex',
  'porn',
  'porno',
  'nude',
  'naked',
  'fuck',
  'shit',
  'bitch',
  'whore',
  'slut',
  'dick',
  'pussy',
  'asshole',
  'erotic',
  'escort',
  'temptation',
  'scam',
  'fraud',
  'phishing',
  'steal',
  'launder',
  'drug',
  'cocaine',
  'weed',
  'heroin',
  'weapon',
  'gun',
  'terror',
  'kill',
  'politic',
  'politics',
  'election',
  'government',
  'protest',
  'gamble',
  'casino',
  'illegal',
  // French
  'sexe',
  'pute',
  'salope',
  'arnaque',
  'fraude',
  'drogue',
  'arme',
  'politique',
  'illégal',
];

function containsForbiddenAnnouncementWords(input: string): boolean {
  const normalized = input
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
  return FORBIDDEN_ANNOUNCEMENT_TERMS.some((term) => {
    const cleanTerm = term
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
    return normalized.includes(cleanTerm);
  });
}

const REPORT_TYPES = [
  'Child Safety',
  'Pornographic violence',
  'False advertising',
  'Politically sensitive',
  'Infringement',
  'Personal attack',
  'Other',
] as const;

function MicCountPreviewGrid({ count }: { count: 10 | 12 | 14 | 17 }) {
  const rows: number[] =
    count === 10
      ? [2, 4, 4]
      : count === 12
      ? [2, 4, 4, 2]
      : count === 14
      ? [2, 6, 6]
      : [2, 5, 5, 5];

  return (
    <div className="flex flex-col items-center justify-center gap-1 py-1.5 px-1">
      {rows.map((cols, rIdx) => (
        <div key={rIdx} className="flex items-center justify-center gap-1">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <span
              key={cIdx}
              className="w-3.5 h-3.5 rounded-full bg-white/15 border border-white/15 flex items-center justify-center text-[7px] text-white/60"
            >
              🛋️
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function RoomBasicToolsModals({
  activeToolModal,
  onClose,
  onSwitchModal,
  activeRoom,
  roomSeats,
  managedUsers,
  roomSoundMuted,
  onToggleRoomSoundMuted,
  musicPlaying,
  onToggleMusic,
  roomModeType,
  roomMicCount,
  onConfirmRoomMode,
  blockEffects,
  onToggleBlockEffects,
  roomThemeId,
  onSelectRoomTheme,
  allMicsLocked,
  onToggleSeatLock,
  onSetAllMicsLocked,
  isPrivateRoom,
  onTogglePrivateRoom,
  privateRoomPassword,
  onChangePrivateRoomPassword,
  counterVisible,
  onResetCounter,
  onToggleCounterVisible,
  ownerAdminCommentOnly,
  onOpenPublicScreenInput,
  onToggleOwnerAdminCommentOnly,
  onClearComments,
  roomAnnouncement,
  roomTopic,
  membershipTag,
  kickedRecords,
  onUpdateRoomInfo,
  onUpdateAnnouncement,
  onUpdateTopic,
  onUpdateMembershipTag,
  onRemoveKickedRecord,
  roomSupportPartners = [],
  roomSupportLevel = 0,
  onUpdateRoomSupportPartners,
  isRoomOwner = true,
  onSubmitReport,
  onShowToast,
}: RoomBasicToolsModalsProps) {
  // Draft states for Room mode & Report & Setting subviews
  const [draftMode, setDraftMode] = useState<'Friends-making Party' | 'Event hosting mode'>(
    roomModeType
  );
  const [draftMics, setDraftMics] = useState<10 | 12 | 14 | 17>(roomMicCount);
  const [selectedReportType, setSelectedReportType] = useState<string>('');
  const [reportDetails, setReportDetails] = useState<string>('');
  const [settingSubView, setSettingSubView] = useState<
    null | 'members' | 'kicked' | 'partners' | 'edit-name' | 'edit-announcement' | 'edit-topic' | 'edit-tag' | 'edit-country'
  >(null);
  const [draftFieldValue, setDraftFieldValue] = useState<string>('');
  const [announcementError, setAnnouncementError] = useState<string>('');
  const [partnerIdInput, setPartnerIdInput] = useState<string>('');

  useEffect(() => {
    if (activeToolModal === 'room-mode') {
      setDraftMode(roomModeType);
      setDraftMics(roomMicCount);
    } else if (activeToolModal === 'report') {
      setSelectedReportType('');
      setReportDetails('');
    } else if (activeToolModal === 'setting') {
      setSettingSubView(null);
      setPartnerIdInput('');
    }
  }, [activeToolModal, roomModeType, roomMicCount]);

  if (!activeToolModal) return null;

  const currentTheme = ROOM_THEMES.find((t) => t.id === roomThemeId) ?? ROOM_THEMES[0];

  // 1. SOUND PANEL
  if (activeToolModal === 'sound') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-8 space-y-5 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {roomSoundMuted ? (
                <VolumeX className="w-5 h-5 text-rose-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#FDE068]" />
              )}
              <h3 className="text-base font-extrabold">Room Sound</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#1B2030] border border-white/10 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-white">
                {roomSoundMuted ? 'Room Sound Muted' : 'Room Sound Active'}
              </p>
              <p className="text-xs text-white/60 mt-0.5">
                {roomSoundMuted
                  ? 'All room gift SFX, voice output & chimes are muted.'
                  : 'Hear room voice audio, gift sounds, and room alerts.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleRoomSoundMuted(!roomSoundMuted)}
              className={`min-w-[84px] py-2 px-3 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                roomSoundMuted
                  ? 'bg-rose-500 text-white'
                  : 'bg-[#FDE068] text-[#111827]'
              }`}
            >
              {roomSoundMuted ? 'Sound OFF' : 'Sound ON'}
            </button>
          </div>

          <div className="rounded-2xl bg-[#1B2030] border border-white/10 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-white">Palace Background Music</p>
              <p className="text-xs text-white/60 mt-0.5">
                {musicPlaying ? 'Oud & Royal lounge audio playing' : 'Background music paused'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-w-[84px] py-2 px-3 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                musicPlaying
                  ? 'bg-[#00C2A8] text-[#00282B]'
                  : 'bg-white/10 text-white/80'
              }`}
            >
              {musicPlaying ? 'Playing' : 'Paused'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                onToggleRoomSoundMuted(true);
                onClose();
              }}
              className="w-full min-h-[46px] rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-sm cursor-pointer"
            >
              Mute Room
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleRoomSoundMuted(false);
                onClose();
              }}
              className="w-full min-h-[46px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-extrabold text-sm cursor-pointer"
            >
              Unmute Room
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // 2. ROOM MODE (Matches Screenshot IMG-20261211-WA0031)
  if (activeToolModal === 'room-mode') {
    const modeOptions: {
      id: 'Friends-making Party' | 'Event hosting mode';
      label: string;
      isThrone: boolean;
    }[] = [
      { id: 'Friends-making Party', label: 'Friends-making Party', isThrone: false },
      { id: 'Event hosting mode', label: 'Event hosting mode', isThrone: true },
    ];
    const micCounts: (10 | 12 | 14 | 17)[] = [10, 12, 14, 17];

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          exit={{ y: 80 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-7 space-y-5 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-white">Room mode</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Friends-making Party vs Event hosting mode */}
          <div className="grid grid-cols-2 gap-4">
            {modeOptions.map((opt) => {
              const selected = draftMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDraftMode(opt.id)}
                  className="flex flex-col items-center gap-2 cursor-pointer group"
                >
                  <div
                    className={`w-[68px] h-[68px] rounded-full p-0.5 flex items-center justify-center transition-all ${
                      selected
                        ? 'ring-2 ring-[#FDE068] shadow-[0_0_20px_rgba(253,224,104,0.45)]'
                        : 'border border-white/15 opacity-80 group-hover:opacity-100'
                    }`}
                  >
                    {opt.isThrone ? (
                      <div className="w-full h-full rounded-full bg-gradient-to-b from-[#6B1218] to-[#290508] flex items-center justify-center overflow-hidden">
                        <RoyalThroneChair variant="crimson" size={44} />
                      </div>
                    ) : (
                      <img
                        src="/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg"
                        alt={opt.label}
                        className="w-full h-full rounded-full object-cover object-center scale-[1.18]"
                      />
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold text-center ${
                      selected ? 'text-white' : 'text-white/65'
                    }`}
                  >
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Number of mics: 10, 12, 14, 17 */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-extrabold text-white">Number of mics</h4>
            <p className="text-xs text-white/65 leading-snug">
              Switching the number of mics, the position of the user may change.
            </p>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {micCounts.map((count) => {
                const selected = draftMics === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setDraftMics(count)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div
                      className={`w-full h-24 rounded-xl flex items-center justify-center transition-all ${
                        selected
                          ? 'bg-[#2C3142] border-2 border-[#FDE068] shadow-[0_0_16px_rgba(253,224,104,0.28)]'
                          : 'bg-[#232734] border border-white/10 hover:border-white/30'
                      }`}
                    >
                      <MicCountPreviewGrid count={count} />
                    </div>
                    <span
                      className={`px-3.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums transition-colors ${
                        selected ? 'bg-[#FDE068] text-[#111827]' : 'text-white/80'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onConfirmRoomMode(draftMode, draftMics);
              onClose();
            }}
            className="w-full min-h-[48px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-extrabold text-sm cursor-pointer shadow-lg transition-colors"
          >
            Confirm
          </button>
        </motion.div>
      </motion.div>
    );
  }

  // 3. BLOCK EFFECTS
  if (activeToolModal === 'block-effects') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-8 space-y-5 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FDE068]" />
              <h3 className="text-base font-extrabold">Block effects</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#1B2030] border border-white/10 p-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">
                Block animated gifts & entrance effects
              </p>
              <p className="text-xs text-white/60 leading-relaxed">
                When ON, flying gifts, seat explosions, VIP arrival banners, and White Lion animations are hidden in this room.
              </p>
            </div>
            <button
              type="button"
              aria-label="Toggle Block Effects"
              onClick={() => onToggleBlockEffects(!blockEffects)}
              className={`w-14 h-8 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                blockEffects ? 'bg-[#FDE068]' : 'bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${
                  blockEffects ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onToggleBlockEffects(!blockEffects);
            }}
            className={`w-full min-h-[46px] rounded-full font-extrabold text-sm cursor-pointer transition-colors ${
              blockEffects
                ? 'bg-[#FDE068] text-[#111827]'
                : 'bg-white/10 hover:bg-white/15 text-white'
            }`}
          >
            {blockEffects ? 'Effects Blocked (ON) — Tap to Allow' : 'Effects Allowed (OFF) — Tap to Block'}
          </button>
        </motion.div>
      </motion.div>
    );
  }

  // 4. ROOM THEME
  if (activeToolModal === 'room-theme') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-8 space-y-4 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-white">Room theme</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {ROOM_THEMES.map((theme) => {
              const selected = theme.id === roomThemeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onSelectRoomTheme(theme.id);
                    onClose();
                  }}
                  className={`relative rounded-2xl overflow-hidden border-2 text-left transition-all cursor-pointer group ${
                    selected
                      ? 'border-[#FDE068] shadow-[0_0_20px_rgba(253,224,104,0.45)]'
                      : 'border-white/15 hover:border-white/40'
                  }`}
                >
                  <div className="relative h-28 w-full overflow-hidden">
                    <img
                      src={theme.image}
                      alt={theme.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: theme.overlayStyle }}
                    />
                    {selected && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FDE068] text-[#111827] flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 to-transparent">
                      <p className="text-xs font-extrabold text-white truncate">
                        {theme.name}
                      </p>
                      <p className="text-[10px] text-white/70 truncate">{theme.subtitle}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // 5. SEAT MANAGEMENT (Lock / Unlock each seat No.1 .. No.8+)
  if (activeToolModal === 'seat') {
    const seatNumbers = Array.from({ length: roomMicCount }, (_, idx) => idx + 1);
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-8 space-y-4 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-white">Seat Management</h3>
              <p className="text-[11px] text-white/60">
                Lock or unlock seats No.1 – No.{roomMicCount}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSetAllMicsLocked(true)}
              className={`min-h-[42px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer border ${
                allMicsLocked
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                  : 'bg-[#1B2030] border-white/10 text-white/85 hover:border-white/30'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock All Seats</span>
            </button>
            <button
              type="button"
              onClick={() => onSetAllMicsLocked(false)}
              className={`min-h-[42px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer border ${
                !allMicsLocked
                  ? 'bg-[#00C2A8]/20 border-[#00C2A8] text-[#6EE7B7]'
                  : 'bg-[#1B2030] border-white/10 text-white/85 hover:border-white/30'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>Unlock All Seats</span>
            </button>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {seatNumbers.map((num) => {
              const s = roomSeats.find((item) => item.seatNumber === num);
              const isLocked = Boolean(s?.isLocked) || (allMicsLocked && !s?.occupant);
              const occupant = s?.occupant;
              return (
                <div
                  key={num}
                  className="rounded-2xl bg-[#1B2030] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-[#092C22] border border-[#FFD700]/50 text-xs font-extrabold text-[#FDE068] flex items-center justify-center shrink-0">
                      #{num}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white">No.{num}</p>
                      <p className="text-[11px] text-white/60 truncate">
                        {occupant
                          ? `Occupied · ${occupant}`
                          : isLocked
                          ? 'Locked 🔒'
                          : 'Open Seat'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleSeatLock(num)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
                      isLocked
                        ? 'bg-[#FDE068] text-[#111827]'
                        : 'bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Unlock className="w-3 h-3" />
                        <span>Unlock</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Lock</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // 6. PRIVATE ROOM
  if (activeToolModal === 'private-room') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#131722] border-t border-white/10 sm:border p-5 pb-8 space-y-5 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#FDE068]" />
              <h3 className="text-base font-extrabold">Private room</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#1B2030] border border-white/10 p-4 flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-white leading-snug">
              Private room (will not be recommended by the system)
            </p>
            <button
              type="button"
              aria-label="Toggle Private room"
              onClick={() => onTogglePrivateRoom(!isPrivateRoom)}
              className={`w-14 h-8 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                isPrivateRoom ? 'bg-[#FDE068]' : 'bg-white/20'
              }`}
            >
              <span
                className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${
                  isPrivateRoom ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>

          {isPrivateRoom && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/75 block">
                Room Entry Passcode (optional)
              </label>
              <input
                type="text"
                maxLength={6}
                value={privateRoomPassword}
                onChange={(e) => onChangePrivateRoomPassword(e.target.value)}
                placeholder="4271"
                className="w-full min-h-[44px] rounded-xl bg-[#1B2030] border border-[#FDE068]/50 px-3.5 text-sm font-mono text-white focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-extrabold text-sm cursor-pointer"
          >
            Done
          </button>
        </motion.div>
      </motion.div>
    );
  }

  // 7. COUNTER (Matches Screenshot IMG-20261211-WA0030)
  if (activeToolModal === 'counter') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/70 backdrop-blur-[2px] flex items-end justify-center"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-t-3xl bg-[#131722] border-t border-white/10 px-6 pt-6 pb-8 space-y-4 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => {
              onResetCounter();
              onClose();
            }}
            className="w-full min-h-[52px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-semibold text-base cursor-pointer transition-colors"
          >
            reset counter
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleCounterVisible();
              onClose();
            }}
            className="w-full min-h-[52px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-semibold text-base cursor-pointer transition-colors"
          >
            {counterVisible ? 'turn off the counter' : 'turn on the counter'}
          </button>
        </motion.div>
      </motion.div>
    );
  }

  // 8. PUBLIC SCREEN (Matches Screenshot IMG-20261211-WA0032)
  if (activeToolModal === 'public-screen') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[210] bg-black/70 backdrop-blur-[2px] flex items-end justify-center"
      >
        <motion.div
          initial={{ y: 70 }}
          animate={{ y: 0 }}
          exit={{ y: 70 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-t-3xl bg-[#131722] border-t border-white/10 px-5 pt-4 pb-8 divide-y divide-white/5 shadow-2xl text-center"
        >
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPublicScreenInput();
            }}
            className="w-full py-3.5 text-sm font-semibold text-white/60 hover:text-white cursor-pointer transition-colors"
          >
            Public Screen
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleOwnerAdminCommentOnly();
            }}
            className="w-full py-4 text-base font-bold text-white hover:bg-white/5 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <span>Room owner and admin comment only</span>
            {ownerAdminCommentOnly && (
              <span className="px-2 py-0.5 rounded-full bg-[#FDE068] text-[#111827] text-[10px] font-extrabold">
                ON
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onClearComments();
              onClose();
            }}
            className="w-full py-4 text-base font-bold text-white hover:bg-white/5 rounded-xl cursor-pointer transition-colors"
          >
            Clear comments
          </button>
        </motion.div>
      </motion.div>
    );
  }

  // 9. SETTING -> ROOM INFORMATION FULL PAGE (Matches Screenshot IMG-20261211-WA0027)
  if (activeToolModal === 'setting') {
    const memberCandidates = [
      {
        id: activeRoom.id,
        name: activeRoom.host,
        avatar: activeRoom.coverImage,
        role: 'Room Owner',
      },
      ...roomSeats
        .filter((s) => s.occupant && s.occupant !== activeRoom.host)
        .map((s) => ({
          id: s.occupantId ?? `seat-${s.seatNumber}`,
          name: s.occupant as string,
          avatar: s.occupantAvatar ?? '/src/assets/images/vip_user_avatar_1796472708211.jpg',
          role: `Mic #${s.seatNumber}`,
        })),
      ...managedUsers.slice(0, 9).map((u) => ({
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        role: u.roles.superAdmin ? 'Super Admin' : u.roles.admin ? 'Admin' : 'Member',
      })),
    ].filter((item, idx, arr) => arr.findIndex((x) => x.name === item.name) === idx);

    const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onUpdateRoomInfo({ coverImage: reader.result });
          onShowToast('Room cover updated ✓');
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    };

    const countryOptions: { country: 'Morocco' | 'Saudi' | 'Egypt'; flag: string }[] = [
      { country: 'Morocco', flag: '🇲🇦' },
      { country: 'Saudi', flag: '🇸🇦' },
      { country: 'Egypt', flag: '🇪🇬' },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        className="fixed inset-0 z-[210] bg-[#F5F6F8] text-slate-900 flex flex-col"
      >
        {/* Top White Navigation Bar */}
        <div className="bg-white border-b border-slate-200 px-3 h-14 flex items-center justify-between shrink-0">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              if (settingSubView) {
                setSettingSubView(null);
              } else {
                onClose();
              }
            }}
            className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-base font-bold text-slate-900">
            {settingSubView === 'members'
              ? 'Member List'
              : settingSubView === 'kicked'
              ? 'Records of Kicking out of Room'
              : settingSubView === 'partners'
              ? 'Room Partners (Room Support)'
              : 'Room information'}
          </h2>
          <div className="w-10" />
        </div>

        {/* Subviews or Main Room Information List */}
        {settingSubView === 'members' ? (
          <div className="flex-1 overflow-y-auto bg-white divide-y divide-slate-100 p-4 space-y-1">
            {memberCandidates.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={m.avatar}
                    alt={m.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{m.name}</p>
                    <p className="text-xs text-slate-400 font-mono">ID: {m.id}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shrink-0">
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        ) : settingSubView === 'kicked' ? (
          <div className="flex-1 overflow-y-auto bg-white p-4 space-y-3">
            {kickedRecords.length === 0 ? (
              <div className="py-16 text-center space-y-2 text-slate-400">
                <ShieldAlert className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-sm font-medium">No kicking out records yet</p>
              </div>
            ) : (
              kickedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {rec.userName} <span className="text-xs font-mono text-slate-400">({rec.userId})</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {rec.reason} · {rec.kickedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveKickedRecord(rec.id)}
                    className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        ) : settingSubView === 'partners' ? (
          (() => {
            const levelCfg =
              ROOM_SUPPORT_LEVELS.find((l) => l.level === roomSupportLevel) ?? null;
            const maxPartners = levelCfg?.noOfPartners ?? 0;

            const addPartnerById = (rawId: string) => {
              const clean = rawId.trim();
              if (!clean) {
                onShowToast('Enter a Partner User ID');
                return;
              }
              if (maxPartners <= 0) {
                onShowToast('Reach Room Support Lv.1 first to unlock Partner slots');
                return;
              }
              if (clean === activeRoom.id) {
                onShowToast('Room Owner cannot be added as Partner');
                return;
              }
              if (roomSupportPartners.includes(clean)) {
                onShowToast('Partner already added');
                return;
              }
              if (roomSupportPartners.length >= maxPartners) {
                onShowToast(`Max ${maxPartners} partners allowed for Lv.${roomSupportLevel}`);
                return;
              }
              onUpdateRoomSupportPartners?.([...roomSupportPartners, clean]);
              setPartnerIdInput('');
              onShowToast(`Room Partner ${clean} added ✓`);
            };

            return (
              <div className="flex-1 overflow-y-auto bg-white p-4 space-y-4">
                <div className="rounded-2xl bg-[#0A1458] border-2 border-[#FFD700]/75 p-4 text-white space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFD700]">
                    <span>Room Support Level: {roomSupportLevel > 0 ? `Lv.${roomSupportLevel}` : 'Lv.0'}</span>
                    <span>Partners: {roomSupportPartners.length} / {maxPartners}</span>
                  </div>
                  <p className="text-xs text-[#E6ECFF] leading-relaxed">
                    {levelCfg
                      ? `Each Partner receives ${levelCfg.partnerCoinsLabel} Coins every Monday if Lv.${levelCfg.level} is reached.`
                      : 'Reach Lv.1 (10 Visitors & 5B Room Coins) to unlock 1 Partner slot. Partner receives Partner Coins every Monday.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    Add Partner by User ID (Up to {maxPartners} for Lv.{roomSupportLevel})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={partnerIdInput}
                      onChange={(e) => setPartnerIdInput(e.target.value)}
                      placeholder="Enter Partner User ID (e.g. 2001)"
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      onClick={() => addPartnerById(partnerIdInput)}
                      className="min-h-[44px] px-4 rounded-xl bg-[#0A1458] text-[#FFD700] border border-[#FFD700]/70 text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      Add Partner
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    Added Partners ({roomSupportPartners.length}/{maxPartners})
                  </h3>
                  {roomSupportPartners.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">No partners added yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                      {roomSupportPartners.map((pid) => {
                        const matched = managedUsers.find((u) => u.id === pid);
                        return (
                          <div key={pid} className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-slate-50">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 truncate">
                                {matched ? matched.name : `User ${pid}`}
                              </p>
                              <p className="text-[11px] font-mono text-slate-500">ID: {pid}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateRoomSupportPartners?.(
                                  roomSupportPartners.filter((id) => id !== pid)
                                );
                                onShowToast(`Removed Partner ${pid}`);
                              }}
                              className="px-3 py-1 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    Quick Pick Member
                  </h3>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {memberCandidates
                      .filter((m) => m.id !== activeRoom.id)
                      .map((m) => {
                        const already = roomSupportPartners.includes(m.id);
                        return (
                          <div key={m.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={m.avatar}
                                alt={m.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{m.name}</p>
                                <p className="text-[10px] font-mono text-slate-500">ID: {m.id}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={already}
                              onClick={() => addPartnerById(m.id)}
                              className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                                already
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] cursor-pointer'
                              }`}
                            >
                              {already ? 'Added ✓' : 'Add'}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2.5 pb-10">
            {/* Block 1: Cover, ID, Name, Level, Country */}
            <div className="bg-white divide-y divide-slate-100">
              <label className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50">
                <span className="text-sm font-medium text-slate-800">Room cover</span>
                <div className="flex items-center gap-2">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={activeRoom.coverImage}
                      alt={activeRoom.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 w-4 h-4 bg-black/60 text-white flex items-center justify-center rounded-tl-md">
                      <Camera className="w-2.5 h-2.5" />
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverFileChange}
                />
              </label>

              <div className="px-4 py-4 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-800">Room ID</span>
                <span className="text-sm font-mono text-slate-500">{activeRoom.id}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDraftFieldValue(activeRoom.name);
                  setSettingSubView('edit-name');
                }}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Room name</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500 min-w-0">
                  <span className="truncate max-w-[180px]">{activeRoom.name}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </span>
              </button>

              <div className="px-4 py-4 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-800">Room level</span>
                <span className="flex items-center gap-1.5 text-sm font-bold text-amber-700">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-xs">
                    🏅
                  </span>
                  <span>Lv4</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSettingSubView('edit-country')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Room country</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <span>{activeRoom.country}</span>
                  <span className="text-base">{activeRoom.flag}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>
            </div>

            {/* Block 2: Announcement, Mode, Topic, Decoration, Private room */}
            <div className="bg-white divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => {
                  if (!isRoomOwner) {
                    onShowToast('🔒 فقط مالك الغرفة يمكنه تعديل إعلان الغرفة');
                    return;
                  }
                  setAnnouncementError('');
                  setDraftFieldValue(roomAnnouncement);
                  setSettingSubView('edit-announcement');
                }}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800 shrink-0">
                  Room announcement
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500 min-w-0">
                  <span className="truncate max-w-[170px]">
                    {roomAnnouncement ? roomAnnouncement : isRoomOwner ? 'Tap to set' : 'Owner only'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSwitchModal('room-mode')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Room mode</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <span>
                    {roomModeType} · {roomMicCount} mics
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDraftFieldValue(roomTopic || activeRoom.tag);
                  setSettingSubView('edit-topic');
                }}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Room topic</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500 min-w-0">
                  <span className="truncate max-w-[180px]">{roomTopic || activeRoom.tag}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSwitchModal('room-theme')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Room decoration</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <span>{currentTheme.name}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>

              <div className="px-4 py-4 flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-slate-800 leading-snug">
                  Private room (will not be recommended by the system)
                </span>
                <button
                  type="button"
                  aria-label="Private room toggle"
                  onClick={() => onTogglePrivateRoom(!isPrivateRoom)}
                  className={`w-12 h-7 rounded-full relative transition-colors shrink-0 cursor-pointer ${
                    isPrivateRoom ? 'bg-[#FACC15]' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${
                      isPrivateRoom ? 'right-0.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Block 3: Member List, Membership tag, Kicking records */}
            <div className="bg-white divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => setSettingSubView('members')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Member List</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>{Math.max(11, memberCandidates.length)} people</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDraftFieldValue(membershipTag);
                  setSettingSubView('edit-tag');
                }}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">Membership tag</span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <span>{membershipTag}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSettingSubView('partners')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">
                  Room Partners (Room Support)
                </span>
                <span className="flex items-center gap-1.5 text-sm text-amber-700 font-bold">
                  <span>
                    {roomSupportPartners.length}/
                    {ROOM_SUPPORT_LEVELS.find((l) => l.level === roomSupportLevel)?.noOfPartners ?? 0}{' '}
                    (Lv.{roomSupportLevel})
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSettingSubView('kicked')}
                className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-slate-800">
                  Records of Kicking out of Room
                </span>
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  {kickedRecords.length > 0 && <span>{kickedRecords.length}</span>}
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Inline Edit Modal inside Setting */}
        {(settingSubView === 'edit-name' ||
          settingSubView === 'edit-announcement' ||
          settingSubView === 'edit-topic' ||
          settingSubView === 'edit-tag' ||
          settingSubView === 'edit-country') && (
          <div
            onClick={() => setSettingSubView(null)}
            className="fixed inset-0 z-[220] bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 pb-7 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  {settingSubView === 'edit-name'
                    ? 'Edit Room Name'
                    : settingSubView === 'edit-announcement'
                    ? 'Edit Room Announcement'
                    : settingSubView === 'edit-topic'
                    ? 'Edit Room Topic'
                    : settingSubView === 'edit-country'
                    ? 'Select Room Country'
                    : 'Edit Membership Tag'}
                </h3>
                <button
                  type="button"
                  onClick={() => setSettingSubView(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {settingSubView === 'edit-country' ? (
                <div className="space-y-2">
                  {countryOptions.map((c) => {
                    const active = activeRoom.country === c.country;
                    return (
                      <button
                        key={c.country}
                        type="button"
                        onClick={() => {
                          onUpdateRoomInfo({ country: c.country, flag: c.flag });
                          onShowToast(`Room country updated to ${c.country} ${c.flag}`);
                          setSettingSubView(null);
                        }}
                        className={`w-full px-4 py-3 rounded-2xl border text-left flex items-center justify-between cursor-pointer ${
                          active
                            ? 'border-[#FACC15] bg-amber-50 font-bold'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm">
                          <span>{c.flag}</span>
                          <span>{c.country}</span>
                        </span>
                        {active && <Check className="w-4 h-4 text-amber-600" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  {settingSubView === 'edit-announcement' ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={draftFieldValue}
                        onChange={(e) => {
                          setDraftFieldValue(e.target.value);
                          if (announcementError) setAnnouncementError('');
                        }}
                        placeholder="Write room announcement (clean text only)..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FACC15]"
                      />
                      {announcementError && (
                        <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                          {announcementError}
                        </p>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={draftFieldValue}
                      onChange={(e) => setDraftFieldValue(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:outline-none focus:border-[#FACC15]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const val = draftFieldValue.trim();
                      if (settingSubView === 'edit-announcement') {
                        if (!isRoomOwner) {
                          onShowToast('🔒 فقط مالك الغرفة يمكنه تعديل إعلان الغرفة');
                          return;
                        }
                        if (val && containsForbiddenAnnouncementWords(val)) {
                          const errMsg = 'الكلمة مخالفة لسياسة التطبيق، لا يمكن تأكيد الإعلان';
                          setAnnouncementError(errMsg);
                          onShowToast(errMsg);
                          return;
                        }
                        onUpdateAnnouncement(val);
                        setAnnouncementError('');
                        setSettingSubView(null);
                        return;
                      }
                      if (!val) return;
                      if (settingSubView === 'edit-name') {
                        onUpdateRoomInfo({ name: val });
                        onShowToast('Room name updated ✓');
                      } else if (settingSubView === 'edit-topic') {
                        onUpdateTopic(val);
                        onUpdateRoomInfo({ tag: val });
                      } else if (settingSubView === 'edit-tag') {
                        onUpdateMembershipTag(val);
                      }
                      setSettingSubView(null);
                    }}
                    className="w-full min-h-[46px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-extrabold text-sm cursor-pointer"
                  >
                    Save
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  // 10. REPORT FULL PAGE (Matches Screenshot IMG-20261211-WA0028)
  if (activeToolModal === 'report') {
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        className="fixed inset-0 z-[210] bg-white text-slate-900 flex flex-col"
      >
        {/* Top White Navigation Bar */}
        <div className="px-3 h-14 flex items-center justify-between shrink-0">
          <button
            type="button"
            aria-label="Back"
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-base font-bold text-slate-900">Report</h2>
          <div className="w-10" />
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-4 pb-10 space-y-6">
          <h3 className="text-base font-extrabold text-slate-900">select feedback type</h3>

          <div className="space-y-4">
            {REPORT_TYPES.map((type) => {
              const selected = selectedReportType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedReportType(type)}
                  className="w-full flex items-center gap-3.5 text-left cursor-pointer py-0.5"
                >
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      selected
                        ? 'border-[#F59E0B] bg-[#FDE068]'
                        : 'border-slate-500 bg-white'
                    }`}
                  >
                    {selected && <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />}
                  </span>
                  <span
                    className={`text-[15px] ${
                      selected ? 'font-bold text-slate-900' : 'font-normal text-slate-600'
                    }`}
                  >
                    {type}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedReportType && (
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Optional description..."
              className="w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#F59E0B]"
            />
          )}

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (!selectedReportType) {
                  onShowToast('Please select a feedback type');
                  return;
                }
                onSubmitReport(selectedReportType, reportDetails.trim());
                onClose();
              }}
              className="w-full max-w-[260px] min-h-[50px] rounded-full bg-[#FDE068] hover:bg-[#FCD34D] text-[#111827] font-bold text-base cursor-pointer shadow-sm transition-colors"
            >
              Submit
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
}
