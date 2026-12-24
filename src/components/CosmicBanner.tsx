import React from 'react';
import { LuxuryGiftArtwork } from './RoomLuxuryArt';

export type CosmicBannerPayload =
  | {
      kind: 'fixed_gift';
      senderName: string;
      senderAvatar: string;
      senderVip?: string;
      receiverName: string;
      receiverAvatar: string;
      giftId?: string;
      giftName: string;
      giftIcon: string;
      giftImage?: string;
      count: number;
    }
  | {
      kind: 'game';
      winnerName: string;
      winnerAvatar: string;
      winnerVip?: string;
      amountLabel: string; // e.g. '863.8B'
      gameName: string;
      gameImage: string;
    }
  | {
      kind: 'lucky_gift';
      senderName: string;
      senderAvatar: string;
      senderVip?: string;
      receiverName: string;
      receiverAvatar: string;
      giftId?: string;
      giftName: string;
      giftIcon: string;
      giftImage?: string;
      multiplier: number;
    }
  | {
      kind: 'notice';
      text: string;
    };

const FALLBACK_AVATAR = '/assets/banners/super_lion_icon.jpg';

function UnifiedAvatar({
  src,
  name,
  vip,
}: {
  src: string;
  name: string;
  vip?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center shrink-0 w-[62px] sm:w-[70px]">
      <div className="relative w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] rounded-full border-[2.5px] border-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.8)] overflow-hidden bg-[#1a0f05]">
        <img
          src={src || FALLBACK_AVATAR}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_AVATAR;
          }}
        />
      </div>
      <span
        className="mt-[2px] text-[10px] sm:text-[11px] font-black text-white leading-tight truncate max-w-[66px]"
        style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
      >
        {name}
      </span>
      {vip ? (
        <span className="mt-[1px] px-1.5 py-[0.5px] rounded-full bg-[#FFD700] text-[#1a0e00] text-[8px] sm:text-[9px] font-black leading-tight shadow">
          {vip}
        </span>
      ) : null}
    </div>
  );
}

function GiftThumb({
  giftId,
  giftIcon,
  giftImage,
  giftName,
}: {
  giftId?: string;
  giftIcon: string;
  giftImage?: string;
  giftName: string;
}) {
  if (giftId) {
    return (
      <div className="w-[40px] h-[40px] sm:w-[46px] sm:h-[46px] flex items-center justify-center shrink-0 scale-[0.76] sm:scale-[0.86] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
        <LuxuryGiftArtwork
          giftId={giftId}
          fallbackIcon={giftIcon}
          image={giftImage}
        />
      </div>
    );
  }
  if (giftImage) {
    return (
      <img
        src={giftImage}
        alt={giftName}
        referrerPolicy="no-referrer"
        className="w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
      />
    );
  }
  return (
    <span className="text-2xl sm:text-3xl leading-none shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
      {giftIcon}
    </span>
  );
}

export function CosmicBanner({ banner }: { banner: CosmicBannerPayload }) {
  const bgSrc =
    banner.kind === 'game'
      ? '/assets/banners/game-bar.png'
      : banner.kind === 'lucky_gift'
      ? '/assets/banners/luck-bar.png'
      : '/assets/banners/fixed-gift-bar.png';

  return (
    <div className="relative w-full max-w-[520px] select-none">
      <img
        src={bgSrc}
        alt={
          banner.kind === 'game'
            ? `${banner.winnerName} WIN ${banner.amountLabel}`
            : banner.kind === 'notice'
            ? banner.text
            : `${banner.senderName} ${banner.giftName}`
        }
        className="w-full h-auto block drop-shadow-[0_6px_18px_rgba(0,0,0,0.72)]"
      />

      <div className="absolute inset-0 flex items-center justify-between gap-1.5 sm:gap-2.5 px-7 sm:px-10 pb-[3%] pt-[1%]">
        {banner.kind === 'notice' && (
          <p
            className="w-full text-center text-white font-black text-xs sm:text-sm tracking-wide truncate px-3"
            style={{
              textShadow: '0 2px 6px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.7)',
            }}
          >
            {banner.text}
          </p>
        )}

        {banner.kind === 'fixed_gift' && (
          <>
            <UnifiedAvatar
              src={banner.senderAvatar}
              name={banner.senderName}
              vip={banner.senderVip}
            />
            <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center">
              <GiftThumb
                giftId={banner.giftId}
                giftIcon={banner.giftIcon}
                giftImage={banner.giftImage}
                giftName={banner.giftName}
              />
              <p
                className="text-[11px] sm:text-xs font-black text-white leading-tight truncate max-w-full"
                style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
              >
                {banner.giftName} <span className="text-[#FFE600]">x{banner.count}</span>
              </p>
            </div>
            <span
              className="text-base sm:text-lg font-black text-[#FFE600] shrink-0"
              style={{ textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}
              aria-hidden="true"
            >
              ➔
            </span>
            <UnifiedAvatar
              src={banner.receiverAvatar}
              name={banner.receiverName}
            />
          </>
        )}

        {banner.kind === 'game' && (
          <>
            <UnifiedAvatar
              src={banner.winnerAvatar}
              name={banner.winnerName}
              vip={banner.winnerVip}
            />
            <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center px-1">
              <p
                className="text-sm sm:text-lg font-black text-white leading-tight tracking-wide truncate max-w-full"
                style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
              >
                WIN <span className="text-[#FFE600]">{banner.amountLabel}</span>
              </p>
              <p
                className="text-[10px] sm:text-xs font-bold text-white/90 leading-tight truncate max-w-full mt-0.5"
                style={{ textShadow: '0 1px 4px rgba(0,0,0,0.9)' }}
              >
                {banner.gameName}
              </p>
            </div>
            <div className="w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] rounded-xl overflow-hidden border-2 border-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.75)] shrink-0 bg-[#0d1c3d]">
              <img
                src={banner.gameImage || '/assets/banners/super_lion_icon.jpg'}
                alt={banner.gameName}
                className="w-full h-full object-cover"
              />
            </div>
          </>
        )}

        {banner.kind === 'lucky_gift' && (
          <>
            <UnifiedAvatar
              src={banner.senderAvatar}
              name={banner.senderName}
              vip={banner.senderVip}
            />
            <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center">
              <GiftThumb
                giftId={banner.giftId}
                giftIcon={banner.giftIcon}
                giftImage={banner.giftImage}
                giftName={banner.giftName}
              />
              <p
                className="text-[11px] sm:text-xs font-black text-white leading-tight truncate max-w-full"
                style={{ textShadow: '0 2px 6px rgba(0,0,0,0.95)' }}
              >
                {banner.giftName} <span className="text-[#A5FF00]">x{banner.multiplier}</span>
              </p>
            </div>
            <UnifiedAvatar
              src={banner.receiverAvatar}
              name={banner.receiverName}
            />
          </>
        )}
      </div>
    </div>
  );
}
