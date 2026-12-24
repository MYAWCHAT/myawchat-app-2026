import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, AlertTriangle, X, ShieldCheck } from 'lucide-react';
import { SmixeRealCat } from './SmixeCatMascot';
import { TermsPolicyContent } from './TermsPolicyView';
import type { ManagedUserRecord } from '../data/officialPanelData';

export const LOGIN_BACKGROUND_VIDEO = '/assets/aistudio/VID-20261217-WA0025_c8e1e610.mp4';

interface LoginVideoScreenProps {
  activeId: string;
  managedUsers: ManagedUserRecord[];
  deviceAccountIds: string[];
  maxDeviceAccounts?: number;
  isOfficialOwnerAuthorized?: boolean;
  onSendLoginOtp?: (phone: string) => Promise<{
    ok: boolean;
    error?: string;
    previewCode?: string;
  }>;
  onLoginWithCredential?: (input: {
    method: 'gmail' | 'phone';
    identifier: string;
    otp?: string;
    countryFlag?: string;
    displayName?: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    accountId?: string;
  }>;
  onSwitchAccountId?: (targetId: string) => void;
  onEnterSuccess: () => void;
  onShowToast: (msg: string) => void;
}

export function LoginVideoScreen({
  activeId,
  managedUsers,
  deviceAccountIds,
  maxDeviceAccounts = 3,
  isOfficialOwnerAuthorized = false,
  onSendLoginOtp,
  onLoginWithCredential,
  onSwitchAccountId,
  onEnterSuccess,
  onShowToast,
}: LoginVideoScreenProps) {
  const [loginMode, setLoginMode] = useState<'gmail' | 'phone' | null>(null);
  const [gmailInput, setGmailInput] = useState('');
  const [phoneCode, setPhoneCode] = useState('+212');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpPreviewHint, setOtpPreviewHint] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [countryFlag, setCountryFlag] = useState('🇲🇦');
  const [agreedPolicy, setAgreedPolicy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const activeUser = managedUsers.find((u) => u.id === activeId);
  const storedUserId =
    typeof window !== 'undefined' ? window.localStorage.getItem('userId') : null;
  const storedRole =
    typeof window !== 'undefined' ? window.localStorage.getItem('role') : null;
  const isOfficialSession =
    isOfficialOwnerAuthorized &&
    (String(activeId) === '10000' ||
      String(storedUserId) === '10000' ||
      storedRole === 'OFFICIAL OWNER' ||
      storedRole === 'OFFICIEL');
  const isActiveOfficialAccount =
    Boolean(activeUser) &&
    (activeUser!.id === '10000' ||
      Boolean(activeUser!.isOwner) ||
      activeUser!.name.trim().toUpperCase() === 'OFFICIEL');
  const canShowPrimaryQuickEnter =
    Boolean(activeUser) &&
    deviceAccountIds.includes(activeUser!.id) &&
    (!isActiveOfficialAccount || isOfficialSession);

  const handleQuickEnterAccount = (targetId: string) => {
    if (!agreedPolicy) {
      setErrorMsg('Please agree to all Policies & Privacy first.');
      return;
    }
    if (targetId !== activeId && onSwitchAccountId) {
      onSwitchAccountId(targetId);
    }
    onEnterSuccess();
  };

  const handleGmailSubmit = async () => {
    if (!agreedPolicy) {
      setErrorMsg('Please agree to all Policies & Privacy first.');
      return;
    }
    const cleanEmail = gmailInput.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/i.test(cleanEmail)) {
      setErrorMsg('Please enter a valid @gmail.com email address.');
      return;
    }
    if (!onLoginWithCredential) {
      onEnterSuccess();
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const res = await onLoginWithCredential({
      method: 'gmail',
      identifier: cleanEmail,
      countryFlag,
      displayName: displayNameInput.trim() || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not sign in with Gmail.');
      return;
    }
    onEnterSuccess();
  };

  const handleSendOtp = async () => {
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 6) {
      setErrorMsg('Please enter a valid phone number first.');
      return;
    }
    const fullPhone = `${phoneCode}${digits}`;
    if (!onSendLoginOtp) {
      setOtpSent(true);
      return;
    }
    setOtpSending(true);
    setErrorMsg('');
    const res = await onSendLoginOtp(fullPhone);
    setOtpSending(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not send OTP.');
      return;
    }
    setOtpSent(true);
    if (res.previewCode) {
      setOtpPreviewHint(res.previewCode);
      onShowToast(`Verification code sent: ${res.previewCode}`);
    } else {
      onShowToast(`Verification code sent to ${fullPhone}`);
    }
  };

  const handlePhoneSubmit = async () => {
    if (!agreedPolicy) {
      setErrorMsg('Please agree to all Policies & Privacy first.');
      return;
    }
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 6) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (otpInput.trim().length < 4) {
      setErrorMsg('Enter the 4-digit OTP verification code.');
      return;
    }
    const fullPhone = `${phoneCode}${digits}`;
    const flagMap: Record<string, string> = {
      '+212': '🇲🇦',
      '+966': '🇸🇦',
      '+20': '🇪🇬',
      '+971': '🇦🇪',
      '+213': '🇩🇿',
      '+216': '🇹🇳',
      '+33': '🇫🇷',
      '+1': '🇺🇸',
    };
    if (!onLoginWithCredential) {
      onEnterSuccess();
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const res = await onLoginWithCredential({
      method: 'phone',
      identifier: fullPhone,
      otp: otpInput.trim(),
      countryFlag: flagMap[phoneCode] || '🇲🇦',
      displayName: displayNameInput.trim() || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Phone verification failed.');
      return;
    }
    onEnterSuccess();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[260] bg-[#0B2E2A] text-white overflow-y-auto"
    >
      {/* Full-Screen Animated Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="fixed inset-0 w-full h-full object-cover pointer-events-none"
      >
        <source src={LOGIN_BACKGROUND_VIDEO} type="video/mp4" />
      </video>

      {/* Atmospheric Dark Scrim */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1.5px] pointer-events-none" />

      {/* Centered Login Content */}
      <div className="relative z-10 min-h-screen w-full max-w-sm mx-auto px-5 py-8 flex flex-col items-center justify-center text-center space-y-4">
        <SmixeRealCat size={114} />

        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold tracking-wider text-[#FFC107] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]">
            MYAW CHAT
          </h1>
          <p className="text-[11px] font-semibold text-white/80">
            Accounts on this phone: {deviceAccountIds.length} / {maxDeviceAccounts}
          </p>
        </div>

        {errorMsg && (
          <div className="w-full rounded-xl bg-rose-950/90 border border-rose-400/70 px-3 py-2.5 text-xs font-bold text-rose-100 flex items-center gap-2 text-left">
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Continue with Gmail */}
        {loginMode !== 'gmail' ? (
          <button
            type="button"
            onClick={() => {
              setLoginMode('gmail');
              setErrorMsg('');
            }}
            className="w-full min-h-[48px] rounded-2xl bg-white hover:bg-white/95 text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-[0.99] transition-transform"
          >
            <Mail className="w-4 h-4 text-rose-500" />
            <span>Continue with Gmail</span>
          </button>
        ) : (
          <div className="w-full rounded-2xl bg-black/75 border border-[#FFC107]/65 p-3.5 space-y-2.5 text-left backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#FFC107]">Gmail Sign In</span>
              <button
                type="button"
                onClick={() => setLoginMode(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="email"
              value={gmailInput}
              onChange={(e) => {
                setGmailInput(e.target.value);
                setErrorMsg('');
              }}
              placeholder="example@gmail.com"
              className="w-full min-h-[44px] rounded-xl bg-white text-black px-3 text-sm font-medium focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                placeholder="Name (optional)"
                maxLength={24}
                className="min-h-[40px] rounded-xl bg-white text-black px-2.5 text-xs focus:outline-none"
              />
              <select
                value={countryFlag}
                onChange={(e) => setCountryFlag(e.target.value)}
                className="min-h-[40px] rounded-xl bg-white text-black px-2 text-xs font-semibold"
              >
                <option value="🇲🇦">🇲🇦 Morocco</option>
                <option value="🇸🇦">🇸🇦 Saudi</option>
                <option value="🇪🇬">🇪🇬 Egypt</option>
                <option value="🇦🇪">🇦🇪 UAE</option>
                <option value="🇩🇿">🇩🇿 Algeria</option>
                <option value="🇹🇳">🇹🇳 Tunisia</option>
                <option value="🇫🇷">🇫🇷 France</option>
                <option value="🇺🇸">🇺🇸 USA</option>
              </select>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleGmailSubmit}
              className="w-full min-h-[44px] rounded-xl bg-white text-black font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Continue with Gmail'}
            </button>
          </div>
        )}

        {/* Phone Number + Login with Phone */}
        {loginMode !== 'phone' ? (
          <div className="w-full space-y-2">
            <div className="flex gap-2">
              <select
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
                className="min-h-[46px] rounded-xl bg-white text-black px-2 text-xs font-mono font-bold"
              >
                <option value="+212">🇲🇦 +212</option>
                <option value="+966">🇸🇦 +966</option>
                <option value="+20">🇪🇬 +20</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+213">🇩🇿 +213</option>
                <option value="+216">🇹🇳 +216</option>
                <option value="+33">🇫🇷 +33</option>
                <option value="+1">🇺🇸 +1</option>
              </select>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Phone Number"
                className="flex-1 min-h-[46px] rounded-xl bg-white text-black px-3 text-sm font-mono focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginMode('phone');
                setErrorMsg('');
                if (phoneInput.replace(/\D/g, '').length >= 6 && !otpSent) {
                  handleSendOtp();
                }
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#FFC107] hover:bg-[#FFB300] text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-[0.99] transition-transform"
            >
              <Phone className="w-4 h-4" />
              <span>Login with Phone</span>
            </button>
          </div>
        ) : (
          <div className="w-full rounded-2xl bg-black/75 border border-[#FFC107]/65 p-3.5 space-y-2.5 text-left backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#FFC107]">Phone + OTP Login</span>
              <button
                type="button"
                onClick={() => setLoginMode(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <select
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
                className="min-h-[42px] rounded-xl bg-white text-black px-2 text-xs font-mono font-bold"
              >
                <option value="+212">🇲🇦 +212</option>
                <option value="+966">🇸🇦 +966</option>
                <option value="+20">🇪🇬 +20</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+213">🇩🇿 +213</option>
                <option value="+216">🇹🇳 +216</option>
                <option value="+33">🇫🇷 +33</option>
                <option value="+1">🇺🇸 +1</option>
              </select>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Phone Number"
                className="flex-1 min-h-[42px] rounded-xl bg-white text-black px-3 text-sm font-mono focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={displayNameInput}
              onChange={(e) => setDisplayNameInput(e.target.value)}
              placeholder="Name (optional)"
              maxLength={24}
              className="w-full min-h-[40px] rounded-xl bg-white text-black px-3 text-xs focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="4-digit OTP"
                className="flex-1 min-h-[42px] rounded-xl bg-white text-black px-3 text-sm font-mono focus:outline-none"
              />
              <button
                type="button"
                disabled={otpSending}
                onClick={handleSendOtp}
                className="min-h-[42px] px-3 rounded-xl bg-[#00A651] text-white text-xs font-extrabold cursor-pointer shrink-0 disabled:opacity-50"
              >
                {otpSending ? '...' : otpSent ? 'Resend' : 'Send OTP'}
              </button>
            </div>
            {otpPreviewHint && (
              <p className="text-[11px] font-mono text-[#FFD54F]">
                OTP Code: <strong>{otpPreviewHint}</strong>
              </p>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={handlePhoneSubmit}
              className="w-full min-h-[44px] rounded-xl bg-[#FFC107] text-black font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Verify OTP & Enter'}
            </button>
          </div>
        )}

        {/* Agree to Policies & Privacy */}
        <label className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer">
          <input
            type="checkbox"
            checked={agreedPolicy}
            onChange={(e) => {
              setAgreedPolicy(e.target.checked);
              if (e.target.checked) setErrorMsg('');
            }}
            className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
          />
          <span className="text-xs text-white/90 leading-snug">
            I agree to all{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setTermsOpen(true);
              }}
              className="text-[#FFC107] underline font-bold cursor-pointer"
            >
              Policies &amp; Privacy
            </button>
          </span>
        </label>

        {/* Quick Enter Existing Signed-in Account on This Phone (OFFICIEL shown ONLY to Official Owner) */}
        {canShowPrimaryQuickEnter && activeUser && (
          <div className="w-full pt-1 space-y-2">
            <button
              type="button"
              onClick={() => handleQuickEnterAccount(activeUser.id)}
              className="w-full min-h-[44px] rounded-2xl bg-[#00A651]/90 hover:bg-[#00A651] border border-emerald-300/40 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#FFE999]" />
              <span>
                Enter as {activeUser.name} (ID: {activeUser.id})
              </span>
            </button>

            {deviceAccountIds.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {managedUsers
                  .filter(
                    (u) =>
                      deviceAccountIds.includes(u.id) &&
                      u.id !== activeUser.id &&
                      (isOfficialSession ||
                        (u.id !== '10000' &&
                          !u.isOwner &&
                          u.name.trim().toUpperCase() !== 'OFFICIEL'))
                  )
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleQuickEnterAccount(u.id)}
                      className="px-2.5 py-1 rounded-full bg-black/60 border border-white/25 text-[11px] font-bold text-white/90 hover:border-[#FFC107] cursor-pointer"
                    >
                      {u.countryFlag} {u.name} ({u.id})
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Terms & Privacy Policy Viewer */}
      {termsOpen && (
        <div
          onClick={() => setTermsOpen(false)}
          className="fixed inset-0 z-[270] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[85vh] rounded-3xl bg-[#0A1315] border border-[#D4AF37]/50 overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <h3 className="text-sm font-extrabold text-[#FFE999]">Terms &amp; Privacy Policy</h3>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <TermsPolicyContent />
              <button
                type="button"
                onClick={() => {
                  setAgreedPolicy(true);
                  setErrorMsg('');
                  setTermsOpen(false);
                }}
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#003B3F] font-extrabold text-sm cursor-pointer"
              >
                Agree to All Policies &amp; Privacy
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
