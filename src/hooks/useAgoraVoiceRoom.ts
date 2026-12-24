import { useCallback, useEffect, useRef, useState } from 'react';
import AgoraRTC, {
  IAgoraRTCClient,
  IAgoraRTCRemoteUser,
  IBufferSourceAudioTrack,
  IMicrophoneAudioTrack,
  UID,
} from 'agora-rtc-sdk-ng';
import { RoomChatEntry, RoomGift, RoomSeat } from '../data/smixeData';

AgoraRTC.setLogLevel(4);

export interface RoomGiftBroadcastEvent {
  eventId: string;
  roomId: string;
  gift: {
    id: string;
    name: string;
    icon: string;
    image?: string;
    price: number;
    isRebate?: boolean;
  };
  quantity: number;
  comboCount?: number;
  isRebate?: boolean;
  rebateGain?: number;
  rebateMultiplier?: number;
  rebateWinCoins?: number;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  targetName: string;
  targetSeatNumber?: number;
  vipLevel: number;
  wealthLevel?: number;
  chatEntry?: RoomChatEntry;
}

interface UseAgoraVoiceRoomOptions {
  inRoom: boolean;
  roomId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  micOn: boolean;
  stealth?: boolean;
  onRemoteChat?: (entry: RoomChatEntry) => void;
  onRemoteGift?: (event: RoomGiftBroadcastEvent) => void;
  onSeatStateSync?: (seats: RoomSeat[], allMicsLocked: boolean) => void;
  onNotify?: (msg: string) => void;
  onMicUnavailable?: () => void;
}

export function toNumericUid(rawId: string): number {
  const trimmed = rawId.trim();
  if (/^\d+$/.test(trimmed)) {
    const parsed = Number(trimmed);
    if (Number.isSafeInteger(parsed) && parsed > 0 && parsed < 2_147_483_647) {
      return parsed;
    }
  }
  let hash = 2166136261;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash ^= trimmed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 2_000_000_000) + 1;
}

export function useAgoraVoiceRoom({
  inRoom,
  roomId,
  userId,
  userName,
  userAvatar,
  micOn,
  stealth = false,
  onRemoteChat,
  onRemoteGift,
  onSeatStateSync,
  onNotify,
  onMicUnavailable,
}: UseAgoraVoiceRoomOptions) {
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localAudioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const bgMusicTrackRef = useRef<IBufferSourceAudioTrack | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const heartbeatTimerRef = useRef<number | null>(null);
  const joinedChannelRef = useRef<string | null>(null);
  const seenEventIdsRef = useRef<Set<string>>(new Set());

  const [voiceConnected, setVoiceConnected] = useState(false);
  const [speakingUids, setSpeakingUids] = useState<number[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [participants, setParticipants] = useState<
    { userId: string; userName: string; avatar: string; agoraUid: number }[]
  >([]);

  const callbacksRef = useRef({
    onRemoteChat,
    onRemoteGift,
    onSeatStateSync,
    onNotify,
    onMicUnavailable,
  });
  callbacksRef.current = {
    onRemoteChat,
    onRemoteGift,
    onSeatStateSync,
    onNotify,
    onMicUnavailable,
  };

  const latestIdentityRef = useRef({
    roomId,
    userId,
    userName,
    userAvatar,
    micOn,
    stealth,
    agoraUid: toNumericUid(userId),
  });
  latestIdentityRef.current = {
    roomId,
    userId,
    userName,
    userAvatar,
    micOn,
    stealth,
    agoraUid: toNumericUid(userId),
  };

  const sendWs = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  const markSeen = useCallback((eventId: string): boolean => {
    if (!eventId) return false;
    if (seenEventIdsRef.current.has(eventId)) return true;
    seenEventIdsRef.current.add(eventId);
    if (seenEventIdsRef.current.size > 300) {
      const first = seenEventIdsRef.current.values().next().value;
      if (first) seenEventIdsRef.current.delete(first);
    }
    return false;
  }, []);

  const releaseAudioMixingTrack = useCallback(async () => {
    const client = clientRef.current;
    const track = bgMusicTrackRef.current;
    bgMusicTrackRef.current = null;
    if (track) {
      try {
        track.stopProcessAudioBuffer();
      } catch {
        // ignore stop errors
      }
      try {
        if (client && joinedChannelRef.current) {
          await client.unpublish([track]).catch(() => {});
        }
        track.stop();
        track.close();
      } catch {
        // ignore cleanup errors
      }
    }
  }, []);

  const releaseLocalMicTrack = useCallback(async () => {
    const client = clientRef.current;
    const track = localAudioTrackRef.current;
    localAudioTrackRef.current = null;
    if (track) {
      try {
        if (client && joinedChannelRef.current) {
          await client.unpublish([track]).catch(() => {});
        }
        track.stop();
        track.close();
      } catch {
        // ignore cleanup errors
      }
    }
  }, []);

  const ensureAndPublishMicTrack = useCallback(
    async (enabled: boolean, seatNumber?: number): Promise<boolean> => {
      const client = clientRef.current;
      if (!client || !joinedChannelRef.current) return false;
      if (!enabled) {
        if (localAudioTrackRef.current) {
          await localAudioTrackRef.current.setEnabled(false).catch(() => {});
        }
        return true;
      }

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        callbacksRef.current.onMicUnavailable?.();
        return false;
      }

      try {
        if (navigator.permissions?.query) {
          const perm = await navigator.permissions
            .query({ name: 'microphone' as PermissionName })
            .catch(() => null);
          if (perm && perm.state === 'denied') {
            callbacksRef.current.onMicUnavailable?.();
            return false;
          }
        }

        let track = localAudioTrackRef.current;
        if (!track) {
          track = await AgoraRTC.createMicrophoneAudioTrack({
            AEC: true,
            ANS: true,
            AGC: true,
          });
          localAudioTrackRef.current = track;
          await track.setEnabled(true);
          await client.publish([track]);
        } else {
          await track.setEnabled(true);
          const alreadyPublished = client.localTracks.some((t) => t === track);
          if (!alreadyPublished) {
            await client.publish([track]);
          }
        }
        return true;
      } catch {
        callbacksRef.current.onMicUnavailable?.();
        return false;
      }
    },
    []
  );

  // Main Agora RTC + WebSocket room lifecycle (Join Room / Leave Room)
  useEffect(() => {
    if (!inRoom) {
      setVoiceConnected(false);
      setSpeakingUids([]);
      setOnlineCount(0);
      setParticipants([]);
      return;
    }

    let cancelled = false;
    const channelName = `smixe_room_${roomId.replace(/[^a-zA-Z0-9_-]/g, '') || '1063'}`;
    const agoraUid = toNumericUid(userId);

    // 1. Connect WebSocket for 8-seat sync, chat, presence & room-wide gift video broadcasts
    const connectWebSocket = () => {
      if (cancelled) return;
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProto}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) {
          ws.close();
          return;
        }
        ws.send(
          JSON.stringify({
            type: 'room:join',
            roomId: latestIdentityRef.current.roomId,
            userId: latestIdentityRef.current.userId,
            userName: latestIdentityRef.current.userName,
            avatar: latestIdentityRef.current.userAvatar,
            agoraUid: latestIdentityRef.current.agoraUid,
            stealth: latestIdentityRef.current.stealth,
          })
        );
        if (heartbeatTimerRef.current) window.clearInterval(heartbeatTimerRef.current);
        heartbeatTimerRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'room:ping' }));
          }
        }, 20_000);
      };

      ws.onmessage = (evt) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(String(evt.data)) as Record<string, unknown>;
        } catch {
          return;
        }

        if (data.type === 'room:state' && data.roomId === latestIdentityRef.current.roomId) {
          const seats = Array.isArray(data.seats) ? (data.seats as RoomSeat[]) : [];
          const allLocked = Boolean(data.allMicsLocked);
          if (typeof data.onlineCount === 'number') {
            setOnlineCount(data.onlineCount);
          }
          if (Array.isArray(data.participants)) {
            setParticipants(
              data.participants as {
                userId: string;
                userName: string;
                avatar: string;
                agoraUid: number;
              }[]
            );
          }
          if (seats.length > 0) {
            callbacksRef.current.onSeatStateSync?.(seats, allLocked);
          }
        } else if (
          data.type === 'room:chat_broadcast' &&
          data.roomId === latestIdentityRef.current.roomId
        ) {
          const eventId = typeof data.eventId === 'string' ? data.eventId : '';
          if (eventId && markSeen(eventId)) return;
          if (data.entry) {
            callbacksRef.current.onRemoteChat?.(data.entry as RoomChatEntry);
          }
        } else if (
          data.type === 'room:gift_broadcast' &&
          data.roomId === latestIdentityRef.current.roomId
        ) {
          const eventId = typeof data.eventId === 'string' ? data.eventId : '';
          if (eventId && markSeen(eventId)) return;
          callbacksRef.current.onRemoteGift?.(data as unknown as RoomGiftBroadcastEvent);
        }
      };

      ws.onclose = () => {
        if (heartbeatTimerRef.current) {
          window.clearInterval(heartbeatTimerRef.current);
          heartbeatTimerRef.current = null;
        }
        if (!cancelled) {
          reconnectTimerRef.current = window.setTimeout(connectWebSocket, 1800);
        }
      };
    };

    connectWebSocket();

    // 2. Connect Agora RTC Audio Engine
    const connectAgora = async () => {
      try {
        const tokenResp = await fetch('/api/agora/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channelName,
            uid: agoraUid,
            role: 'publisher',
          }),
        });
        if (!tokenResp.ok) {
          throw new Error('Failed to obtain Agora token');
        }
        const tokenData = (await tokenResp.json()) as {
          appId: string;
          channelName: string;
          uid: number;
          token: string | null;
          needsCertificateSecret?: boolean;
        };

        if (cancelled) return;

        const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
        clientRef.current = client;

        client.on('user-published', async (remoteUser: IAgoraRTCRemoteUser, mediaType) => {
          if (mediaType !== 'audio') return;
          try {
            await client.subscribe(remoteUser, 'audio');
            remoteUser.audioTrack?.play();
          } catch {
            // ignore subscribe race
          }
        });

        client.on('user-unpublished', (_remoteUser: IAgoraRTCRemoteUser) => {
          // Agora SDK stops remote track automatically on unsubscribe
        });

        client.on('volume-indicator', (volumes: { uid: UID; level: number }[]) => {
          const active = volumes
            .filter((v) => v.level > 6)
            .map((v) => Number(v.uid === 0 ? agoraUid : v.uid))
            .filter((n) => Number.isFinite(n));
          setSpeakingUids(active);
        });

        client.on('token-privilege-will-expire', async () => {
          try {
            const refreshRes = await fetch('/api/agora/token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ channelName, uid: agoraUid, role: 'publisher' }),
            });
            if (refreshRes.ok) {
              const refreshed = (await refreshRes.json()) as { token?: string | null };
              if (refreshed.token) {
                await client.renewToken(refreshed.token);
              }
            }
          } catch {
            // ignore transient refresh failure
          }
        });

        await client.join(tokenData.appId, channelName, tokenData.token ?? null, tokenData.uid);
        if (cancelled) {
          await client.leave().catch(() => {});
          return;
        }

        joinedChannelRef.current = channelName;
        client.enableAudioVolumeIndicator();
        setVoiceConnected(true);
      } catch (err) {
        if (cancelled) return;
        setVoiceConnected(false);
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('CAN_NOT_GET_GATEWAY_SERVER') || msg.toLowerCase().includes('token')) {
          callbacksRef.current.onNotify?.(
            'ملاحظة: فعّل AGORA_APP_CERTIFICATE في Secrets لتشغيل بث الصوت المباشر عبر Agora'
          );
        }
      }
    };

    connectAgora();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (heartbeatTimerRef.current) {
        window.clearInterval(heartbeatTimerRef.current);
        heartbeatTimerRef.current = null;
      }
      if (wsRef.current) {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'room:leave' }));
        }
        wsRef.current.close();
        wsRef.current = null;
      }

      const client = clientRef.current;
      clientRef.current = null;
      joinedChannelRef.current = null;
      Promise.all([releaseAudioMixingTrack(), releaseLocalMicTrack()]).finally(() => {
        if (client) {
          client.leave().catch(() => {});
        }
      });
    };
  }, [inRoom, roomId, userId, markSeen, releaseLocalMicTrack, releaseAudioMixingTrack]);

  // Keep mic hardware muted/unmuted in sync with UI micOn state when seated
  const setMicEnabled = useCallback(
    async (enabled: boolean, isSeated: boolean, seatNumber?: number) => {
      if (isSeated) {
        if (localAudioTrackRef.current) {
          await localAudioTrackRef.current.setEnabled(enabled).catch(() => {});
        } else if (enabled) {
          await ensureAndPublishMicTrack(true, seatNumber);
        }
      }
      if (typeof seatNumber === 'number') {
        sendWs({
          type: 'room:seat_action',
          roomId: latestIdentityRef.current.roomId,
          seatNumber,
          action: 'toggle_mute',
          userId: latestIdentityRef.current.userId,
          micOn: enabled,
        });
      }
    },
    [ensureAndPublishMicTrack, sendWs]
  );

  const sendSeatAction = useCallback(
    async (
      seatNumber: number,
      action: 'up_mic' | 'toggle_lock' | 'leave',
      currentMicOn: boolean
    ) => {
      sendWs({
        type: 'room:seat_action',
        roomId: latestIdentityRef.current.roomId,
        seatNumber,
        action,
        userId: latestIdentityRef.current.userId,
        userName: latestIdentityRef.current.userName,
        avatar: latestIdentityRef.current.userAvatar,
        agoraUid: latestIdentityRef.current.agoraUid,
        micOn: currentMicOn,
      });

      if (action === 'up_mic') {
        await ensureAndPublishMicTrack(currentMicOn, seatNumber);
      } else if (action === 'leave') {
        await releaseLocalMicTrack();
      }
    },
    [ensureAndPublishMicTrack, releaseLocalMicTrack, sendWs]
  );

  const sendRoomChat = useCallback(
    (entry: Omit<RoomChatEntry, 'id' | 'time'>): string => {
      const eventId = `rc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      markSeen(eventId);
      sendWs({
        type: 'room:chat',
        roomId: latestIdentityRef.current.roomId,
        eventId,
        entry,
      });
      return eventId;
    },
    [markSeen, sendWs]
  );

  const broadcastGift = useCallback(
    (params: {
      gift: RoomGift;
      quantity: number;
      targetName: string;
      targetSeatNumber?: number;
      vipLevel: number;
      wealthLevel?: number;
      isRebate?: boolean;
      comboCount?: number;
      rebateGain?: number;
      rebateMultiplier?: number;
      rebateWinCoins?: number;
    }): string => {
      const eventId = `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      markSeen(eventId);
      sendWs({
        type: 'room:gift',
        roomId: latestIdentityRef.current.roomId,
        eventId,
        giftId: params.gift.id,
        giftName: params.gift.name,
        giftIcon: params.gift.icon,
        giftImage: params.gift.image,
        giftPrice: params.gift.price,
        quantity: params.quantity,
        comboCount: params.comboCount ?? params.quantity,
        isRebate: Boolean(params.isRebate || params.gift.isRebate || params.gift.tab === 'rebate'),
        rebateGain: params.rebateGain ?? 0,
        rebateMultiplier: params.rebateMultiplier ?? 0,
        rebateWinCoins: params.rebateWinCoins ?? 0,
        senderId: latestIdentityRef.current.userId,
        senderName: latestIdentityRef.current.userName,
        senderAvatar: latestIdentityRef.current.userAvatar,
        targetName: params.targetName,
        targetSeatNumber: params.targetSeatNumber,
        vipLevel: params.vipLevel,
        wealthLevel: params.wealthLevel ?? 1,
      });
      return eventId;
    },
    [markSeen, sendWs]
  );

  const broadcastAllMicsLocked = useCallback(
    (locked: boolean) => {
      sendWs({
        type: 'room:mic_lock_all',
        roomId: latestIdentityRef.current.roomId,
        locked,
      });
    },
    [sendWs]
  );

  const startAudioMixing = useCallback(
    async (file: File, volumePct = 50, onEnded?: () => void): Promise<boolean> => {
      await releaseAudioMixingTrack();
      const client = clientRef.current;
      if (!client || !joinedChannelRef.current) return false;
      try {
        const clamped = Math.max(0, Math.min(100, Math.round(volumePct)));
        const track = await AgoraRTC.createBufferSourceAudioTrack({ source: file });
        bgMusicTrackRef.current = track;
        track.setVolume(clamped);
        track.on('source-state-change', (currentState: string) => {
          if (currentState === 'stopped') {
            onEnded?.();
          }
        });
        track.startProcessAudioBuffer({ loop: false });
        track.play();
        await client.publish([track]);
        return true;
      } catch {
        await releaseAudioMixingTrack();
        return false;
      }
    },
    [releaseAudioMixingTrack]
  );

  const stopAudioMixing = useCallback(async () => {
    await releaseAudioMixingTrack();
  }, [releaseAudioMixingTrack]);

  const adjustAudioMixingVolume = useCallback((volumePct: number) => {
    const track = bgMusicTrackRef.current;
    if (!track) return;
    try {
      track.setVolume(Math.max(0, Math.min(100, Math.round(volumePct))));
    } catch {
      // ignore volume adjustment errors
    }
  }, []);

  return {
    voiceConnected,
    speakingUids,
    onlineCount,
    participants,
    agoraUid: toNumericUid(userId),
    sendSeatAction,
    setMicEnabled,
    sendRoomChat,
    broadcastGift,
    broadcastAllMicsLocked,
    startAudioMixing,
    stopAudioMixing,
    adjustAudioMixingVolume,
  };
}
