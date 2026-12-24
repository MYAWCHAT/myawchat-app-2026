import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  Link2,
  Share2,
  X,
} from 'lucide-react';
import {
  INVITE_GIFT_COMMISSION_RATE,
  INVITE_RECHARGE_BONUS_COINS,
  INVITE_RECHARGE_THRESHOLD_COINS,
  INVITE_SIGNUP_REWARD_COINS,
  InviterLedger,
  createEmptyInviterLedger,
  formatInviteRewardShort,
  makeInviteCode,
  makeInviteShareUrl,
} from '../data/inviteData';

interface InviteFriendsViewProps {
  activeId: string;
  ledger?: InviterLedger;
  linkedToInviterId?: string | null;
  onBindInviteCode: (rawInput: string) => { ok: boolean; message: string };
  onClaimRewards: () => { ok: boolean; message: string };
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

const INVITE_TREASURE_HERO_IMAGE = '/src/assets/images/invite_treasure_chest_1797449785405.jpg';

function GoldCoinEmblem({ size = 20 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full shrink-0 select-none font-black"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, Math.round(size * 0.56)),
        color: '#8C5200',
        background: 'radial-gradient(circle at 32% 28%, #FFF9D2 0%, #FFD652 46%, #D49012 100%)',
        border: '1.5px solid #FFE896',
        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.9), 0 1px 4px rgba(0,0,0,0.45)',
      }}
      aria-hidden="true"
    >
      ©
    </span>
  );
}

function OrnateCrimsonRibbon({
  title,
  rightSlot,
  leftSlot,
}: {
  title: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="relative flex items-center justify-center min-h-[46px] px-10">
      {leftSlot && <div className="absolute left-0 top-1/2 -translate-y-1/2 z-20">{leftSlot}</div>}
      <div
        className="relative px-7 py-2 rounded-full flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
        style={{
          background: 'linear-gradient(180deg, #B81822 0%, #7C080E 55%, #550307 100%)',
          border: '2px solid #F6CF6E',
          boxShadow:
            'inset 0 1px 2px rgba(255,236,170,0.6), inset 0 -2px 4px rgba(45,0,4,0.7), 0 6px 18px rgba(0,0,0,0.55)',
        }}
      >
        <span
          className="pointer-events-none absolute -left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border border-[#F6CF6E]"
          style={{ background: 'linear-gradient(135deg, #D92630, #6D060A)' }}
        />
        <span
          className="pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border border-[#F6CF6E]"
          style={{ background: 'linear-gradient(135deg, #D92630, #6D060A)' }}
        />
        <span
          className="text-base font-extrabold tracking-wide text-center whitespace-nowrap"
          style={{
            color: '#FFF3D1',
            textShadow: '0 1px 3px rgba(0,0,0,0.85)',
          }}
        >
          {title}
        </span>
      </div>
      {rightSlot && <div className="absolute right-0 top-1/2 -translate-y-1/2 z-20">{rightSlot}</div>}
    </div>
  );
}

function GoldPlaqueButton({
  label,
  onClick,
  disabled = false,
  variant = 'gold',
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'gold' | 'silver';
}) {
  const isSilver = variant === 'silver';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative w-full max-w-[330px] mx-auto min-h-[50px] px-6 py-2.5 rounded-2xl flex items-center justify-center font-extrabold text-base tracking-wide transition-all ${
        disabled ? 'cursor-not-allowed opacity-90' : 'cursor-pointer hover:brightness-105 active:scale-[0.985]'
      }`}
      style={{
        background: isSilver
          ? 'linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 48%, #94A3B8 100%)'
          : 'linear-gradient(180deg, #FFF3B4 0%, #F5CA5C 48%, #C88A18 100%)',
        border: isSilver ? '2px solid #E2E8F0' : '2px solid #FFF2B8',
        boxShadow: isSilver
          ? 'inset 0 2px 2px rgba(255,255,255,0.85), inset 0 -2px 4px rgba(71,85,105,0.45), 0 6px 16px rgba(0,0,0,0.5)'
          : 'inset 0 2px 2px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(120,65,5,0.5), 0 8px 20px rgba(0,0,0,0.55)',
        color: isSilver ? '#5B626E' : '#3A1903',
        textShadow: isSilver
          ? '0 1px 0 rgba(255,255,255,0.65)'
          : '0 1px 0 rgba(255,244,195,0.75)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-[3px] rounded-xl border"
        style={{
          borderColor: isSilver ? 'rgba(255,255,255,0.45)' : 'rgba(130,72,8,0.28)',
        }}
      />
      <span className="relative z-10">{label}</span>
    </button>
  );
}

export function InviteFriendsView({
  activeId,
  ledger: passedLedger,
  linkedToInviterId,
  onBindInviteCode,
  onClaimRewards,
  onShowToast,
  onBack,
}: InviteFriendsViewProps) {
  const ledger = passedLedger ?? createEmptyInviterLedger(activeId);
  const [viewMode, setViewMode] = useState<'rules' | 'records'>('rules');
  const [rulesPopupOpen, setRulesPopupOpen] = useState(false);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [bindInput, setBindInput] = useState('');

  const myInviteCode = makeInviteCode(activeId);
  const myInviteUrl = makeInviteShareUrl(activeId);
  const canClaim = ledger.claimableCoins > 0;

  const handleCopyInviteLink = () => {
    navigator.clipboard?.writeText(myInviteUrl).catch(() => {});
    setCopiedLink(true);
    onShowToast(`Invite link copied: ${myInviteUrl}`);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCopyInviteCode = () => {
    navigator.clipboard?.writeText(myInviteCode).catch(() => {});
    setCopiedCode(true);
    onShowToast(`Invite code copied: ${myInviteCode}`);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleInviteFriendsNow = () => {
    navigator.clipboard?.writeText(myInviteUrl).catch(() => {});
    setShareSheetOpen(true);
    onShowToast(`Share link copied! Code: ${myInviteCode}`);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'MYAW CHAT · Invite Friends & Get Coins',
          text: `Join me on MYAW CHAT using code ${myInviteCode}!`,
          url: myInviteUrl,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    handleCopyInviteLink();
  };

  return (
    <div
      className="min-h-screen w-full text-white pb-24 -mx-4 px-4 pt-3 relative overflow-x-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 12%, #7D0B12 0%, #440407 48%, #210203 100%)',
      }}
    >
      {/* VIEW 1: INVITE FRIENDS TO GET COINS (REWARD RULES) */}
      {viewMode === 'rules' && (
        <div className="max-w-md mx-auto space-y-4">
          {/* Top Navigation Bar + Gold 3D Headline */}
          <div className="relative pt-1 pb-1">
            <div className="flex items-center justify-between gap-2 mb-1">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#FFE999] hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={() => setViewMode('records')}
                className="min-h-[38px] px-3.5 rounded-full flex items-center gap-1 text-xs font-extrabold border border-[#F5CF6C]/80 shadow-[0_4px_12px_rgba(0,0,0,0.45)] active:scale-95 transition-transform cursor-pointer"
                style={{
                  background: 'linear-gradient(180deg, #9A1118 0%, #5B0509 100%)',
                  color: '#FFF1B8',
                }}
              >
                <span>My Invitation</span>
                {ledger.claimableCoins > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#FFE169] text-[#3B1702] text-[10px] font-black tabular-nums">
                    {formatInviteRewardShort(ledger.claimableCoins)}
                  </span>
                )}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <h1
              className="text-center text-[30px] leading-[1.08] font-black tracking-tight px-2"
              style={{
                background: 'linear-gradient(180deg, #FFFDF0 0%, #FFE27A 45%, #F2A829 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 3px 0 rgba(95,30,4,0.95)) drop-shadow(0 6px 14px rgba(0,0,0,0.65))',
              }}
            >
              Invite friends
              <br />
              to Get Coins
            </h1>
          </div>

          <>
              {/* Hero Crimson Curtains + Overflowing Gold Treasure Chest */}
              <div
                className="relative rounded-3xl overflow-hidden border border-[#F5CA62]/45 shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
                style={{
                  background: 'radial-gradient(circle at 50% 45%, #8F1018 0%, #3E0407 85%)',
                }}
              >
                <img
                  src={INVITE_TREASURE_HERO_IMAGE}
                  alt="Golden Treasure Chest overflowing with Coins"
                  referrerPolicy="no-referrer"
                  className="w-full h-56 sm:h-64 object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(48,4,7,0) 0%, rgba(48,4,7,0.88) 100%)',
                  }}
                />
              </div>

              {/* Reward Rules Section */}
              <div className="relative pt-5">
                <div className="relative z-20 -mb-5">
                  <OrnateCrimsonRibbon title="Reward Rules" />
                </div>

                <div
                  className="rounded-3xl p-2.5 pt-8 shadow-[0_16px_34px_rgba(0,0,0,0.65)]"
                  style={{
                    background: 'linear-gradient(180deg, #57070B 0%, #2C0305 100%)',
                    border: '2px solid #F6CF6E',
                  }}
                >
                  <div
                    className="rounded-2xl p-3 space-y-2.5"
                    style={{
                      background:
                        'linear-gradient(180deg, #F6DDA0 0%, #E7BF69 48%, #CC9537 100%)',
                      boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.65)',
                    }}
                  >
                    {/* Table Header */}
                    <div className="grid grid-cols-[1.35fr_1fr] items-center px-2 pb-1.5 border-b border-[#8C5A14]/30 text-sm font-extrabold text-[#471D03]">
                      <span className="text-center">Rule</span>
                      <span className="text-center border-l border-[#8C5A14]/35">Rewards</span>
                    </div>

                    {/* Rule 1 */}
                    <button
                      type="button"
                      onClick={() => setViewMode('records')}
                      className="w-full min-h-[56px] rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-all hover:brightness-105 active:scale-[0.99] cursor-pointer"
                      style={{
                        background: 'linear-gradient(180deg, #BA8E50 0%, #9E7339 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,244,205,0.35)',
                      }}
                    >
                      <span className="text-[13px] font-semibold text-[#FFF8E6] leading-snug">
                        Invite 1 Friend
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-sm font-extrabold tabular-nums text-[#FFF9E2]">
                          {INVITE_SIGNUP_REWARD_COINS}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#FFE99E]" />
                      </div>
                    </button>

                    {/* Rule 2 */}
                    <button
                      type="button"
                      onClick={() => setViewMode('records')}
                      className="w-full min-h-[64px] rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-all hover:brightness-105 active:scale-[0.99] cursor-pointer"
                      style={{
                        background: 'linear-gradient(180deg, #BA8E50 0%, #9E7339 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,244,205,0.35)',
                      }}
                    >
                      <span className="text-[13px] font-semibold text-[#FFF8E6] leading-snug">
                        Your friend&apos;s recharge amount exceeds{' '}
                        <span className="font-extrabold tabular-nums text-[#FFFDF5]">
                          {INVITE_RECHARGE_THRESHOLD_COINS}
                        </span>{' '}
                        Coins.
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-sm font-extrabold tabular-nums text-[#FFF9E2]">
                          {INVITE_RECHARGE_BONUS_COINS}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#FFE99E]" />
                      </div>
                    </button>

                    {/* Rule 3 */}
                    <button
                      type="button"
                      onClick={() => setViewMode('records')}
                      className="w-full min-h-[56px] rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-all hover:brightness-105 active:scale-[0.99] cursor-pointer"
                      style={{
                        background: 'linear-gradient(180deg, #BA8E50 0%, #9E7339 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,244,205,0.35)',
                      }}
                    >
                      <span className="text-[13px] font-semibold text-[#FFF8E6] leading-snug">
                        Gifts Sent by Friends
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <GoldCoinEmblem size={18} />
                        <span className="text-sm font-extrabold tabular-nums text-[#FFF9E2]">
                          {Math.round(INVITE_GIFT_COMMISSION_RATE * 100)}%
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#FFE99E]" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom CTA Button */}
              <div className="pt-2 space-y-2.5">
                <GoldPlaqueButton
                  label="Invite friends now"
                  onClick={handleInviteFriendsNow}
                />

                <button
                  type="button"
                  onClick={() => setViewMode('records')}
                  className="w-full max-w-[330px] mx-auto min-h-[44px] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-[#FFE89F] border border-[#F5CA62]/45 bg-[#3D0609]/80 hover:bg-[#52080C] transition-colors cursor-pointer"
                >
                  <span>
                    View My Invitation ({ledger.invitedFriends.length} Invited ·{' '}
                    {formatInviteRewardShort(ledger.claimableCoins)} Claimable)
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
        </div>
      )}

      {/* VIEW 2: MY INVITATION & INVITED RECORD */}
      {viewMode === 'records' && (
        <div className="max-w-md mx-auto space-y-4">
          {/* Ornate Top Header */}
          <OrnateCrimsonRibbon
            title="My Invitation"
            leftSlot={
              <button
                type="button"
                onClick={() => setViewMode('rules')}
                aria-label="Back to Reward Rules"
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#FFE999] hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            }
          />

          <>
              {/* Summary Crimson/Gold Card */}
              <div
                className="rounded-3xl p-3 space-y-4 shadow-[0_16px_34px_rgba(0,0,0,0.65)]"
                style={{
                  background: 'linear-gradient(180deg, #56070B 0%, #2C0305 100%)',
                  border: '2px solid #F6CF6E',
                }}
              >
                {/* Top Gold Subcard: Total Invitation | Total Rewards */}
                <div
                  className="rounded-2xl px-3 py-4 grid grid-cols-2 items-center relative"
                  style={{
                    background:
                      'linear-gradient(180deg, #F8E2A8 0%, #E7BF69 52%, #C99132 100%)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.75)',
                  }}
                >
                  <div className="flex flex-col items-center justify-center gap-1 pr-2">
                    <span className="text-xs font-bold text-[#4A1E04]">Total Invitation</span>
                    <span className="text-2xl font-black tabular-nums text-[#361302]">
                      {ledger.invitedFriends.length}
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-1 pl-2 border-l border-[#8A5612]/35">
                    <span className="text-xs font-bold text-[#4A1E04]">Total Rewards</span>
                    <div className="flex items-center gap-1.5">
                      <GoldCoinEmblem size={20} />
                      <span
                        className="text-xl font-black tabular-nums text-[#361302]"
                        title={`${ledger.totalRewardsCoins.toLocaleString()} Coins`}
                      >
                        {ledger.totalRewardsCoins.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Claimable Rewards Center */}
                <div className="text-center space-y-2.5 pb-1">
                  <p className="text-sm font-bold text-[#FFF3D1]">Claimable Rewards</p>
                  <div className="flex items-center justify-center gap-2">
                    <GoldCoinEmblem size={26} />
                    <span className="text-3xl font-black tabular-nums text-[#FFF9E6]">
                      {ledger.claimableCoins.toLocaleString()}
                    </span>
                  </div>

                  <div className="pt-1">
                    <GoldPlaqueButton
                      label="Claim Now"
                      variant={canClaim ? 'gold' : 'silver'}
                      disabled={!canClaim}
                      onClick={() => {
                        const res = onClaimRewards();
                        onShowToast(res.message);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Invited Record Section */}
              <div className="relative pt-4">
                <div className="relative z-20 -mb-5">
                  <OrnateCrimsonRibbon
                    title="Invited Record"
                    rightSlot={
                      <button
                        type="button"
                        onClick={() => setRulesPopupOpen(true)}
                        aria-label="Invitation Record Rules"
                        className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer hover:brightness-110 active:scale-95 transition-all"
                      >
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-[#F6CF6E] shadow-md"
                          style={{
                            background: 'linear-gradient(180deg, #981118 0%, #520408 100%)',
                          }}
                        >
                          <HelpCircle className="w-4 h-4 text-[#FFF1B8]" />
                        </span>
                      </button>
                    }
                  />
                </div>

                <div
                  className="rounded-3xl p-3 pt-8 shadow-[0_16px_34px_rgba(0,0,0,0.65)]"
                  style={{
                    background: 'linear-gradient(180deg, #62080D 0%, #2C0305 100%)',
                    border: '2px solid #F6CF6E',
                  }}
                >
                  {/* Column Headers */}
                  <div className="grid grid-cols-[1.35fr_0.9fr_0.85fr_0.95fr] items-start gap-1 pb-2.5 border-b border-white/10 text-center">
                    <span className="text-xs font-extrabold text-[#FFF5DA] text-left pl-1 pt-1">
                      Name/ID
                    </span>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-xs font-extrabold text-[#FFF5DA]">Recharge</span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#4D7C0F] text-[#ECFCCB] text-[10px] font-black leading-none border border-[#A3E635]/40">
                        ≥1.5B
                        <GoldCoinEmblem size={11} />
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-[#FFF5DA] leading-tight pt-0.5">
                      Send
                      <br />
                      gifts
                    </span>
                    <span className="text-xs font-extrabold text-[#FFF5DA] text-right pr-1 pt-1">
                      Reward
                    </span>
                  </div>

                  {/* Invited Friends Rows */}
                  {ledger.invitedFriends.length === 0 ? (
                    <div className="py-10 px-3 text-center space-y-2">
                      <p className="text-xs font-semibold text-[#FFE6B0]/85 leading-relaxed">
                        No invited friends yet. Share your invite link or code to earn{' '}
                        <span className="font-extrabold text-[#FFD700]">450,000,000</span> Coins per
                        friend!
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/10 max-h-[320px] overflow-y-auto">
                      {ledger.invitedFriends.map((friend) => {
                        const hitRecharge =
                          friend.rechargeBonusAwarded ||
                          friend.rechargedCoins >= INVITE_RECHARGE_THRESHOLD_COINS;
                        return (
                          <div
                            key={friend.friendId}
                            className="grid grid-cols-[1.35fr_0.9fr_0.85fr_0.95fr] items-center gap-1 py-3 px-1"
                          >
                            <div className="min-w-0 pr-1">
                              <p className="text-xs font-bold text-[#FFE8B6] truncate">
                                {friend.friendName}
                              </p>
                              <p className="text-[11px] font-mono text-white/75 truncate">
                                ID:{friend.friendId}
                              </p>
                            </div>

                            <div className="flex justify-center">
                              {hitRecharge ? (
                                <span
                                  className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow"
                                  title="Recharge target achieved"
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </span>
                              ) : (
                                <span
                                  className="w-5 h-5 rounded-full bg-[#D1D5DB]/80 text-[#374151] flex items-center justify-center text-xs font-black"
                                  title="Recharge below 1.5B"
                                >
                                  –
                                </span>
                              )}
                            </div>

                            <div className="flex justify-center">
                              {friend.hasSentGifts ? (
                                <span
                                  className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow"
                                  title="Sent gifts (5% commission active)"
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </span>
                              ) : (
                                <span
                                  className="w-5 h-5 rounded-full bg-[#D1D5DB]/80 text-[#374151] flex items-center justify-center text-xs font-black"
                                  title="No gifts sent yet"
                                >
                                  –
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-end gap-1">
                              <GoldCoinEmblem size={15} />
                              <span
                                className="text-xs font-extrabold tabular-nums text-[#FFF3D1]"
                                title={`${friend.rewardCoins.toLocaleString()} Coins`}
                              >
                                {formatInviteRewardShort(friend.rewardCoins)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom CTA Button */}
              <div className="pt-2">
                <GoldPlaqueButton
                  label="Invite friends now"
                  onClick={handleInviteFriendsNow}
                />
              </div>
            </>
        </div>
      )}

      {/* INVITATION RECORD RULES POPUP MODAL (? button) */}
      {rulesPopupOpen && (
        <div
          onClick={() => setRulesPopupOpen(false)}
          className="fixed inset-0 z-[180] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm pt-5"
          >
            <div className="relative z-20 -mb-5">
              <OrnateCrimsonRibbon title="Invitation Record" />
            </div>

            <div
              className="rounded-3xl p-5 pt-9 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
              style={{
                background: 'linear-gradient(180deg, #720A10 0%, #3E0306 100%)',
                border: '2px solid #F6CF6E',
                boxShadow:
                  'inset 0 0 0 3px rgba(246,207,110,0.22), 0 24px 60px rgba(0,0,0,0.85)',
              }}
            >
              <div className="space-y-4 text-[14px] leading-relaxed font-medium text-[#FFF7E6]">
                <p>
                  After successfully inviting a user, you will see the user&apos;s basic information
                  and the number of coins you have earned from them.
                </p>
                <p>
                  Please note, if the user has any of the following conditions, the binding will be
                  considered unsuccessful, and you will not be able to see their information or
                  earn rewards:
                </p>
                <ol className="space-y-1.5">
                  <li>1.The invited user registers a new account repeatedly.</li>
                  <li>2.The invited user&apos;s registration time exceeds 72 hours.</li>
                  <li>3.The invited user has already been invited by someone else.</li>
                </ol>
              </div>

              <div className="pt-1">
                <GoldPlaqueButton
                  label="Confirm"
                  onClick={() => setRulesPopupOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INVITE FRIENDS NOW SHARE & LINK BINDING MODAL */}
      {shareSheetOpen && (
        <div
          onClick={() => setShareSheetOpen(false)}
          className="fixed inset-0 z-[180] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-[0_-12px_40px_rgba(0,0,0,0.8)]"
            style={{
              background: 'linear-gradient(180deg, #5F070C 0%, #270305 100%)',
              border: '2px solid #F6CF6E',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#FFF1B8]">
                Invite Friends · Sharing Policy
              </h3>
              <button
                type="button"
                onClick={() => setShareSheetOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Invite Code Box */}
            <div className="rounded-2xl bg-black/45 border border-[#F5CA62]/45 p-3 space-y-2">
              <p className="text-[11px] font-bold text-[#FFE28A]">Your Invitation Code</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-black text-[#FFD700]">
                  {myInviteCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyInviteCode}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F4C552] text-[#351503] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedCode ? 'Copied' : 'Copy Code'}
                </button>
              </div>
            </div>

            {/* Invite Link Box */}
            <div className="rounded-2xl bg-black/45 border border-[#F5CA62]/45 p-3 space-y-2">
              <p className="text-[11px] font-bold text-[#FFE28A]">Your Invitation Link</p>
              <p className="text-[11px] font-mono text-white/85 break-all">{myInviteUrl}</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="min-h-[44px] rounded-xl bg-white/10 border border-[#F5CA62]/50 text-[#FFF1B8] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/15"
                >
                  <Link2 className="w-4 h-4" />
                  {copiedLink ? 'Link Copied ✓' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#FFF0A6] via-[#F2C14E] to-[#C88B1B] text-[#381603] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Share Now
                </button>
              </div>
            </div>

            {/* Bind Friend's Invite Code (for invited friends within 72h) */}
            <div className="rounded-2xl bg-black/45 border border-[#F5CA62]/35 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#FFE89F]">
                  Bind Inviter Code / Link
                </p>
                {linkedToInviterId ? (
                  <span className="text-[11px] font-mono font-bold text-[#6EE7B7]">
                    Bound: #{linkedToInviterId} ✓
                  </span>
                ) : (
                  <span className="text-[11px] text-white/60">Within 72h only</span>
                )}
              </div>

              {linkedToInviterId ? (
                <p className="text-xs text-[#6EE7B7]">
                  Your account is already invited by User ID: {linkedToInviterId}.
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={bindInput}
                    onChange={(e) => setBindInput(e.target.value)}
                    placeholder="Enter inviter code or link"
                    className="flex-1 min-h-[44px] rounded-xl bg-black/55 border border-[#F5CA62]/45 px-3 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = onBindInviteCode(bindInput);
                      onShowToast(res.message);
                      if (res.ok) {
                        setBindInput('');
                        setShareSheetOpen(false);
                      }
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-[#F4C552] text-[#351503] font-extrabold text-xs cursor-pointer shrink-0"
                  >
                    Bind
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
