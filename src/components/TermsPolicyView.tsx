import React from 'react';
import {
  ShieldCheck,
  MessageSquareHeart,
  Gift,
  Coins,
  Users,
  Wallet,
  Ban,
  Lock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { RewardsPolicySection } from './RoleEntryOverlay';

export interface PolicySection {
  number: string;
  title: string;
  body: string;
  bullets?: string[];
  highlight?: string;
  iconKey: 'eligibility' | 'room' | 'gifts' | 'agency' | 'bd' | 'withdrawal' | 'anticheat' | 'privacy';
}

export const TERMS_AND_PRIVACY_SECTIONS: PolicySection[] = [
  {
    number: '1',
    title: 'ELIGIBILITY',
    body: 'This app is for users 18 years old and above. By using this app, you agree to these terms.',
    iconKey: 'eligibility',
  },
  {
    number: '2',
    title: 'ROOM POLICY',
    body: 'This app is for respectful chat and friendship. Any room name, cover, content or comments containing vulgar, sexual, political or abusive content will be punished.',
    iconKey: 'room',
  },
  {
    number: '3',
    title: 'GIFTS & COINS',
    body: 'All fixed gifts must reach the receiver 100%. No division, no commission, no agency cut.',
    iconKey: 'gifts',
  },
  {
    number: '4',
    title: 'RECHARGE AGENCY',
    body: 'Recharge is based on 1$ = 500M Coins.',
    bullets: [
      '$200 = 100B + 10% Bonus',
      '$300 = 150B + 12% Bonus',
      '$500 = 250B + 14% Bonus',
      '$1000 = 500B + 18% Bonus',
    ],
    highlight: 'Reward: Agent Frame + Badge',
    iconKey: 'agency',
  },
  {
    number: '5',
    title: 'INVITATION - BD POLICY',
    body: 'To activate 20 accounts, the invitation must be valid within 72 hours, first time only, and not invited by another user before.',
    iconKey: 'bd',
  },
  {
    number: '6',
    title: 'WITHDRAWAL',
    body: 'Withdrawal requests are reviewed manually by admin, then paid via USDT / Binance / PayPal.',
    iconKey: 'withdrawal',
  },
  {
    number: '7',
    title: 'ANTI-CHEAT & BAN POLICY',
    body: 'Any hack, mod, bot, script, fake recharge, fake accounts or game cheating will lead to wallet freeze, account ban, device ban and removal of all fake coins.',
    iconKey: 'anticheat',
  },
  {
    number: '8',
    title: 'PRIVACY',
    body: 'We collect only your account info, recharge info and withdrawal info to run the app. We do not sell your data. Be careful of fraud, never deposit on behalf of others, keep your money safe. Inspectors are online 24 hours.',
    iconKey: 'privacy',
  },
];

function renderSectionIcon(iconKey: PolicySection['iconKey']) {
  const cls = 'w-4 h-4 text-[#FFE999]';
  switch (iconKey) {
    case 'eligibility':
      return <ShieldCheck className={cls} />;
    case 'room':
      return <MessageSquareHeart className={cls} />;
    case 'gifts':
      return <Gift className={cls} />;
    case 'agency':
      return <Coins className={cls} />;
    case 'bd':
      return <Users className={cls} />;
    case 'withdrawal':
      return <Wallet className={cls} />;
    case 'anticheat':
      return <Ban className={cls} />;
    case 'privacy':
      return <Lock className={cls} />;
  }
}

export function TermsPolicyContent() {
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-gradient-to-br from-[#063A3E] via-[#042326] to-[#0A1014] border border-[#D4AF37]/60 p-4 text-center space-y-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[11px] font-extrabold text-[#FFE999]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>MYAW CHAT OFFICIAL RULES · 18+</span>
        </div>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-gold-metallic tracking-wide">
          TERMS & PRIVACY POLICY
        </h3>
        <p className="text-xs text-[#7FE8D8]">
          Please review all official platform rules, agency rates, and safety guidelines below.
        </p>
      </div>

      <div className="space-y-2.5">
        {TERMS_AND_PRIVACY_SECTIONS.map((sec) => (
          <div
            key={sec.number}
            className="rounded-2xl bg-[#11191D] border border-[#D4AF37]/30 p-4 space-y-2 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0B4F48] to-[#052622] border border-[#D4AF37]/60 flex items-center justify-center shrink-0">
                {renderSectionIcon(sec.iconKey)}
              </div>
              <h4 className="text-xs sm:text-sm font-extrabold tracking-wide text-[#FFE999]">
                {sec.number}. {sec.title}
              </h4>
            </div>

            <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed">
              {sec.body}
            </p>

            {sec.bullets && sec.bullets.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                {sec.bullets.map((line) => (
                  <div
                    key={line}
                    className="rounded-xl bg-black/40 border border-[#00C2A8]/25 px-3 py-1.5 text-xs font-mono font-bold text-[#6EE7B7]"
                  >
                    {line}
                  </div>
                ))}
              </div>
            )}

            {sec.highlight && (
              <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 px-3 py-1.5 text-xs font-extrabold text-[#FFE999] inline-block">
                {sec.highlight}
              </div>
            )}
          </div>
        ))}
      </div>

      <RewardsPolicySection />

      <div className="rounded-2xl bg-gradient-to-r from-[#04362C] to-[#062229] border border-[#00C2A8]/45 p-3.5 flex items-center gap-2.5">
        <CheckCircle2 className="w-5 h-5 text-[#00C2A8] shrink-0" />
        <p className="text-xs sm:text-[13px] font-bold text-[#E0F7F4]">
          By using this app, you agree to all policies above.
        </p>
      </div>
    </div>
  );
}

export function TermsPolicyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[86dvh] rounded-3xl bg-[#0A1013] border border-[#D4AF37]/60 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-[#071D20]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FFE999]" />
            <span className="text-sm font-extrabold text-[#FFE999]">
              Terms & Privacy Policy
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Terms and Privacy Policy"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto">
          <TermsPolicyContent />
        </div>

        <div className="px-4 py-3 border-t border-white/10 bg-[#071D20]">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#003B3F] font-extrabold text-sm cursor-pointer"
          >
            I Understand & Close
          </button>
        </div>
      </div>
    </div>
  );
}
