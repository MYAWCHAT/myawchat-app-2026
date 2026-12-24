import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ShieldCheck,
  CheckCircle2,
  X,
  Loader2,
  Lock,
  CreditCard,
  MapPin,
  Sparkles,
  History,
  MessageCircleHeart,
  Copy,
  Check,
  Upload,
  AlertTriangle,
  Clock,
  Ban,
  MessageCircle,
  Phone,
  Send,
  BadgeDollarSign,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GOOGLE_PAY_PRO_PACKS, GooglePayProPack } from '../data/smixeData';
import {
  AgencySendHistoryItem,
  ManagedUserRecord,
  OWNER_ACCOUNT_ID,
  RECHARGE_AGENCY_PACKAGES,
  RECHARGE_AGENCY_RATE_LABEL,
  RECHARGE_AGENCY_USDT_WALLETS,
  RechargeAgencyOrder,
  RechargeAgencyPackageUsd,
} from '../data/officialPanelData';
import {
  RECHARGE_AGENCY_BANNER_IMAGE,
  RECHARGE_AGENCY_POSTER_IMAGE,
} from '../data/bannerData';
import { OFFICIAL_MASCOT_IMAGE } from './SmixeCatMascot';

export interface DiamondRecordEntry {
  id: string;
  userId: string;
  title: string;
  amount: number;
  timestamp: string;
  sublabel?: string;
}

export interface CoinRecordEntry {
  id: string;
  userId: string;
  orderId: string;
  method: string;
  coins: number;
  priceText: string;
  time: string;
}

export interface DiamondExchangeResult {
  ok: boolean;
  diamondsExchanged: number;
  userCoinsReceived: number;
  officialCoinsSent: number;
  message: string;
}

export const DIAMOND_EXCHANGE_OPTIONS = [
  { id: 'ex-100m', displayCoins: 33_000_000, diamonds: 100_000_000 },
  { id: 'ex-300m', displayCoins: 99_000_000, diamonds: 300_000_000 },
  { id: 'ex-600m', displayCoins: 180_000_000, diamonds: 600_000_000 },
  { id: 'ex-1b', displayCoins: 330_000_000, diamonds: 1_000_000_000 },
  { id: 'ex-3b', displayCoins: 990_000_000, diamonds: 3_000_000_000 },
  { id: 'ex-10b', displayCoins: 3_300_000_000, diamonds: 10_000_000_000 },
] as const;

export interface FirstRechargePack {
  id: 'fr-vip2' | 'fr-vip3' | 'fr-vip4';
  priceText: string;
  priceAmount: number;
  vipLevel: 2 | 3 | 4;
  durationDays: 5;
  baseCoins: number;
  bonusCoins: number;
  totalCoins: number;
}

export interface FirstRechargeClaimRecord {
  userId: string;
  monthKey: string;
  packId: string;
  vipLevel: number;
  totalCoins: number;
  claimedAt: string;
  vipExpiresAt: string;
  vipExpiresAtMs: number;
}

export const FIRST_RECHARGE_PACKS: FirstRechargePack[] = [
  {
    id: 'fr-vip2',
    priceText: '$0.99',
    priceAmount: 0.99,
    vipLevel: 2,
    durationDays: 5,
    baseCoins: 480_000_000,
    bonusCoins: 480_000_000,
    totalCoins: 960_000_000,
  },
  {
    id: 'fr-vip3',
    priceText: '$4.99',
    priceAmount: 4.99,
    vipLevel: 3,
    durationDays: 5,
    baseCoins: 2_380_000_000,
    bonusCoins: 2_380_000_000,
    totalCoins: 4_760_000_000,
  },
  {
    id: 'fr-vip4',
    priceText: '$9.99',
    priceAmount: 9.99,
    vipLevel: 4,
    durationDays: 5,
    baseCoins: 4_750_000_000,
    bonusCoins: 4_750_000_000,
    totalCoins: 9_500_000_000,
  },
];

interface WalletViewProps {
  coins: number;
  diamonds: number;
  wealthLevel: number;
  svipLevel: number;
  activeUserId?: string;
  userName?: string;
  isOfficialViewer?: boolean;
  officialExchangeWallet?: number;
  diamondRecords?: DiamondRecordEntry[];
  coinRecords?: CoinRecordEntry[];
  firstRechargeClaimThisMonth?: FirstRechargeClaimRecord | null;
  onPurchaseFirstRechargePack?: (pack: FirstRechargePack) => {
    ok: boolean;
    message: string;
    claim?: FirstRechargeClaimRecord;
  };
  onExchangeDiamonds?: (diamondAmount: number) => DiamondExchangeResult;
  onAddCoins: (amount: number, label: string, svipReward?: number) => void;
  onAddDiamonds?: (amount: number, label: string) => void;
  isOwner?: boolean;
  managedUsers?: ManagedUserRecord[];
  agencyOrders?: RechargeAgencyOrder[];
  agencySendHistory?: AgencySendHistoryItem[];
  isDeviceBanned?: boolean;
  onSubmitAgencyOrder?: (input: {
    packageUsd: RechargeAgencyPackageUsd;
    usdtNetwork: 'TRC20' | 'BEP20';
    txid: string;
    proofText?: string;
    proofImageUrl?: string;
    whatsapp?: string;
  }) => { ok: boolean; message: string; order?: RechargeAgencyOrder };
  onReviewAgencyOrder?: (
    orderId: string,
    decision: 'APPROVE' | 'REJECT' | 'FAKE_TXID',
    reason?: string
  ) => { ok: boolean; message: string };
  onShowToast: (msg: string) => void;
  openOfficialAgentSignal?: number;
  onBack: () => void;
}

interface PendingPurchase {
  title: string;
  coins: number;
  priceLabel: string;
  priceAmount: number;
  svipReward?: number;
  methodName: string;
}

interface RechargeRecordItem {
  id: string;
  orderId: string;
  method: string;
  coins: number;
  priceText: string;
  time: string;
}

/**
 * Realistic 3D Gold Coins & Treasure Chest Artwork for the 6 Google Pay Pro Cards
 */
function CoinPackArtwork({ variant }: { variant: GooglePayProPack['artVariant'] }) {
  if (variant === 'coin1') {
    return (
      <svg viewBox="0 0 80 64" className="w-16 h-12 mx-auto drop-shadow-[0_4px_8px_rgba(234,179,8,0.45)]">
        <defs>
          <radialGradient id="c1g" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFDE4" />
            <stop offset="45%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <ellipse cx="40" cy="34" rx="22" ry="18" fill="#92400E" />
        <ellipse cx="40" cy="30" rx="22" ry="18" fill="url(#c1g)" stroke="#FEF08A" strokeWidth="1.5" />
        <ellipse cx="40" cy="30" rx="16" ry="13" fill="none" stroke="#B45309" strokeWidth="1.2" opacity="0.6" />
        <path d="M40 20L43 27L50 28L45 33L46 40L40 36L34 40L35 33L30 28L37 27Z" fill="#FFFBEB" opacity="0.9" />
      </svg>
    );
  }

  if (variant === 'coin2') {
    return (
      <svg viewBox="0 0 88 64" className="w-16 h-12 mx-auto drop-shadow-[0_4px_8px_rgba(234,179,8,0.45)]">
        <defs>
          <radialGradient id="c2g" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFDE4" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <ellipse cx="52" cy="38" rx="20" ry="15" fill="#92400E" />
        <ellipse cx="52" cy="34" rx="20" ry="15" fill="url(#c2g)" stroke="#FEF08A" strokeWidth="1.3" />
        <ellipse cx="34" cy="30" rx="20" ry="15" fill="#92400E" />
        <ellipse cx="34" cy="26" rx="20" ry="15" fill="url(#c2g)" stroke="#FEF08A" strokeWidth="1.5" />
        <path d="M34 17L36.5 23L43 24L38 28L39.5 34L34 31L28.5 34L30 28L25 24L31.5 23Z" fill="#FFFBEB" opacity="0.9" />
      </svg>
    );
  }

  if (variant === 'coin4') {
    return (
      <svg viewBox="0 0 96 64" className="w-18 h-12 mx-auto drop-shadow-[0_4px_8px_rgba(234,179,8,0.5)]">
        <defs>
          <radialGradient id="c4g" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFDE4" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        {[
          { x: 26, y: 42 },
          { x: 66, y: 42 },
          { x: 42, y: 34 },
          { x: 56, y: 24 },
        ].map((c, idx) => (
          <g key={idx}>
            <ellipse cx={c.x} cy={c.y + 4} rx="15" ry="11" fill="#92400E" />
            <ellipse cx={c.x} cy={c.y} rx="15" ry="11" fill="url(#c4g)" stroke="#FEF08A" strokeWidth="1.2" />
            <path
              d={`M${c.x} ${c.y - 6}L${c.x + 2} ${c.y - 1.5}L${c.x + 7} ${c.y - 1}L${c.x + 3} ${c.y + 2.5}L${c.x + 4} ${c.y + 7}L${c.x} ${c.y + 4.5}L${c.x - 4} ${c.y + 7}L${c.x - 3} ${c.y + 2.5}L${c.x - 7} ${c.y - 1}L${c.x - 2} ${c.y - 1.5}Z`}
              fill="#FFFBEB"
              opacity="0.88"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (variant === 'pile') {
    return (
      <svg viewBox="0 0 96 64" className="w-18 h-12 mx-auto drop-shadow-[0_4px_10px_rgba(234,179,8,0.55)]">
        <defs>
          <radialGradient id="cpg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFDE4" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        {[
          { x: 24, y: 42 },
          { x: 48, y: 46 },
          { x: 70, y: 40 },
          { x: 32, y: 31 },
          { x: 60, y: 29 },
          { x: 46, y: 21 },
        ].map((c, idx) => (
          <g key={idx}>
            <ellipse cx={c.x} cy={c.y + 3.5} rx="14" ry="10" fill="#92400E" />
            <ellipse cx={c.x} cy={c.y} rx="14" ry="10" fill="url(#cpg)" stroke="#FEF08A" strokeWidth="1.2" />
          </g>
        ))}
      </svg>
    );
  }

  if (variant === 'chest1') {
    return (
      <svg viewBox="0 0 100 66" className="w-20 h-13 mx-auto drop-shadow-[0_5px_10px_rgba(180,83,9,0.5)]">
        <defs>
          <linearGradient id="ch1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
        </defs>
        {/* Chest Body */}
        <rect x="28" y="28" width="54" height="28" rx="5" fill="#7F1D1D" stroke="url(#ch1)" strokeWidth="2.5" />
        {/* Open Lid */}
        <path d="M26 28C28 12 82 12 84 28Z" fill="#991B1B" stroke="url(#ch1)" strokeWidth="2.5" />
        {/* Gold Bands */}
        <rect x="40" y="16" width="5" height="40" fill="url(#ch1)" />
        <rect x="65" y="16" width="5" height="40" fill="url(#ch1)" />
        <rect x="50" y="28" width="10" height="8" rx="2" fill="#FEF08A" stroke="#78350F" strokeWidth="1" />
        {/* Overflowing Gold Coins */}
        {[
          { x: 24, y: 48 },
          { x: 34, y: 44 },
          { x: 28, y: 53 },
          { x: 44, y: 50 },
          { x: 54, y: 30 },
        ].map((c, idx) => (
          <g key={idx}>
            <ellipse cx={c.x} cy={c.y + 2} rx="9" ry="6.5" fill="#92400E" />
            <ellipse cx={c.x} cy={c.y} rx="9" ry="6.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 108 68" className="w-22 h-13 mx-auto drop-shadow-[0_6px_12px_rgba(202,138,4,0.55)]">
      {/* Back Chest */}
      <rect x="14" y="24" width="44" height="24" rx="4" fill="#7F1D1D" stroke="#FACC15" strokeWidth="2" />
      <path d="M12 24C14 10 58 10 60 24Z" fill="#991B1B" stroke="#FACC15" strokeWidth="2" />
      <rect x="24" y="14" width="4" height="34" fill="#FDE047" />
      <rect x="44" y="14" width="4" height="34" fill="#FDE047" />
      {/* Front Chest */}
      <rect x="44" y="30" width="52" height="28" rx="5" fill="#991B1B" stroke="#FEF08A" strokeWidth="2.5" />
      <path d="M42 30C44 15 96 15 98 30Z" fill="#B91C1C" stroke="#FEF08A" strokeWidth="2.5" />
      <rect x="56" y="19" width="5" height="39" fill="#FDE047" />
      <rect x="79" y="19" width="5" height="39" fill="#FDE047" />
      <rect x="66" y="30" width="9" height="8" rx="2" fill="#FFFBEB" stroke="#92400E" strokeWidth="1" />
      {/* Coins */}
      {[
        { x: 22, y: 50 },
        { x: 34, y: 54 },
        { x: 46, y: 52 },
        { x: 38, y: 45 },
      ].map((c, idx) => (
        <g key={idx}>
          <ellipse cx={c.x} cy={c.y + 2} rx="9" ry="6.5" fill="#92400E" />
          <ellipse cx={c.x} cy={c.y} rx="9" ry="6.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

export function WalletView({
  coins,
  diamonds,
  wealthLevel,
  svipLevel,
  activeUserId = '10000',
  userName = 'OFFICIEL',
  isOwner = false,
  diamondRecords = [],
  coinRecords = [],
  firstRechargeClaimThisMonth = null,
  onPurchaseFirstRechargePack,
  onExchangeDiamonds,
  onAddCoins,
  onAddDiamonds,
  managedUsers = [],
  agencyOrders = [],
  agencySendHistory = [],
  isDeviceBanned = false,
  onSubmitAgencyOrder,
  onReviewAgencyOrder,
  onShowToast,
  openOfficialAgentSignal = 0,
  onBack,
}: WalletViewProps) {
  const [activeTab, setActiveTab] = useState<'Coin' | 'Diamond'>('Coin');
  const [googlePayProOpen, setGooglePayProOpen] = useState<boolean>(false);
  const [recordsOpen, setRecordsOpen] = useState<boolean>(false);
  const [diamondRecordOpen, setDiamondRecordOpen] = useState<boolean>(false);
  const [firstRechargeOpen, setFirstRechargeOpen] = useState<boolean>(false);
  const [officialAgentOpen, setOfficialAgentOpen] = useState<boolean>(false);
  const [supportModalOpen, setSupportModalOpen] = useState<boolean>(false);
  const [firstRechargeSuccessMsg, setFirstRechargeSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (openOfficialAgentSignal > 0) {
      setOfficialAgentOpen(true);
      setActivateAgencyExpanded(true);
    }
  }, [openOfficialAgentSignal]);

  // Diamond Exchange Modal State
  const [exchangeModalOpen, setExchangeModalOpen] = useState<boolean>(false);
  const [exchangeDiamondInput, setExchangeDiamondInput] = useState<string>('100000000');
  const [exchangeResult, setExchangeResult] = useState<DiamondExchangeResult | null>(null);

  const [records, setRecords] = useState<RechargeRecordItem[]>([
    {
      id: 'rec-init',
      orderId: 'SMX-2026-106301',
      method: 'Google Pay pro',
      coins: 499_000_000,
      priceText: '0.99$',
      time: 'Earlier',
    },
  ]);

  const userDiamondRecords = diamondRecords.filter((r) => r.userId === activeUserId);
  const userCoinRecords = [
    ...coinRecords.filter((r) => r.userId === activeUserId),
    ...records,
  ];

  // Checkout Modal State
  const [pendingPack, setPendingPack] = useState<PendingPurchase | null>(null);
  const [cardNumber, setCardNumber] = useState('4532 8910 2234 9012');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('842');
  const [cardName, setCardName] = useState('Adam Royal');
  const [paymentStage, setPaymentStage] = useState<'form' | 'processing' | 'success'>('form');
  const [orderId, setOrderId] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Official Agent Page State (Activate Recharge Agency USDT flow + Agents Chat/WhatsApp)
  const [activateAgencyExpanded, setActivateAgencyExpanded] = useState<boolean>(false);
  const [selectedAgencyPkg, setSelectedAgencyPkg] = useState<RechargeAgencyPackageUsd>(200);
  const [usdtNetwork, setUsdtNetwork] = useState<'TRC20' | 'BEP20'>('TRC20');
  const [agencyTxidInput, setAgencyTxidInput] = useState<string>('');
  const [agencyProofText, setAgencyProofText] = useState<string>('');
  const [agencyWhatsappInput, setAgencyWhatsappInput] = useState<string>('');
  const [agencyProofImage, setAgencyProofImage] = useState<string>('');
  const [agencyOrderFeedback, setAgencyOrderFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [copiedUsdtAddr, setCopiedUsdtAddr] = useState<boolean>(false);
  const [activeChatAgent, setActiveChatAgent] = useState<ManagedUserRecord | null>(null);
  const [agentChatMessages, setAgentChatMessages] = useState<
    Record<string, { id: string; fromUser: boolean; text: string; time: string }[]>
  >({});
  const [agentChatDraft, setAgentChatDraft] = useState<string>('');
  const [whatsappModalAgent, setWhatsappModalAgent] = useState<ManagedUserRecord | null>(null);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState<boolean>(false);

  const openCheckoutForPack = (pack: GooglePayProPack, methodName: string) => {
    const svipReward =
      pack.priceAmount >= 99
        ? 4
        : pack.priceAmount >= 49
        ? 3
        : pack.priceAmount >= 19
        ? 2
        : pack.priceAmount >= 9
        ? 1
        : undefined;

    setGooglePayProOpen(false);
    setPendingPack({
      title: `${pack.totalCoins.toLocaleString()} Coins (${pack.bonusPct} Bonus)`,
      coins: pack.totalCoins,
      priceLabel: pack.priceText,
      priceAmount: pack.priceAmount,
      svipReward,
      methodName,
    });
    setPaymentStage('form');
    setFormError(null);
    setOrderId('');
  };

  const handleCancelPayment = () => {
    if (paymentStage === 'processing') return;
    setPendingPack(null);
    setPaymentStage('form');
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPack || paymentStage !== 'form') return;

    if (
      cardNumber.replace(/\s+/g, '').length < 12 ||
      expiry.trim().length < 4 ||
      cvv.trim().length < 3 ||
      cardName.trim().length < 2
    ) {
      setFormError('Please enter valid payment card details');
      return;
    }

    setFormError(null);
    setPaymentStage('processing');

    const generatedOrderId = `SMX-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    window.setTimeout(() => {
      setOrderId(generatedOrderId);
      setPaymentStage('success');
      if (activeTab === 'Diamond') {
        const diaAmt = Math.round(pendingPack.coins / 1000);
        if (onAddDiamonds) {
          onAddDiamonds(diaAmt, `💎 Recharged +${diaAmt.toLocaleString()} Diamonds!`);
        } else {
          onShowToast(`💎 Recharged +${diaAmt.toLocaleString()} Diamonds!`);
        }
      } else {
        onAddCoins(pendingPack.coins, `${pendingPack.methodName} · ${pendingPack.priceLabel}`, pendingPack.svipReward);
      }
      setRecords((prev) => [
        {
          id: `rec-${Date.now()}`,
          orderId: generatedOrderId,
          method: pendingPack.methodName,
          coins: pendingPack.coins,
          priceText: pendingPack.priceLabel,
          time: 'Just now',
        },
        ...prev,
      ]);
    }, 1500);
  };

  return (
    <motion.div
      key="wallet-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="-mx-4 -mt-4 sm:-mt-5 min-h-screen bg-[#F4F5F7] text-slate-900 pb-32 overflow-hidden"
    >
      {/* ==================== TOP RAMADAN / EID EMERALD HEADER + LANTERNS ==================== */}
      <div
        className="relative px-4 pt-3 pb-5 overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #1E9462 0%, #58B98B 58%, #BCE4CE 88%, #F4F5F7 100%)',
        }}
      >
        {/* Festive Hanging Golden Stars & Ramadan Lanterns Garlands */}
        <svg
          viewBox="0 0 400 95"
          className="absolute inset-x-0 top-0 w-full h-24 pointer-events-none opacity-85"
          preserveAspectRatio="none"
        >
          {/* Left & Right draped beaded chains */}
          <path d="M0 10 Q60 44 130 16" stroke="#FDE68A" strokeWidth="1.3" strokeDasharray="3 3" fill="none" />
          <path d="M270 16 Q340 44 400 10" stroke="#FDE68A" strokeWidth="1.3" strokeDasharray="3 3" fill="none" />
          {/* Left Lanterns */}
          <g transform="translate(36,24)">
            <line x1="8" y1="-24" x2="8" y2="2" stroke="#FEF08A" strokeWidth="1.2" />
            <path d="M8 2L14 10L12 24H4L2 10Z" fill="#FACC15" stroke="#FEF9C3" strokeWidth="1" />
            <circle cx="8" cy="14" r="3" fill="#FFFBEB" opacity="0.85" />
          </g>
          <g transform="translate(86,28)">
            <line x1="6" y1="-28" x2="6" y2="2" stroke="#FEF08A" strokeWidth="1.2" />
            <polygon points="6,2 8,7 13,8 9,12 10,17 6,14 2,17 3,12 -1,8 4,7" fill="#FDE047" />
          </g>
          {/* Right Lanterns */}
          <g transform="translate(302,28)">
            <line x1="6" y1="-28" x2="6" y2="2" stroke="#FEF08A" strokeWidth="1.2" />
            <polygon points="6,2 8,7 13,8 9,12 10,17 6,14 2,17 3,12 -1,8 4,7" fill="#FDE047" />
          </g>
          <g transform="translate(348,22)">
            <line x1="8" y1="-22" x2="8" y2="2" stroke="#FEF08A" strokeWidth="1.2" />
            <path d="M8 2L14 10L12 24H4L2 10Z" fill="#FACC15" stroke="#FEF9C3" strokeWidth="1" />
            <circle cx="8" cy="14" r="3" fill="#FFFBEB" opacity="0.85" />
          </g>
        </svg>

        {/* Top Bar: Back Arrow < | Wallet | Right Spacer */}
        <div className="relative z-10 flex items-center justify-between h-11">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full text-[#0F241D] hover:bg-black/10 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <h1 className="text-lg font-bold text-[#0F241D] tracking-tight">Wallet</h1>

          <div className="w-10 text-right">
            {svipLevel > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#0F241D]/85 text-[#FDE047] text-[10px] font-extrabold">
                SVIP{svipLevel}
              </span>
            )}
          </div>
        </div>

        {/* Two Tabs: Coin (selected with black underline) and Diamond */}
        <div className="relative z-10 grid grid-cols-2 max-w-xs mx-auto mt-1 mb-3">
          {(['Coin', 'Diamond'] as const).map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="relative py-2 flex flex-col items-center cursor-pointer"
              >
                <span
                  className={`text-sm font-bold ${
                    selected ? 'text-[#0F241D]' : 'text-[#174E38]/75'
                  }`}
                >
                  {tab}
                </span>
                {selected && (
                  <span className="mt-1.5 w-6 h-[3px] rounded-full bg-[#0F241D]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Balance Card: Gold Metallic for Coin tab, Blue Crystal for Diamond tab */}
        {activeTab === 'Coin' ? (
          <div
            className="relative z-10 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden shadow-[0_10px_24px_rgba(161,115,24,0.28)] border border-[#FFF3B0]"
            style={{
              background: 'linear-gradient(135deg, #FCE38A 0%, #E7B848 52%, #F6D365 100%)',
            }}
          >
            {/* Faint embossed background coin watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-24 -bottom-6 w-28 h-28 rounded-full border-8 border-[#D49B24]/25 flex items-center justify-center text-5xl font-black text-[#D49B24]/20"
            >
              $
            </div>

            <div className="relative z-10 space-y-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FFF9C4] to-[#B45309] border border-[#FEF08A] flex items-center justify-center text-[11px] shadow">
                  🪙
                </span>
                <span className="text-xs font-semibold text-[#5C3D04]">balance:</span>
              </div>

              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight truncate">
                {coins.toLocaleString()}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRecordsOpen(true)}
              className="relative z-10 px-4 py-2 rounded-full border border-[#C6921F] text-[12px] font-bold text-[#1F2937] leading-tight text-center shadow-sm hover:brightness-105 cursor-pointer shrink-0"
              style={{
                background: 'linear-gradient(180deg, #FFF7CC 0%, #E5B945 100%)',
              }}
            >
              Recharge
              <br />
              records
            </button>
          </div>
        ) : (
          <div
            className="relative z-10 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden shadow-[0_10px_24px_rgba(59,130,246,0.28)] border border-[#BAE6FD]"
            style={{
              background: 'linear-gradient(135deg, #6BC7FF 0%, #8CB5FF 48%, #7EA2FF 100%)',
            }}
          >
            {/* Subtle crystal diamond watermark matching screenshot */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 100"
              className="pointer-events-none absolute right-14 -bottom-3 w-36 h-28 opacity-20"
            >
              <polygon points="70,8 122,38 70,94 18,38" fill="#E0F2FE" />
              <polygon points="44,38 70,8 96,38 70,94" fill="#FFFFFF" opacity="0.55" />
            </svg>

            <div className="relative z-10 space-y-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm leading-none drop-shadow">💎</span>
                <span className="text-xs font-semibold text-[#0F172A]">balance:</span>
              </div>

              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight truncate">
                {diamonds.toLocaleString()}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDiamondRecordOpen(true)}
              className="relative z-10 px-4 py-2 rounded-full border border-[#D49B24] text-[12px] font-bold text-[#1F2937] leading-tight text-center shadow-sm hover:brightness-105 cursor-pointer shrink-0"
              style={{
                background: 'linear-gradient(180deg, #FFE87C 0%, #F4C443 100%)',
              }}
            >
              Diamond Record
            </button>
          </div>
        )}
      </div>

      {activeTab === 'Coin' ? (
        <>
          {/* ==================== MIDDLE CLICKABLE FIRST RECHARGE BANNER ==================== */}
          <div className="px-4 mt-1">
            <button
              type="button"
              onClick={() => {
                setFirstRechargeSuccessMsg(null);
                setFirstRechargeOpen(true);
              }}
              aria-label="MYAW CHAT First Recharge Pack - Open offers"
              className="relative w-full h-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-[#D4AF37]/85 shadow-[0_8px_22px_rgba(6,44,48,0.34)] block cursor-pointer group active:scale-[0.99] transition-transform"
            >
              <img
                src="/assets/aistudio/IMG-20261211-WA8420_6c837d4f.jpg"
                alt="MYAW CHAT First Recharge Pack"
                className="w-full h-full object-cover object-center group-hover:scale-[1.015] transition-transform duration-300"
              />
              {firstRechargeClaimThisMonth && (
                <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-black/75 border border-[#FACC15]/70 text-[10px] font-bold text-[#FDE047]">
                  Claimed - Renews next month
                </span>
              )}
            </button>
          </div>

          {/* ==================== BOTTOM PART: RECHARGE METHODS + MOROCCO FLAG 🇲🇦 ==================== */}
          <div className="px-4 mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-extrabold text-[#111827]">Recharge methods</h2>
              <div className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-base leading-none" role="img" aria-label="Morocco">
                  🇲🇦
                </span>
              </div>
            </div>

            {/* Exact 4 White Rounded Cards */}
            <div className="space-y-2.5">
              {/* 1. Official agent */}
              <button
                type="button"
                onClick={() => setOfficialAgentOpen(true)}
                className="relative w-full rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-slate-100 flex items-center gap-3.5 text-left hover:border-[#1E9462]/40 transition-colors cursor-pointer overflow-hidden"
              >
                {/* Top-right red badge "The best discount" */}
                <span className="absolute top-0 right-0 px-3 py-0.5 rounded-bl-xl bg-[#FB6A6A] text-white text-[10px] font-bold">
                  The best discount
                </span>

                <img
                  src={OFFICIAL_MASCOT_IMAGE}
                  alt="Official agent"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-cover object-center scale-[1.12] border border-emerald-200 shrink-0"
                />
                <span className="text-sm font-semibold text-[#1F2937]">Official agent</span>
              </button>

              {/* 2. Google Pay pro */}
              <button
                type="button"
                onClick={() => setGooglePayProOpen(true)}
                className="w-full rounded-2xl bg-white px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-slate-100 flex items-center gap-3.5 text-left hover:border-[#1E9462]/50 transition-colors cursor-pointer"
              >
                <div className="w-14 h-8 rounded-full border border-slate-400 flex items-center justify-center gap-0.5 text-[12px] font-bold shrink-0 bg-white">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-slate-700 font-semibold">Pay</span>
                </div>
                <span className="text-sm font-semibold text-[#1F2937]">Google Pay pro</span>
              </button>

              {/* 3. Visa/Master Card */}
              <button
                type="button"
                onClick={() => setGooglePayProOpen(true)}
                className="w-full rounded-2xl bg-white px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-slate-100 flex items-center gap-3.5 text-left hover:border-[#1E9462]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-black italic text-[#1A1F71] text-base tracking-tighter">
                    VISA
                  </span>
                  <span className="inline-flex items-center -space-x-2">
                    <span className="w-4 h-4 rounded-full bg-[#EB001B] opacity-90" />
                    <span className="w-4 h-4 rounded-full bg-[#F79E1B] opacity-90" />
                  </span>
                </div>
                <span className="text-sm font-semibold text-[#1F2937]">Visa/Master Card</span>
              </button>

              {/* 4. Google Pay */}
              <button
                type="button"
                onClick={() => setGooglePayProOpen(true)}
                className="w-full rounded-2xl bg-white px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-slate-100 flex items-center gap-3.5 text-left hover:border-[#1E9462]/50 transition-colors cursor-pointer"
              >
                <div className="w-14 flex items-center justify-center gap-0.5 text-[15px] font-bold shrink-0">
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-slate-600 font-semibold">Pay</span>
                </div>
                <span className="text-sm font-semibold text-[#1F2937]">Google Pay</span>
              </button>
            </div>

            {/* Consult the customer service */}
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setSupportModalOpen(true)}
                className="text-xs font-medium text-slate-500 hover:text-[#1E9462] underline-offset-4 hover:underline cursor-pointer"
              >
                Consult the customer service
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ==================== DIAMOND TAB: EXACT 6 EXCHANGE OPTIONS + CUSTOM EXCHANGE ==================== */
        <div className="px-4 mt-2 space-y-3">
          <div className="rounded-3xl bg-white shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-slate-100 divide-y divide-slate-100 overflow-hidden">
            {DIAMOND_EXCHANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setExchangeDiamondInput(String(opt.diamonds));
                  setExchangeResult(null);
                  setExchangeModalOpen(true);
                }}
                className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FFF3B0] to-[#D97706] border border-[#FDE68A] flex items-center justify-center text-xs shadow-sm">
                    🪙
                  </span>
                  <span className="font-mono tabular-nums text-[15px] font-bold text-[#1F2937]">
                    {opt.displayCoins.toLocaleString()}
                  </span>
                </div>

                <div className="px-3.5 py-1.5 rounded-full bg-[#ECEEF2] flex items-center gap-1.5 shrink-0">
                  <span className="text-xs leading-none">💎</span>
                  <span className="font-mono tabular-nums text-xs font-bold text-[#374151]">
                    {opt.diamonds.toLocaleString()}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Custom Diamond Exchange (supports any amount, e.g. 40500098 -> 33% Coins) */}
          <button
            type="button"
            onClick={() => {
              setExchangeDiamondInput('100000000');
              setExchangeResult(null);
              setExchangeModalOpen(true);
            }}
            className="w-full min-h-[46px] rounded-2xl bg-white border border-sky-200 shadow-sm hover:border-sky-400 px-4 flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2">
              <span>💎</span>
              <span>Custom Diamond Exchange</span>
            </span>
            <span className="text-sky-600 font-extrabold">Exchange ›</span>
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setRecordsOpen(true)}
              className="text-xs font-medium text-slate-500 hover:text-[#1E9462] underline-offset-4 hover:underline cursor-pointer"
            >
              View Coin Record
            </button>
          </div>
        </div>
      )}

      {/* ==================== GOOGLE PAY PRO BOTTOM POPUP (EXACT 6 TIERS · 0.99$ = 499,000,000) ==================== */}
      <AnimatePresence>
        {googlePayProOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGooglePayProOpen(false)}
            className="fixed inset-0 z-[90] bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 p-4 pb-6 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#111827]">Google Pay pro</h3>
                  <span className="text-[11px] font-semibold text-slate-400">
                    ({wealthLevel ? `Lv.${wealthLevel}` : 'VIP'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setGooglePayProOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 3x2 Exact Package Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {GOOGLE_PAY_PRO_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => openCheckoutForPack(pack, 'Google Pay pro')}
                    className="relative rounded-2xl bg-[#F7F8FA] border border-slate-200/80 overflow-hidden flex flex-col justify-between pt-4 hover:border-[#FACC15] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                  >
                    {/* Top-Right Emerald Bonus % Pill */}
                    <span className="absolute top-0 right-0 px-2 py-0.5 rounded-bl-xl bg-[#00A859] text-white text-[10px] font-bold">
                      {pack.bonusPct}
                    </span>

                    <div className="px-1.5 pb-2 space-y-1 text-center">
                      <CoinPackArtwork variant={pack.artVariant} />

                      <p className="font-mono font-black text-[12px] sm:text-[13px] text-[#111827] tracking-tight leading-tight">
                        {pack.totalCoins.toLocaleString()}
                      </p>
                      <p className="font-mono font-bold text-[10px] text-[#00A859] leading-none">
                        +{pack.bonusCoins.toLocaleString()}
                      </p>
                    </div>

                    {/* Golden Price Bar */}
                    <div
                      className="w-full py-1.5 text-center font-mono font-extrabold text-xs text-[#1F2937]"
                      style={{
                        background: 'linear-gradient(180deg, #FFE678 0%, #F5C73B 100%)',
                      }}
                    >
                      {pack.priceText}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== COIN RECORD / RECHARGE RECORDS MODAL (PORTAL ABOVE NAV) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {recordsOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRecordsOpen(false)}
                className="fixed inset-0 z-[205] bg-black/60 flex items-center justify-center p-4 pb-24 sm:pb-4"
              >
                <motion.div
                  initial={{ scale: 0.94 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.94 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-3xl bg-white text-slate-900 p-5 space-y-3 shadow-2xl"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold flex items-center gap-2">
                      <History className="w-4 h-4 text-[#1E9462]" />
                      Coin Record
                    </h3>
                    <button
                      type="button"
                      onClick={() => setRecordsOpen(false)}
                      className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {userCoinRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-2xl bg-[#F7F8FA] border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{rec.method}</p>
                          <p className="text-[10px] font-mono text-slate-500">
                            {rec.orderId} · {rec.time}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-mono font-extrabold text-[#00A859] tabular-nums">
                            +{rec.coins.toLocaleString()} 🪙
                          </p>
                          <p className="text-[11px] font-mono font-bold text-amber-600">{rec.priceText}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== DIAMOND EXCHANGE CONFIRMATION MODAL (PORTAL ABOVE BOTTOM NAV) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {exchangeModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExchangeModalOpen(false)}
                className="fixed inset-0 z-[200] bg-black/65 flex items-center justify-center p-4 pb-24 sm:pb-4"
              >
                <motion.div
                  initial={{ scale: 0.94, y: 24, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.94, y: 24, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-3xl bg-white text-slate-900 p-5 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <span>💎</span>
                      <span>Exchange Diamonds to Coins</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setExchangeModalOpen(false)}
                      className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {exchangeResult && exchangeResult.ok ? (
                    <div className="py-6 text-center space-y-6">
                      <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 border-2 border-[#00A859] flex items-center justify-center shadow-[0_6px_20px_rgba(0,168,89,0.22)]">
                        <CheckCircle2 className="w-11 h-11 text-[#00A859]" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setExchangeModalOpen(false)}
                        className="w-full min-h-[48px] rounded-2xl bg-[#00A859] hover:bg-[#059669] text-white font-extrabold text-base cursor-pointer shadow-md"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    (() => {
                      const rawNum = Math.max(
                        0,
                        Math.floor(Number(exchangeDiamondInput.replace(/[^\d]/g, '')) || 0)
                      );
                      const userShare33 = Math.floor(rawNum * 0.33);
                      const insufficient = rawNum > diamonds || rawNum <= 0;

                      return (
                        <div className="space-y-3.5">
                          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-600">Your Diamond Balance</span>
                            <span className="font-mono font-extrabold text-sky-700 tabular-nums">
                              💎 {diamonds.toLocaleString()}
                            </span>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-600 block mb-1">
                              Diamonds to Exchange
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={exchangeDiamondInput}
                              onChange={(e) =>
                                setExchangeDiamondInput(e.target.value.replace(/[^\d]/g, ''))
                              }
                              placeholder="Enter diamond amount"
                              className="w-full min-h-[46px] rounded-xl bg-slate-50 border border-slate-300 focus:border-[#00A859] focus:outline-none px-3.5 font-mono text-base font-extrabold text-slate-900"
                            />
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {[100_000_000, 300_000_000, 600_000_000, 1_000_000_000].map(
                                (preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setExchangeDiamondInput(String(preset))}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-[11px] font-mono font-bold text-slate-700 cursor-pointer"
                                  >
                                    {preset.toLocaleString()} 💎
                                  </button>
                                )
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-700 font-bold">You Receive (33%):</span>
                              <span className="font-mono text-sm font-extrabold text-emerald-600 tabular-nums">
                                +{userShare33.toLocaleString()} 🪙
                              </span>
                            </div>
                          </div>

                          {rawNum > diamonds && (
                            <p className="text-xs font-bold text-rose-600 text-center">
                              Insufficient diamonds in your wallet
                            </p>
                          )}

                          <div className="space-y-2 pt-1">
                            <button
                              type="button"
                              disabled={insufficient}
                              onClick={() => {
                                if (!onExchangeDiamonds || rawNum <= 0) return;
                                const res = onExchangeDiamonds(rawNum);
                                if (res.ok) {
                                  setExchangeResult(res);
                                } else {
                                  onShowToast(res.message);
                                }
                              }}
                              className="w-full min-h-[50px] rounded-2xl bg-[#00A859] hover:bg-[#059669] active:scale-[0.99] disabled:opacity-45 text-white font-extrabold text-base cursor-pointer shadow-lg transition-all"
                            >
                              Confirm Exchange
                            </button>
                            <button
                              type="button"
                              onClick={() => setExchangeModalOpen(false)}
                              className="w-full min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== DIAMOND RECORD FULL-SCREEN VIEW (PORTAL ABOVE NAV) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {diamondRecordOpen && (
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[210] bg-white text-slate-900 flex flex-col"
              >
            {/* Header */}
            <div className="relative flex items-center justify-center px-4 py-3.5 border-b border-slate-100 shrink-0">
              <button
                type="button"
                aria-label="Back"
                onClick={() => setDiamondRecordOpen(false)}
                className="absolute left-3 w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <h2 className="text-base font-bold text-slate-900">Diamond Record</h2>
            </div>

            {/* 6-Month Warm Notice Bar */}
            <div className="px-4 pt-3 pb-2 shrink-0">
              <div className="rounded-xl bg-gradient-to-r from-[#FDF1CE] to-[#F7E5B4] px-3.5 py-2 flex items-center justify-between text-xs text-[#6B5322] font-medium">
                <span>Only show data for the last 6 months</span>
                <span className="w-4 h-4 rounded-full bg-[#C7B284]/60 text-white text-[10px] font-bold flex items-center justify-center">
                  ?
                </span>
              </div>
            </div>

            {/* Records List */}
            <div className="flex-1 overflow-y-auto px-4 divide-y divide-slate-100">
              {userDiamondRecords.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400">
                  No diamond records yet. Receive gifts or exchange diamonds to see history.
                </div>
              ) : (
                userDiamondRecords.map((item) => {
                  const isPositive = item.amount >= 0;
                  return (
                    <div
                      key={item.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                          {item.timestamp}
                        </p>
                        {item.sublabel && (
                          <p className="text-[11px] text-slate-500 mt-0.5">{item.sublabel}</p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`font-mono tabular-nums text-sm font-extrabold flex items-center justify-end gap-1 ${
                            isPositive ? 'text-[#0EA5E9]' : 'text-rose-500'
                          }`}
                        >
                          <span>💎</span>
                          <span>
                            {isPositive ? '+' : ''}
                            {item.amount.toLocaleString()}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Diamond</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== FIRST RECHARGE 3 PACKS POPUP (PORTAL ABOVE BOTTOM NAV) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {firstRechargeOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFirstRechargeOpen(false)}
                className="fixed inset-0 z-[205] bg-black/75 flex items-center justify-center p-4 pb-24 sm:pb-4"
              >
                <motion.div
                  initial={{ scale: 0.92, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.92, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#072B2E] via-[#062024] to-[#041417] border-2 border-[#D4AF37] p-5 text-white space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-[#FDE047] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#FACC15]" />
                        <span>First Recharge Packs</span>
                      </h3>
                      <p className="text-[11px] text-emerald-200/80 mt-0.5">
                        Choose 1 pack per month · 100% Double Coins + 5 Days VIP
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFirstRechargeOpen(false)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {firstRechargeSuccessMsg && (
                    <div className="rounded-2xl bg-[#00A859]/20 border border-[#00A859] p-3 text-xs font-extrabold text-[#6EE7B7] text-center">
                      {firstRechargeSuccessMsg}
                    </div>
                  )}

                  {firstRechargeClaimThisMonth && (
                    <div className="rounded-2xl bg-amber-500/15 border border-amber-400/50 px-3.5 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-2">
                      <span className="font-bold">Claimed - Renews next month</span>
                      <span className="font-mono text-[11px] text-[#FDE047]">
                        VIP {firstRechargeClaimThisMonth.vipLevel} · exp {firstRechargeClaimThisMonth.vipExpiresAt}
                      </span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {FIRST_RECHARGE_PACKS.map((pack) => {
                      const alreadyClaimedMonth = Boolean(firstRechargeClaimThisMonth);
                      const isThisClaimed =
                        firstRechargeClaimThisMonth?.packId === pack.id;

                      return (
                        <div
                          key={pack.id}
                          className={`rounded-2xl border p-3.5 transition-all ${
                            isThisClaimed
                              ? 'bg-emerald-950/60 border-[#00A859]'
                              : alreadyClaimedMonth
                              ? 'bg-white/5 border-white/10 opacity-65'
                              : 'bg-gradient-to-r from-[#0B3B3E]/90 to-[#0E2B3A]/90 border-[#D4AF37]/65'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#D97706] text-[#111827] text-xs font-black">
                                {pack.priceText}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-purple-600/80 border border-purple-300/50 text-white text-[11px] font-extrabold">
                                VIP {pack.vipLevel}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                                5 Days
                              </span>
                            </div>

                            <span className="px-2 py-0.5 rounded-full bg-[#00A859] text-white text-[10px] font-extrabold shrink-0">
                              +100% Bonus
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <p className="font-mono tabular-nums text-sm font-extrabold text-[#FFE999]">
                                {pack.totalCoins.toLocaleString()} 🪙
                              </p>
                              <p className="text-[11px] text-white/70 font-mono">
                                {pack.baseCoins.toLocaleString()} + {pack.bonusCoins.toLocaleString()} Double Bonus
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={alreadyClaimedMonth}
                              onClick={() => {
                                if (!onPurchaseFirstRechargePack || alreadyClaimedMonth) return;
                                const res = onPurchaseFirstRechargePack(pack);
                                if (res.ok) {
                                  setFirstRechargeSuccessMsg(res.message);
                                } else {
                                  onShowToast(res.message);
                                }
                              }}
                              className={`min-h-[40px] px-4 rounded-xl text-xs font-extrabold transition-all shrink-0 ${
                                alreadyClaimedMonth
                                  ? 'bg-slate-700/80 text-slate-300 cursor-not-allowed'
                                  : 'bg-[#00A859] hover:bg-[#059669] text-white shadow-md cursor-pointer'
                              }`}
                            >
                              {alreadyClaimedMonth
                                ? 'Claimed - Renews next month'
                                : `Buy ${pack.priceText}`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== NEW OFFICIAL AGENT FULL-SCREEN PAGE (NO SUPER ADMIN DESK) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {officialAgentOpen && (() => {
              const currentUserRec = managedUsers.find((u) => u.id === activeUserId);
              const isUserActiveAgent = Boolean(currentUserRec?.roles.rechargeAgency);
              const isBlockedBySanction = Boolean(
                currentUserRec?.isBanned ||
                  currentUserRec?.walletFrozen ||
                  (isDeviceBanned && !currentUserRec?.isOwner)
              );
              const myAgencyOrders = agencyOrders.filter((o) => o.userId === activeUserId);
              const pendingOrdersCount = myAgencyOrders.filter(
                (o) => o.status === 'PENDING'
              ).length;
              const selectedPkgCfg =
                RECHARGE_AGENCY_PACKAGES.find((p) => p.usd === selectedAgencyPkg) ??
                RECHARGE_AGENCY_PACKAGES[0];
              const activeUsdtAddress = RECHARGE_AGENCY_USDT_WALLETS[usdtNetwork];

              const officialAgents = managedUsers.filter(
                (u) =>
                  u.roles.rechargeAgency &&
                  !u.isOwner &&
                  !u.isBanned &&
                  !u.walletFrozen
              );

              const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (!file.type.startsWith('image/')) {
                  setAgencyOrderFeedback({
                    ok: false,
                    message: 'Please select a valid image file (PNG/JPG/WEBP).',
                  });
                  return;
                }
                if (file.size > 2.5 * 1024 * 1024) {
                  setAgencyOrderFeedback({
                    ok: false,
                    message: 'Proof image must be smaller than 2.5MB.',
                  });
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
                    setAgencyProofImage(reader.result);
                    setAgencyOrderFeedback(null);
                  }
                };
                reader.readAsDataURL(file);
              };

              const isOfficialOwner =
                isOwner ||
                activeUserId === OWNER_ACCOUNT_ID ||
                Boolean(currentUserRec?.isOwner);
              const pendingOwnerOrders = isOfficialOwner
                ? agencyOrders.filter((o) => o.status === 'PENDING')
                : [];

              const handleSubmitUsdtAgency = (e: React.FormEvent) => {
                e.preventDefault();
                if (!onSubmitAgencyOrder) return;
                const res = onSubmitAgencyOrder({
                  packageUsd: selectedAgencyPkg,
                  usdtNetwork,
                  txid: agencyTxidInput,
                  proofText: agencyProofText || undefined,
                  proofImageUrl: agencyProofImage || undefined,
                  whatsapp: agencyWhatsappInput || undefined,
                });
                setAgencyOrderFeedback({ ok: res.ok, message: res.message });
                if (res.ok) {
                  setAgencyTxidInput('');
                  setAgencyProofText('');
                  setAgencyWhatsappInput('');
                  setAgencyProofImage('');
                }
              };

              const handleSendAgentChat = (e: React.FormEvent) => {
                e.preventDefault();
                if (!activeChatAgent) return;
                const clean = agentChatDraft.trim();
                if (!clean) return;
                const now = new Date();
                const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                const agentId = activeChatAgent.id;
                setAgentChatMessages((prev) => ({
                  ...prev,
                  [agentId]: [
                    ...(prev[agentId] ?? []),
                    {
                      id: `cm-${Date.now()}`,
                      fromUser: true,
                      text: clean,
                      time: timeStr,
                    },
                  ],
                }));
                setAgentChatDraft('');
              };

              return (
                <motion.div
                  initial={{ opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 32 }}
                  transition={{ duration: 0.22 }}
                  className="fixed inset-0 z-[210] bg-[#F4F5F7] text-slate-900 flex flex-col overflow-hidden"
                >
                  {/* Sticky Page Header */}
                  <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-2 shrink-0 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setOfficialAgentOpen(false)}
                      aria-label="Back to Wallet"
                      className="w-10 h-10 -ml-1 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>

                    <h2 className="text-base font-extrabold text-slate-900">
                      Official Agent
                    </h2>

                    <div className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 flex items-center gap-1 shrink-0">
                      <span className="text-xs">🪙</span>
                      <span className="text-xs font-mono font-extrabold text-amber-800 tabular-nums">
                        {coins.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Page Body */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 pb-24 space-y-5 max-w-lg w-full mx-auto">
                    {/* TOP: Activate Recharge Agency Button + Collapsible USDT Flow */}
                    <div className="space-y-3">
                      {isBlockedBySanction && (
                        <div className="rounded-2xl bg-rose-50 border-2 border-rose-400 p-3.5 space-y-1">
                          <div className="flex items-center gap-2 text-rose-700 font-extrabold text-xs">
                            <Ban className="w-4 h-4 shrink-0" />
                            <span>ACCOUNT BANNED · WALLET FROZEN · DEVICE BAN</span>
                          </div>
                          <p className="text-[11px] text-rose-600">
                            Recharge Agency requests are disabled due to Fake TXID / policy violation.
                          </p>
                        </div>
                      )}

                      {/* Small Permanent Recharge Agency Banner */}
                      <button
                        type="button"
                        onClick={() => setActivateAgencyExpanded(true)}
                        aria-label="Recharge Agency Policy Banner"
                        className="w-full rounded-2xl overflow-hidden border-2 border-[#D4AF37]/80 shadow-[0_6px_18px_rgba(0,0,0,0.22)] block cursor-pointer active:scale-[0.99] transition-transform bg-[#062E22]"
                      >
                        <img
                          src={RECHARGE_AGENCY_BANNER_IMAGE}
                          alt="RECHARGE AGENCY POLICY - $200 to $1000"
                          className="w-full h-24 sm:h-28 object-cover object-center"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActivateAgencyExpanded((prev) => !prev)}
                        className="w-full rounded-2xl bg-gradient-to-r from-[#064E3B] via-[#047857] to-[#B48811] text-white p-4 shadow-[0_10px_24px_rgba(4,120,87,0.28)] border border-[#FDE68A]/70 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform"
                      >
                        <div className="flex items-center gap-3 min-w-0 text-left">
                          <div className="w-11 h-11 rounded-2xl bg-white/15 border border-[#FDE68A]/60 flex items-center justify-center shrink-0">
                            <BadgeDollarSign className="w-6 h-6 text-[#FDE047]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-extrabold text-[#FFFBEB] truncate">
                              {isUserActiveAgent
                                ? 'Activate / Re-Recharge Agency'
                                : 'Activate Recharge Agency'}
                            </p>
                            <p className="text-[11px] text-emerald-100/90 font-medium">
                              USDT only ($200 / $300 / $500 / $1000) · Admin Approval
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {pendingOrdersCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                              {pendingOrdersCount} Pending
                            </span>
                          )}
                          {activateAgencyExpanded ? (
                            <ChevronUp className="w-5 h-5 text-[#FDE68A]" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-[#FDE68A]" />
                          )}
                        </div>
                      </button>

                      {/* Expanded USDT Agency Activation / Re-Recharge Form */}
                      <AnimatePresence>
                        {activateAgencyExpanded && (
                          <motion.form
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            onSubmit={handleSubmitUsdtAgency}
                            className="rounded-2xl bg-white border border-emerald-200 p-4 space-y-4 shadow-md"
                          >
                            {/* RECHARGE AGENCY POLICY Poster + Interactive Selectable Table */}
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <h3 className="text-sm font-extrabold text-[#064E3B] tracking-wide uppercase">
                                  RECHARGE AGENCY POLICY
                                </h3>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-extrabold">
                                  USDT ONLY · {RECHARGE_AGENCY_RATE_LABEL}
                                </span>
                              </div>

                              <div className="rounded-xl overflow-hidden border border-[#D4AF37]/70 bg-[#052319]">
                                <img
                                  src={RECHARGE_AGENCY_POSTER_IMAGE}
                                  alt="RECHARGE AGENCY POLICY"
                                  className="w-full h-44 sm:h-52 object-cover object-center"
                                />
                              </div>

                              <div className="rounded-xl overflow-hidden border border-[#D4AF37]">
                                <table className="w-full border-collapse text-center text-xs bg-[#141A15] text-white">
                                  <thead>
                                    <tr className="bg-[#FFC107] text-black font-extrabold">
                                      <th className="py-2 px-1 border border-[#D4AF37]/60">RECHARGE</th>
                                      <th className="py-2 px-1 border border-[#D4AF37]/60">COINS</th>
                                      <th className="py-2 px-1 border border-[#D4AF37]/60">BONUS</th>
                                      <th className="py-2 px-1 border border-[#D4AF37]/60">TOTAL</th>
                                      <th className="py-2 px-1 border border-[#D4AF37]/60">AGENT</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {RECHARGE_AGENCY_PACKAGES.map((pkg) => {
                                      const selected = selectedAgencyPkg === pkg.usd;
                                      const bonusCoinsLabel =
                                        pkg.usd === 200
                                          ? '+10B'
                                          : pkg.usd === 300
                                          ? '+18B'
                                          : pkg.usd === 500
                                          ? '+35B'
                                          : '+90B';
                                      return (
                                        <tr
                                          key={pkg.usd}
                                          onClick={() => {
                                            if (isBlockedBySanction) return;
                                            setSelectedAgencyPkg(pkg.usd);
                                            setAgencyOrderFeedback(null);
                                          }}
                                          className={`cursor-pointer transition-colors ${
                                            selected
                                              ? 'bg-[#FFC107] text-black font-extrabold'
                                              : 'hover:bg-white/10 text-white'
                                          }`}
                                        >
                                          <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                            ${pkg.usd}
                                          </td>
                                          <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                            {pkg.baseLabel}
                                          </td>
                                          <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                            {bonusCoinsLabel}
                                          </td>
                                          <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono font-extrabold">
                                            {pkg.totalLabel}
                                          </td>
                                          <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-extrabold">
                                            YES
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                              <p className="text-[11px] font-semibold text-slate-600">
                                * Official Agent Frame + Badge • USDT ONLY • No Refund
                              </p>
                            </div>

                            {/* Pay USDT Only */}
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-xs font-extrabold text-slate-800">
                                  Pay ${selectedPkgCfg.usd} via USDT Only
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {(['TRC20', 'BEP20'] as const).map((net) => (
                                    <button
                                      key={net}
                                      type="button"
                                      onClick={() => setUsdtNetwork(net)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                                        usdtNetwork === net
                                          ? 'bg-[#059669] text-white border-[#059669]'
                                          : 'bg-white text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {net}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-2.5 py-2">
                                <code className="text-[11px] font-mono text-slate-800 truncate select-all">
                                  {activeUsdtAddress}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(activeUsdtAddress).catch(() => {});
                                    setCopiedUsdtAddr(true);
                                    onShowToast(`Copied USDT ${usdtNetwork} address`);
                                    window.setTimeout(() => setCopiedUsdtAddr(false), 1800);
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                                >
                                  {copiedUsdtAddr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                  <span>{copiedUsdtAddr ? 'Copied' : 'Copy'}</span>
                                </button>
                              </div>
                            </div>

                            {/* Upload TXID / Payment Proof */}
                            <div className="space-y-2">
                              <label className="text-xs font-extrabold text-slate-800 block">
                                Upload TXID / Payment Proof
                              </label>
                              <input
                                type="text"
                                disabled={isBlockedBySanction}
                                value={agencyTxidInput}
                                onChange={(e) => {
                                  setAgencyTxidInput(e.target.value);
                                  if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                                }}
                                placeholder="Enter USDT TXID hash..."
                                className="w-full min-h-[44px] rounded-xl bg-slate-50 border border-slate-300 px-3 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
                              />

                              <input
                                type="text"
                                disabled={isBlockedBySanction}
                                value={agencyProofText}
                                onChange={(e) => {
                                  setAgencyProofText(e.target.value);
                                  if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                                }}
                                placeholder="Payment Proof Link / Photo Name (optional)"
                                className="w-full min-h-[42px] rounded-xl bg-slate-50 border border-slate-300 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
                              />

                              <input
                                type="tel"
                                disabled={isBlockedBySanction}
                                value={agencyWhatsappInput}
                                onChange={(e) => {
                                  setAgencyWhatsappInput(e.target.value);
                                  if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                                }}
                                placeholder="WhatsApp Number (e.g. +212600000000)"
                                className="w-full min-h-[42px] rounded-xl bg-slate-50 border border-slate-300 px-3 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
                              />

                              <div className="flex items-center gap-2.5 flex-wrap">
                                <label className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                                  <Upload className="w-4 h-4 text-[#059669]" />
                                  <span>{agencyProofImage ? 'Change Proof Image' : 'Upload Proof Image'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={isBlockedBySanction}
                                    onChange={handleProofUpload}
                                    className="hidden"
                                  />
                                </label>
                                {agencyProofImage && (
                                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 border border-emerald-300">
                                    <img
                                      src={agencyProofImage}
                                      alt="Payment proof"
                                      className="w-9 h-9 rounded object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setAgencyProofImage('')}
                                      className="text-[11px] font-bold text-rose-600 px-1.5 cursor-pointer"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            <p className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                              Status = PENDING until Official Owner (ID {OWNER_ACCOUNT_ID}) approves. Fake TXID = Ban + Freeze Wallet + Device Ban.
                            </p>

                            {agencyOrderFeedback && (
                              <div
                                className={`rounded-xl p-2.5 border text-xs font-bold flex items-start gap-2 ${
                                  agencyOrderFeedback.ok
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-rose-50 border-rose-300 text-rose-700'
                                }`}
                              >
                                {agencyOrderFeedback.ok ? (
                                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                ) : (
                                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                )}
                                <span>{agencyOrderFeedback.message}</span>
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={isBlockedBySanction}
                              className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-xs sm:text-sm shadow cursor-pointer disabled:opacity-45"
                            >
                              Submit ${selectedPkgCfg.usd} USDT Order ({selectedPkgCfg.totalLabel}) → PENDING
                            </button>

                            {/* Recent My Orders status */}
                            {myAgencyOrders.length > 0 && (
                              <div className="pt-2 border-t border-slate-100 space-y-2">
                                <p className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                                  <span>My Agency Orders ({myAgencyOrders.length})</span>
                                </p>
                                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                  {myAgencyOrders.map((ord) => (
                                    <div
                                      key={ord.id}
                                      className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <p className="font-mono font-extrabold text-slate-900">
                                          ${ord.packageUsd} → {ord.coinsDisplay}
                                        </p>
                                        <p className="text-[10px] font-mono text-slate-500 truncate">
                                          {ord.usdtNetwork} · {ord.txid}
                                        </p>
                                      </div>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                                          ord.status === 'APPROVED'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : ord.status === 'REJECTED'
                                            ? 'bg-rose-100 text-rose-700'
                                            : 'bg-amber-100 text-amber-800'
                                        }`}
                                      >
                                        {ord.status}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* OWNER ONLY: Pending Activations Queue (Strictly visible ONLY to Official Owner ID 10000) */}
                    {isOfficialOwner && pendingOwnerOrders.length > 0 && (
                      <div className="rounded-2xl bg-gradient-to-br from-[#3A2405] via-[#261703] to-[#171104] border-2 border-[#FFC107] p-4 space-y-3 text-white shadow-lg">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-[#FFD54F] flex items-center gap-1.5">
                            <span>🔔 Pending Activations (Owner Only)</span>
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFC107] text-black text-[10px] font-extrabold">
                            {pendingOwnerOrders.length} Pending
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {pendingOwnerOrders.map((ord) => (
                            <div
                              key={ord.id}
                              className="rounded-xl bg-black/45 border border-amber-300/40 p-3 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-extrabold text-white truncate">
                                    {ord.userName} {ord.countryFlag} · ID: {ord.userId}
                                  </p>
                                  <p className="font-mono font-bold text-[#FFD54F]">
                                    ${ord.packageUsd} - {ord.coinsDisplay} Coins ({ord.usdtNetwork})
                                  </p>
                                </div>
                                <span className="text-[10px] font-mono text-white/65 shrink-0">
                                  {ord.createdAtLabel}
                                </span>
                              </div>

                              <div className="rounded-lg bg-black/40 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200 space-y-0.5 break-all">
                                <p>TXID: {ord.txid}</p>
                                {ord.proofText && <p>Proof: {ord.proofText}</p>}
                                {ord.whatsapp && <p>WhatsApp: {ord.whatsapp}</p>}
                              </div>

                              {ord.proofImageUrl && (
                                <img
                                  src={ord.proofImageUrl}
                                  alt="Payment proof"
                                  className="w-16 h-16 rounded-lg object-cover border border-amber-300/50"
                                />
                              )}

                              <div className="grid grid-cols-3 gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => onReviewAgencyOrder?.(ord.id, 'APPROVE')}
                                  className="min-h-[38px] rounded-xl bg-[#00C853] hover:bg-[#059669] text-white font-extrabold text-[11px] cursor-pointer"
                                >
                                  ✅ Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onReviewAgencyOrder?.(ord.id, 'REJECT')}
                                  className="min-h-[38px] rounded-xl bg-[#E53935] hover:bg-rose-700 text-white font-extrabold text-[11px] cursor-pointer"
                                >
                                  ❌ Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onReviewAgencyOrder?.(ord.id, 'FAKE_TXID')}
                                  className="min-h-[38px] rounded-xl bg-rose-950 border border-rose-400 text-rose-100 font-extrabold text-[10px] cursor-pointer"
                                >
                                  🚫 Fake TXID
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* BOTTOM: Official Recharge Agents List (Matching Screenshot 2) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between px-0.5">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          Official Recharge Agents
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                          {officialAgents.length} Online
                        </span>
                      </div>

                      {officialAgents.length === 0 ? (
                        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-xs text-slate-500">
                          No official recharge agents online right now.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {officialAgents.map((agent) => {
                            const extraSentCount = agencySendHistory.filter(
                              (h) => h.agentId === agent.id
                            ).length;
                            const orders30d =
                              (agent.ordersLast30Days ?? 0) + extraSentCount;

                            return (
                              <div
                                key={agent.id}
                                className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.05)] p-3.5 flex items-center justify-between gap-3"
                              >
                                {/* Left: Avatar + Online badge + Name/Flag + ID + Orders 30d */}
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <div className="relative shrink-0 pb-1.5">
                                    <img
                                      src={agent.avatar || OFFICIAL_MASCOT_IMAGE}
                                      alt={agent.name}
                                      referrerPolicy="no-referrer"
                                      className="w-14 h-14 rounded-full object-cover border-2 border-emerald-200 shadow-sm bg-slate-100"
                                    />
                                    {agent.isOnline !== false && (
                                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#4ADE80] text-white text-[9px] font-extrabold shadow whitespace-nowrap">
                                        Online
                                      </span>
                                    )}
                                  </div>

                                  <div className="min-w-0 space-y-1">
                                    <p className="text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                                      <span className="truncate">{agent.name}</span>
                                      <span className="text-base leading-none shrink-0">
                                        {agent.countryFlag}
                                      </span>
                                    </p>

                                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">
                                      <span className="font-mono text-xs font-extrabold text-amber-600">
                                        {agent.id}
                                      </span>
                                      <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[9px] font-black text-white leading-tight shadow-sm">
                                        ID
                                      </span>
                                    </div>

                                    <p className="text-[11px] font-semibold text-slate-500">
                                      Orders in last 30 days:{' '}
                                      <strong className="font-mono text-slate-800">
                                        {orders30d.toLocaleString()}
                                      </strong>
                                    </p>
                                  </div>
                                </div>

                                {/* Right: Chat & WhatsApp Buttons */}
                                <div className="flex flex-col gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveChatAgent(agent);
                                      setAgentChatDraft('');
                                    }}
                                    className="min-h-[32px] min-w-[92px] px-3 rounded-full bg-[#2DD4BF] hover:bg-[#14B8A6] text-white text-xs font-extrabold flex items-center justify-center gap-1 shadow-sm cursor-pointer active:scale-95 transition-transform"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    <span>Chat</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setWhatsappModalAgent(agent);
                                      setCopiedWhatsapp(false);
                                    }}
                                    className="min-h-[32px] min-w-[92px] px-3 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-extrabold flex items-center justify-center gap-1 shadow-sm cursor-pointer active:scale-95 transition-transform"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                    <span>WhatsApp</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* In-App Agent Chat Popup */}
                  <AnimatePresence>
                    {activeChatAgent && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveChatAgent(null)}
                        className="fixed inset-0 z-[220] bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
                      >
                        <motion.div
                          initial={{ y: 60 }}
                          animate={{ y: 0 }}
                          exit={{ y: 60 }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 p-4 space-y-3 shadow-2xl"
                        >
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={activeChatAgent.avatar || OFFICIAL_MASCOT_IMAGE}
                                alt={activeChatAgent.name}
                                className="w-10 h-10 rounded-full object-cover border border-emerald-200"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold text-slate-900 truncate">
                                  {activeChatAgent.name} {activeChatAgent.countryFlag}
                                </p>
                                <p className="text-[11px] font-mono text-emerald-600 font-bold">
                                  Online · ID: {activeChatAgent.id}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveChatAgent(null)}
                              className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="h-52 overflow-y-auto rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                            <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 max-w-[85%] shadow-xs">
                              Welcome! I am an Official Recharge Agent (ID: {activeChatAgent.id}). Share your Account ID ({activeUserId}) and desired coin package.
                            </div>
                            {(agentChatMessages[activeChatAgent.id] ?? []).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${msg.fromUser ? 'justify-end' : 'justify-start'}`}
                              >
                                <div className="rounded-2xl rounded-tr-sm bg-[#059669] text-white px-3 py-2 text-xs max-w-[85%] shadow-xs">
                                  <p>{msg.text}</p>
                                  <p className="text-[9px] text-emerald-100 mt-0.5 text-right">
                                    {msg.time}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-1.5 flex-wrap">
                            {[
                              `My ID is ${activeUserId}, I want to recharge coins`,
                              'Are you available now?',
                            ].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setAgentChatDraft(preset)}
                                className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800 cursor-pointer"
                              >
                                {preset}
                              </button>
                            ))}
                          </div>

                          <form onSubmit={handleSendAgentChat} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={agentChatDraft}
                              onChange={(e) => setAgentChatDraft(e.target.value)}
                              placeholder="Type a message..."
                              className="flex-1 min-h-[42px] rounded-xl bg-slate-100 border border-slate-200 px-3 text-xs text-slate-900 focus:outline-none focus:border-[#059669]"
                            />
                            <button
                              type="submit"
                              className="min-h-[42px] px-4 rounded-xl bg-[#2DD4BF] hover:bg-[#14B8A6] text-white font-extrabold text-xs flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Send</span>
                            </button>
                          </form>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* WhatsApp Contact Popup */}
                  <AnimatePresence>
                    {whatsappModalAgent && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setWhatsappModalAgent(null)}
                        className="fixed inset-0 z-[220] bg-black/60 flex items-center justify-center p-4"
                      >
                        <motion.div
                          initial={{ scale: 0.94 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0.94 }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full max-w-sm rounded-3xl bg-white text-slate-900 p-5 space-y-4 shadow-2xl text-center"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#16A34A] uppercase tracking-wider">
                              Official Agent WhatsApp
                            </span>
                            <button
                              type="button"
                              onClick={() => setWhatsappModalAgent(null)}
                              className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <img
                              src={whatsappModalAgent.avatar || OFFICIAL_MASCOT_IMAGE}
                              alt={whatsappModalAgent.name}
                              className="w-16 h-16 mx-auto rounded-full object-cover border-2 border-emerald-300"
                            />
                            <p className="text-base font-extrabold text-slate-900">
                              {whatsappModalAgent.name} {whatsappModalAgent.countryFlag}
                            </p>
                            <p className="text-xs font-mono text-amber-600 font-bold">
                              ID: {whatsappModalAgent.id}
                            </p>
                          </div>

                          {(() => {
                            const waNumber =
                              whatsappModalAgent.agentWhatsapp ||
                              whatsappModalAgent.linkedPhone ||
                              '+212600000000';
                            const cleanWaDigits = waNumber.replace(/[^\d]/g, '');
                            const waHref = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(`Hello ${whatsappModalAgent.name}, I want to recharge coins on MYAW CHAT (My ID: ${activeUserId})`)}`;
                            return (
                              <div className="space-y-2.5">
                                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2">
                                  <span className="font-mono text-sm font-extrabold text-slate-900">
                                    {waNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(waNumber).catch(() => {});
                                      setCopiedWhatsapp(true);
                                      onShowToast('WhatsApp number copied!');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedWhatsapp ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>{copiedWhatsapp ? 'Copied' : 'Copy'}</span>
                                  </button>
                                </div>

                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full min-h-[46px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md"
                                >
                                  <Phone className="w-4 h-4" />
                                  <span>Open WhatsApp</span>
                                </a>
                              </div>
                            );
                          })()}
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })()}
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== CUSTOMER SERVICE QUICK MODAL ==================== */}
      <AnimatePresence>
        {supportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSupportModalOpen(false)}
            className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white text-slate-900 p-5 text-center space-y-3 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-[#1E9462] mx-auto flex items-center justify-center">
                <MessageCircleHeart className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold">24/7 Morocco Customer Service 🇲🇦</h3>
              <p className="text-xs text-slate-600">
                Official Room ID: <strong>{OWNER_ACCOUNT_ID}</strong> · Connected as{' '}
                <strong>
                  {userName} ({activeUserId})
                </strong>
                . Need help with any recharge? Send a ticket anytime.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSupportModalOpen(false);
                  onShowToast('Support ticket sent to Official Room 10000 ✓');
                }}
                className="w-full min-h-[42px] rounded-xl bg-[#1E9462] text-white font-bold text-xs cursor-pointer"
              >
                Ping Official Support (Room 10000)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== SECURE CHECKOUT MODAL (GOOGLE PAY PRO / CARD) ==================== */}
      <AnimatePresence>
        {pendingPack && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCancelPayment}
            className="fixed inset-0 z-[95] bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 p-5 space-y-4 shadow-2xl"
            >
              {paymentStage === 'form' && (
                <form onSubmit={handlePaySubmit} className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#00A859] flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        {pendingPack.methodName} · Secure Checkout
                      </p>
                      <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                        {pendingPack.title}
                      </h3>
                      <p className="text-sm font-mono font-extrabold text-amber-600 mt-0.5">
                        Total: {pendingPack.priceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelPayment}
                      className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2.5 rounded-2xl bg-[#F7F8FA] border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#1E9462] font-bold">
                      <span className="flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        {pendingPack.methodName}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#00A859]" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500">Card / Google Pay Account</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full min-h-[38px] rounded-xl bg-white border border-slate-200 px-3 text-sm font-mono text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">Expiry</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className="w-full min-h-[38px] rounded-xl bg-white border border-slate-200 px-3 text-sm font-mono text-slate-900"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-slate-500">CVV</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          className="w-full min-h-[38px] rounded-xl bg-white border border-slate-200 px-3 text-sm font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500">Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full min-h-[38px] rounded-xl bg-white border border-slate-200 px-3 text-sm text-slate-900"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs font-semibold text-red-600 text-center">{formError}</p>
                  )}

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={handleCancelPayment}
                      className="min-h-[46px] px-5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 min-h-[46px] rounded-2xl text-slate-900 font-extrabold text-sm cursor-pointer shadow-md"
                      style={{
                        background: 'linear-gradient(180deg, #FFE678 0%, #F5C73B 100%)',
                      }}
                    >
                      Pay {pendingPack.priceLabel}
                    </button>
                  </div>
                </form>
              )}

              {paymentStage === 'processing' && (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-[#00A859] flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-[#00A859] animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-extrabold text-slate-900">Processing Payment...</h3>
                    <p className="text-xs text-slate-500">
                      {pendingPack.methodName} · {pendingPack.priceLabel}
                    </p>
                  </div>
                </div>
              )}

              {paymentStage === 'success' && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="py-6 text-center space-y-4"
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 border-2 border-[#00A859] flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9 text-[#00A859]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold text-slate-900">Recharge Successful!</h3>
                    <p className="text-xs font-mono text-slate-500">Order ID: {orderId}</p>
                    <p className="font-mono text-2xl font-extrabold text-amber-600 pt-1">
                      +{pendingPack.coins.toLocaleString()} 🪙
                    </p>
                    {pendingPack.svipReward && (
                      <p className="text-xs font-extrabold text-[#1E9462]">
                        + SVIP{pendingPack.svipReward} Activated!
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPendingPack(null)}
                    className="w-full min-h-[46px] rounded-2xl bg-[#00A859] text-white font-extrabold text-sm cursor-pointer"
                  >
                    Done · View Balance
                  </button>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
