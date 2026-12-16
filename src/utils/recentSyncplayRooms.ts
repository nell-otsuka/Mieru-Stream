export interface RecentSyncplayRoom {
  name: string;
  server: string;
}

const RECENT_ROOMS_KEY = 'yotsuba_syncplay_recent_rooms';
const LEGACY_LAST_ROOM_KEY = 'yotsuba_syncplay_last_external';
const MAX_RECENT_ROOMS = 4;

function roomKey(room: RecentSyncplayRoom): string {
  return `${room.server.trim().toLowerCase()}/${room.name.trim().toLowerCase()}`;
}

export function loadRecentSyncplayRooms(
  storage: Pick<Storage, 'getItem'> = window.localStorage
): RecentSyncplayRoom[] {
  try {
    const raw = storage.getItem(RECENT_ROOMS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (r): r is RecentSyncplayRoom =>
              Boolean(r) &&
              typeof (r as RecentSyncplayRoom).name === 'string' &&
              typeof (r as RecentSyncplayRoom).server === 'string' &&
              (r as RecentSyncplayRoom).name.trim().length > 0 &&
              (r as RecentSyncplayRoom).server.trim().length > 0
          )
          .slice(0, MAX_RECENT_ROOMS);
      }
    }
    const legacy = storage.getItem(LEGACY_LAST_ROOM_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { server?: unknown; room?: unknown };
      if (
        typeof parsed.server === 'string' &&
        typeof parsed.room === 'string' &&
        parsed.server.trim() &&
        parsed.room.trim()
      ) {
        return [{ server: parsed.server.trim(), name: parsed.room.trim() }];
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function rememberSyncplayRoom(
  room: RecentSyncplayRoom,
  storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage
): RecentSyncplayRoom[] {
  const cleaned = { name: room.name.trim(), server: room.server.trim() };
  if (!cleaned.name || !cleaned.server) return loadRecentSyncplayRooms(storage);
  const existing = loadRecentSyncplayRooms(storage).filter((r) => roomKey(r) !== roomKey(cleaned));
  const next = [cleaned, ...existing].slice(0, MAX_RECENT_ROOMS);
  try {
    storage.setItem(RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors in private mode
  }
  return next;
}

export function removeRecentSyncplayRoom(
  room: RecentSyncplayRoom,
  storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage
): RecentSyncplayRoom[] {
  const next = loadRecentSyncplayRooms(storage).filter((r) => roomKey(r) !== roomKey(room));
  try {
    storage.setItem(RECENT_ROOMS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors in private mode
  }
  return next;
}
