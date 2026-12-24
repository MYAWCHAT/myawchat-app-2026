import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  Gift,
  Heart,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { RoomListing } from '../data/smixeData';
import { ManagedUserRecord } from '../data/officialPanelData';

type ExploreTab = 'Topping' | 'Hot' | 'Square' | 'Follow';

interface MomentComment {
  id: string;
  authorName: string;
  text: string;
  timestamp: string;
}

interface MomentPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  timestamp: string;
  text: string;
  translatedText?: string;
  imageUrl?: string;
  likes: number;
  likedByMe: boolean;
  gifts: number;
  comments: MomentComment[];
  category: 'Topping' | 'Hot' | 'Square';
  followed?: boolean;
}

const MOMENTS_STORAGE_KEY = 'smixe_explore_moments_v1';

const BANNED_MOMENT_WORDS = [
  'porn',
  'sex',
  'nude',
  'xxx',
  'سكس',
  'اباحي',
  'إباحي',
  'عري',
  'سياسة',
  'politics',
];

function createInitialMoments(): MomentPost[] {
  return [
    {
      id: 'mom-1',
      authorId: '10248850',
      authorName: 'User10248850',
      authorAvatar: '/src/assets/images/vip_user_avatar_1796472708211.jpg',
      timestamp: '2026-12-14 02:27',
      text: 'في كل ليلة هادئة لحظات دافئة وصحبة طيبة في غرف SMIXE 🌙✨',
      translatedText: 'Every calm night brings warm moments and good company in SMIXE rooms 🌙✨',
      imageUrl: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
      likes: 12,
      likedByMe: false,
      gifts: 500,
      comments: [
        {
          id: 'mc-1',
          authorName: 'SARA 🇨🇴',
          text: 'أجمل أجواء والله ❤️',
          timestamp: '02:35',
        },
      ],
      category: 'Topping',
      followed: true,
    },
    {
      id: 'mom-2',
      authorId: '4089',
      authorName: 'Noor_Royal',
      authorAvatar: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
      timestamp: '2026-12-15 11:10',
      text: 'Just won a royal gift burst in Palace Room! Who is joining tonight? 👑🔥',
      translatedText: 'ربحت للتو هدية ملكية في الغرفة! من سينضم الليلة؟ 👑🔥',
      imageUrl: '/src/assets/images/super_rich_banner_1796472707659.jpg',
      likes: 28,
      likedByMe: true,
      gifts: 1500,
      comments: [],
      category: 'Hot',
      followed: true,
    },
    {
      id: 'mom-3',
      authorId: '2091',
      authorName: 'رغد',
      authorAvatar: '/src/assets/images/smixe_real_cat_1796573942488.jpg',
      timestamp: '2026-12-15 14:40',
      text: 'مساء الخير للجميع 🌸 يوم سعيد ومليء بالمفاجآت والضحك!',
      translatedText: 'Good evening everyone 🌸 Wishing you a joyful day full of surprises!',
      likes: 7,
      likedByMe: false,
      gifts: 0,
      comments: [],
      category: 'Square',
      followed: false,
    },
  ];
}

function loadMoments(): MomentPost[] {
  try {
    const raw = localStorage.getItem(MOMENTS_STORAGE_KEY);
    if (!raw) return createInitialMoments();
    const parsed = JSON.parse(raw) as MomentPost[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialMoments();
  } catch {
    return createInitialMoments();
  }
}

export interface DiscoverViewProps {
  onEnterRoom?: () => void;
  onOpenRoomSupport?: () => void;
  rooms?: RoomListing[];
  userName?: string;
  userAvatar?: string;
  userId?: string;
  coins?: number;
  managedUsers?: ManagedUserRecord[];
  onSpendMomentGift?: (authorName: string, amountCoins: number) => boolean;
  onShowToast?: (msg: string) => void;
}

export function DiscoverView({
  userName = 'OFFICIEL',
  userAvatar = '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
  userId = '10000',
  managedUsers = [],
  onSpendMomentGift,
  onShowToast,
}: DiscoverViewProps) {
  const [activeTab, setActiveTab] = useState<ExploreTab>('Topping');
  const [moments, setMoments] = useState<MomentPost[]>(() => loadMoments());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [translatedIds, setTranslatedIds] = useState<Record<string, boolean>>({});
  const [openCommentsIds, setOpenCommentsIds] = useState<Record<string, boolean>>({});

  // Moment publish screen state
  const [publishingMoment, setPublishingMoment] = useState(false);
  const [momentText, setMomentText] = useState('');
  const [momentImage, setMomentImage] = useState<string | null>(null);
  const [mentionPickerOpen, setMentionPickerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(MOMENTS_STORAGE_KEY, JSON.stringify(moments));
    } catch {
      // Ignore storage quota errors
    }
  }, [moments]);

  const filteredMoments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return moments.filter((m) => {
      if (q) {
        const hit =
          m.authorName.toLowerCase().includes(q) || m.text.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (activeTab === 'Follow') {
        return Boolean(m.followed);
      }
      if (activeTab === 'Hot') {
        return m.likes >= 10 || m.gifts >= 500 || m.category === 'Hot';
      }
      if (activeTab === 'Square') {
        return true;
      }
      return true; // Topping shows all curated + newest at top
    });
  }, [moments, activeTab, searchQuery]);

  const handleToggleLike = (postId: string) => {
    setMoments((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  const handleToggleFollow = (authorId: string) => {
    setMoments((prev) =>
      prev.map((p) => (p.authorId === authorId ? { ...p, followed: !p.followed } : p))
    );
  };

  const handleSendGift = (post: MomentPost) => {
    const giftCost = 500;
    if (onSpendMomentGift) {
      const ok = onSpendMomentGift(post.authorName, giftCost);
      if (!ok) return;
    }
    setMoments((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, gifts: p.gifts + giftCost } : p))
    );
    onShowToast?.(`🎁 Sent 500 coins gift to ${post.authorName}!`);
  };

  const handleAddComment = (postId: string) => {
    const raw = (commentInputs[postId] ?? '').trim();
    if (!raw) return;
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setMoments((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `mc-${Date.now()}`,
                  authorName: userName,
                  text: raw,
                  timestamp: timeLabel,
                },
              ],
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    setOpenCommentsIds((prev) => ({ ...prev, [postId]: true }));
  };

  const handlePublishMoment = () => {
    const cleanText = momentText.trim();
    if (!cleanText && !momentImage) {
      onShowToast?.('اكتب نصاً أو أضف صورة لنشر Moment');
      return;
    }
    const lower = cleanText.toLowerCase();
    if (BANNED_MOMENT_WORDS.some((w) => lower.includes(w))) {
      onShowToast?.('Content violates community rules and cannot be posted.');
      return;
    }

    const now = new Date();
    const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newPost: MomentPost = {
      id: `mom-${Date.now()}`,
      authorId: userId,
      authorName: userName,
      authorAvatar: userAvatar,
      timestamp: ts,
      text: cleanText,
      imageUrl: momentImage ?? undefined,
      likes: 0,
      likedByMe: false,
      gifts: 0,
      comments: [],
      category: 'Topping',
      followed: true,
    };

    setMoments((prev) => [newPost, ...prev]);
    setMomentText('');
    setMomentImage(null);
    setMentionPickerOpen(false);
    setPublishingMoment(false);
    setActiveTab('Topping');
    onShowToast?.('✨ Published Moment!');
  };

  // ==================== MOMENT PUBLISH PAGE ====================
  if (publishingMoment) {
    return (
      <motion.div
        key="moment-publish-page"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        className="rounded-3xl bg-white text-slate-900 min-h-[78vh] flex flex-col justify-between shadow-xl overflow-hidden pb-20"
      >
        <div>
          {/* Top Header: Back + Moment */}
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPublishingMoment(false)}
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base font-extrabold text-slate-900">Moment</h2>
            <div className="w-9" />
          </div>

          {/* Content Area */}
          <div className="p-4 space-y-4">
            <div className="space-y-1">
              <textarea
                rows={5}
                maxLength={1000}
                value={momentText}
                onChange={(e) => setMomentText(e.target.value)}
                placeholder="Say something..."
                className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none leading-relaxed"
              />
              <div className="text-right text-xs text-slate-400 font-mono">
                {momentText.length}/1000
              </div>
            </div>

            {/* Upload Image Box */}
            <div className="flex items-center gap-3 flex-wrap">
              {momentImage ? (
                <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <img
                    src={momentImage}
                    alt="Selected Moment"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setMomentImage(null)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="w-24 h-24 rounded-xl bg-[#F4F5F7] hover:bg-slate-200/70 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 cursor-pointer transition-colors">
                  <Plus className="w-8 h-8 stroke-[1.75]" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setMomentImage(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                      e.currentTarget.value = '';
                    }}
                  />
                </label>
              )}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Tips: Do not post pornography, politics and other content in violation of national laws, violators will be banned
            </p>
          </div>
        </div>

        {/* Bottom Bar: @ Mention + Publish Button */}
        <div className="px-4 py-3 border-t border-slate-100 bg-white space-y-2">
          {mentionPickerOpen && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2 max-h-36 overflow-y-auto flex flex-wrap gap-1.5">
              {(managedUsers.length > 0
                ? managedUsers.slice(0, 8)
                : [
                    { id: '2091', name: 'رغد' },
                    { id: '4089', name: 'Noor_Royal' },
                    { id: '6203', name: 'SARA' },
                  ]
              ).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setMomentText((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}@${u.name} `);
                    setMentionPickerOpen(false);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-amber-400 cursor-pointer"
                >
                  @{u.name}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMentionPickerOpen((v) => !v)}
              className="w-10 h-10 rounded-full hover:bg-slate-100 text-slate-700 text-xl font-bold flex items-center justify-center cursor-pointer"
              title="Mention user"
            >
              @
            </button>

            <button
              type="button"
              onClick={handlePublishMoment}
              className="px-8 py-2.5 rounded-full bg-gradient-to-r from-[#F5B041] to-[#D97706] text-white text-sm font-extrabold shadow-[0_6px_16px_rgba(217,119,6,0.35)] cursor-pointer active:scale-95 transition-transform"
            >
              Publish
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ==================== EXPLORE FEED VIEW ====================
  return (
    <motion.div
      key="discover-explore-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="relative rounded-3xl bg-[#F7FAF7] text-slate-900 min-h-[78vh] overflow-hidden border border-[#D4AF37]/35 shadow-xl pb-24"
    >
      {/* Top Mint-Cream Explore Header */}
      <div className="bg-gradient-to-b from-[#DFF2E8] via-[#EEF8F2] to-[#F7FAF7] px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold text-[#064E3B] tracking-tight">
            Explore
          </h1>
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search Moments"
            className="w-9 h-9 rounded-full bg-white/85 border border-emerald-200 text-[#047857] flex items-center justify-center shadow-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {searchOpen && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search moments or users..."
            className="w-full rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
          />
        )}

        {/* Explore Sub-Tabs: Topping / Hot / Square / Follow */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {(['Topping', 'Hot', 'Square', 'Follow'] as ExploreTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FDE68A] text-[#451A03] border border-[#F59E0B]/40 shadow-sm'
                    : 'bg-transparent text-slate-600 hover:bg-white/60'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feed Cards */}
      <div className="px-3.5 space-y-3">
        {filteredMoments.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200/70 p-8 text-center text-xs text-slate-500">
            No moments in this feed yet. Tap the orange pencil button to post one!
          </div>
        ) : (
          filteredMoments.map((post) => {
            const showTranslated = Boolean(translatedIds[post.id]);
            const showComments = Boolean(openCommentsIds[post.id]) || post.comments.length > 0;

            return (
              <article
                key={post.id}
                className="rounded-2xl bg-white border border-slate-200/75 p-4 space-y-3 shadow-sm"
              >
                {/* Author Header */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={post.authorAvatar}
                      alt={post.authorName}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-amber-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 truncate">
                        {post.authorName}
                      </p>
                      <p className="text-[11px] text-slate-400">{post.timestamp}</p>
                    </div>
                  </div>

                  {post.authorId !== userId && (
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(post.authorId)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors shrink-0 cursor-pointer ${
                        post.followed
                          ? 'bg-slate-100 border-slate-200 text-slate-600'
                          : 'bg-[#FFF5EA] border-[#EA580C]/40 text-[#EA580C]'
                      }`}
                    >
                      {post.followed ? 'Following' : '+ Follow'}
                    </button>
                  )}
                </div>

                {/* Text & Optional Translation Toggle */}
                {post.text && (
                  <div className="space-y-1">
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {showTranslated && post.translatedText ? post.translatedText : post.text}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setTranslatedIds((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                      className="text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showTranslated ? 'Original >' : 'Translation >'}
                    </button>
                  </div>
                )}

                {/* Post Photo */}
                {post.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-slate-100 max-h-72 bg-slate-100">
                    <img
                      src={post.imageUrl}
                      alt={`${post.authorName} moment`}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-72 object-cover"
                    />
                  </div>
                )}

                {/* Engagement Bar: Heart + Comment + Gift 500 */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      <Heart
                        className={`w-5 h-5 transition-colors ${
                          post.likedByMe
                            ? 'fill-[#EF4444] text-[#EF4444]'
                            : 'text-slate-500'
                        }`}
                      />
                      <span>{post.likes}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenCommentsIds((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                      className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      <MessageCircle className="w-5 h-5 text-slate-500" />
                      <span>{post.comments.length}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSendGift(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FDBA74]/60 text-xs font-extrabold text-[#C2410C] cursor-pointer active:scale-95 transition-transform"
                  >
                    <Gift className="w-4 h-4 text-[#EA580C]" />
                    <span>500</span>
                    {post.gifts > 0 && (
                      <span className="text-[10px] text-amber-700/80">
                        ({post.gifts.toLocaleString()})
                      </span>
                    )}
                  </button>
                </div>

                {/* Inline Comments */}
                {showComments && post.comments.length > 0 && (
                  <div className="rounded-xl bg-slate-50 px-3 py-2 space-y-1.5">
                    {post.comments.map((cm) => (
                      <div key={cm.id} className="text-xs text-slate-700 leading-snug">
                        <strong className="text-slate-900">{cm.authorName}:</strong>{' '}
                        <span>{cm.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* "Say something..." Inline Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddComment(post.id);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={commentInputs[post.id] ?? ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Say something..."
                    className="flex-1 h-9 rounded-full bg-[#F3F4F6] px-3.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                  {(commentInputs[post.id] ?? '').trim().length > 0 && (
                    <button
                      type="submit"
                      className="w-8 h-8 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>
              </article>
            );
          })
        )}
      </div>

      {/* Bottom-Right Floating Orange Pencil Button */}
      <button
        type="button"
        onClick={() => setPublishingMoment(true)}
        aria-label="Publish Moment"
        title="Publish Moment"
        className="fixed bottom-24 right-5 z-30 w-14 h-14 rounded-full bg-gradient-to-br from-[#FF9F43] to-[#EE5A24] text-white shadow-[0_8px_24px_rgba(238,90,36,0.48)] border-2 border-white/80 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
      >
        <Pencil className="w-6 h-6" />
      </button>
    </motion.div>
  );
}
