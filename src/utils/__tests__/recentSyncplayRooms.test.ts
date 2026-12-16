import { describe, expect, it } from 'vitest';
import {
  loadRecentSyncplayRooms,
  rememberSyncplayRoom,
  removeRecentSyncplayRoom,
} from '../recentSyncplayRooms';

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('recentSyncplayRooms', () => {
  it('migrates legacy last-external room entry', () => {
    const storage = memoryStorage({
      yotsuba_syncplay_last_external: JSON.stringify({
        server: 'perikon.tail0e3fc3.ts.net:8999',
        room: 'Movie Night',
      }),
    });
    expect(loadRecentSyncplayRooms(storage)).toEqual([
      { server: 'perikon.tail0e3fc3.ts.net:8999', name: 'Movie Night' },
    ]);
  });

  it('deduplicates case-insensitively, keeps newest first, and caps at 4', () => {
    const storage = memoryStorage();
    rememberSyncplayRoom({ server: 's1:8999', name: 'Room A' }, storage);
    rememberSyncplayRoom({ server: 's2:8999', name: 'Room B' }, storage);
    rememberSyncplayRoom({ server: 's3:8999', name: 'Room C' }, storage);
    rememberSyncplayRoom({ server: 's4:8999', name: 'Room D' }, storage);
    rememberSyncplayRoom({ server: 's5:8999', name: 'Room E' }, storage);
    const list = rememberSyncplayRoom({ server: 'S2:8999', name: 'room b' }, storage);
    expect(list).toEqual([
      { server: 'S2:8999', name: 'room b' },
      { server: 's5:8999', name: 'Room E' },
      { server: 's4:8999', name: 'Room D' },
      { server: 's3:8999', name: 'Room C' },
    ]);
  });

  it('removes a saved room cleanly', () => {
    const storage = memoryStorage();
    rememberSyncplayRoom({ server: 's1:8999', name: 'Room A' }, storage);
    rememberSyncplayRoom({ server: 's2:8999', name: 'Room B' }, storage);
    expect(removeRecentSyncplayRoom({ server: 's1:8999', name: 'Room A' }, storage)).toEqual([
      { server: 's2:8999', name: 'Room B' },
    ]);
  });
});
