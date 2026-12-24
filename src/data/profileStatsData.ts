export interface UnifiedProfileStats {
  following: number;
  fans: number;
  visitors: number;
}

interface StoredStatsEntry {
  following: number;
  fans: number;
  visitors: number;
  visitorIds: string[];
  followingIds: string[];
}

type UnifiedStatsStore = Record<string, StoredStatsEntry>;

const STATS_STORAGE_KEY = 'smixe_unified_profile_stats_v1';
export const STATS_UPDATED_EVENT = 'smixe-profile-stats-updated';

function getDefaultStats(isOfficialOwner: boolean): StoredStatsEntry {
  if (isOfficialOwner) {
    return {
      following: 1030,
      fans: 1431,
      visitors: 200,
      visitorIds: [],
      followingIds: [],
    };
  }
  return {
    following: 0,
    fans: 0,
    visitors: 0,
    visitorIds: [],
    followingIds: [],
  };
}

function loadStore(): UnifiedStatsStore {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UnifiedStatsStore;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function saveStore(store: UnifiedStatsStore): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(STATS_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

function ensureEntry(
  store: UnifiedStatsStore,
  userId: string,
  isOfficialOwner: boolean
): StoredStatsEntry {
  const existing = store[userId];
  if (existing && typeof existing === 'object') {
    return {
      following: Number.isFinite(existing.following) ? existing.following : 0,
      fans: Number.isFinite(existing.fans) ? existing.fans : 0,
      visitors: Number.isFinite(existing.visitors) ? existing.visitors : 0,
      visitorIds: Array.isArray(existing.visitorIds) ? existing.visitorIds : [],
      followingIds: Array.isArray(existing.followingIds) ? existing.followingIds : [],
    };
  }
  const created = getDefaultStats(isOfficialOwner);
  store[userId] = created;
  return created;
}

export function getProfileStats(
  userId: string,
  isOfficialOwner: boolean = false
): UnifiedProfileStats {
  const store = loadStore();
  const entry = ensureEntry(store, userId, isOfficialOwner || userId === '10000');
  return {
    following: entry.following,
    fans: entry.fans,
    visitors: entry.visitors,
  };
}

export function recordProfileVisitor(
  profileOwnerId: string,
  visitorId: string,
  isTargetOfficialOwner: boolean = false
): UnifiedProfileStats {
  if (!profileOwnerId || !visitorId || profileOwnerId === visitorId) {
    return getProfileStats(profileOwnerId, isTargetOfficialOwner);
  }
  const store = loadStore();
  const entry = ensureEntry(store, profileOwnerId, isTargetOfficialOwner || profileOwnerId === '10000');
  if (!entry.visitorIds.includes(visitorId)) {
    entry.visitorIds = [...entry.visitorIds, visitorId];
    entry.visitors += 1;
    store[profileOwnerId] = entry;
    saveStore(store);
  }
  return {
    following: entry.following,
    fans: entry.fans,
    visitors: entry.visitors,
  };
}

export function toggleUnifiedFollow(
  targetId: string,
  viewerId: string,
  isTargetOfficialOwner: boolean = false,
  isViewerOfficialOwner: boolean = false
): { isFollowing: boolean; targetStats: UnifiedProfileStats } {
  const store = loadStore();
  const targetEntry = ensureEntry(store, targetId, isTargetOfficialOwner || targetId === '10000');
  const viewerEntry = ensureEntry(store, viewerId, isViewerOfficialOwner || viewerId === '10000');

  const already = viewerEntry.followingIds.includes(targetId);
  if (already) {
    viewerEntry.followingIds = viewerEntry.followingIds.filter((id) => id !== targetId);
    viewerEntry.following = Math.max(0, viewerEntry.following - 1);
    targetEntry.fans = Math.max(0, targetEntry.fans - 1);
  } else {
    viewerEntry.followingIds = [...viewerEntry.followingIds, targetId];
    viewerEntry.following += 1;
    targetEntry.fans += 1;
  }

  store[targetId] = targetEntry;
  store[viewerId] = viewerEntry;
  saveStore(store);

  return {
    isFollowing: !already,
    targetStats: {
      following: targetEntry.following,
      fans: targetEntry.fans,
      visitors: targetEntry.visitors,
    },
  };
}

export function isFollowingUnified(targetId: string, viewerId: string): boolean {
  const store = loadStore();
  const viewer = store[viewerId];
  if (!viewer || !Array.isArray(viewer.followingIds)) return false;
  return viewer.followingIds.includes(targetId);
}
