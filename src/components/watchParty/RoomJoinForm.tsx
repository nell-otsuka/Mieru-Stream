import { FormEvent, useState } from 'react';
import { ArrowLeft, Loader2, LogIn, X } from 'lucide-react';
import { ExternalRoomRequest } from '../../types';
import {
  loadRecentSyncplayRooms,
  RecentSyncplayRoom,
  rememberSyncplayRoom,
  removeRecentSyncplayRoom,
} from '../../utils/recentSyncplayRooms';

interface RoomJoinFormProps {
  defaultServer: string;
  defaultRoomName: string;
  connecting?: boolean;
  error?: string | null;
  onBack?: () => void;
  onSubmit: (room: ExternalRoomRequest) => void;
  className?: string;
}

export function RoomJoinForm({
  defaultServer,
  defaultRoomName,
  connecting = false,
  error = null,
  onBack,
  onSubmit,
  className = '',
}: RoomJoinFormProps) {
  const [recentRooms, setRecentRooms] = useState<RecentSyncplayRoom[]>(() =>
    loadRecentSyncplayRooms()
  );
  const [server, setServer] = useState(() => recentRooms[0]?.server || defaultServer);
  const [room, setRoom] = useState(() => recentRooms[0]?.name || defaultRoomName);
  const [password, setPassword] = useState('');

  const submitRoom = (target: ExternalRoomRequest) => {
    const trimmedServer = target.server.trim() || defaultServer;
    const trimmedRoom = target.name.trim();
    if (!trimmedRoom || !trimmedServer || connecting) return;
    setRecentRooms(rememberSyncplayRoom({ name: trimmedRoom, server: trimmedServer }));
    onSubmit({
      name: trimmedRoom,
      server: trimmedServer,
      password: target.password || undefined,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitRoom({ name: room, server, password: password || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-2.5 ${className}`}>
      {onBack && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            disabled={connecting}
            aria-label="Back"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-semibold text-white">Join or start room</span>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
          {error}
        </p>
      )}

      {recentRooms.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-zinc-500">Recent rooms</span>
          <div className="flex flex-wrap gap-1.5">
            {recentRooms.map((r) => (
              <div
                key={`${r.server}/${r.name}`}
                className="inline-flex max-w-full items-center rounded-lg border border-white/10 bg-white/[0.04] text-[11px] text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
              >
                <button
                  type="button"
                  disabled={connecting}
                  title={`${r.name} (${r.server})`}
                  onClick={() => submitRoom(r)}
                  className="max-w-[180px] truncate px-2 py-1 text-left font-medium hover:text-white"
                >
                  {r.name}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${r.name}`}
                  onClick={() => setRecentRooms(removeRecentSyncplayRoom(r))}
                  className="pr-1.5 text-zinc-500 hover:text-zinc-200"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-zinc-400">Room name</span>
        <input
          type="text"
          autoComplete="off"
          placeholder="Room name"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          className="h-8.5 rounded-xl border border-white/10 bg-black/45 px-3 text-xs text-white placeholder-zinc-600 outline-none focus:border-white/30"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-zinc-400">Server</span>
        <input
          type="text"
          autoComplete="off"
          placeholder="syncplay.pl:8999"
          value={server}
          onChange={(e) => setServer(e.target.value)}
          className="h-8.5 rounded-xl border border-white/10 bg-black/45 px-3 font-mono text-xs text-white placeholder-zinc-600 outline-none focus:border-white/30"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-zinc-400">Password</span>
        <input
          type="password"
          autoComplete="off"
          placeholder="Optional"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-8.5 rounded-xl border border-white/10 bg-black/45 px-3 text-xs text-white placeholder-zinc-600 outline-none focus:border-white/30"
        />
      </label>

      <button
        type="submit"
        disabled={connecting || !room.trim() || !(server.trim() || defaultServer)}
        className="bg-accent text-accent-fg mt-0.5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-opacity disabled:opacity-50"
      >
        {connecting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LogIn className="h-3.5 w-3.5" />
        )}
        {connecting ? 'Joining...' : 'Join room'}
      </button>
    </form>
  );
}
