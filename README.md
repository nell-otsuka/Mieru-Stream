<div align="center">
  <img src="public/favicon.svg" alt="Yotsuba Clover" width="64" height="64" />
  <h1>Yotsuba Clover</h1>
  <p>Self-hosted streaming client and media stack interface for Jellyfin, with Syncplay watch parties, AniList tracking, and *arr management.</p>

  <p>
    <a href="https://github.com/nell-otsuka/Yotsuba-Clover/actions/workflows/ci.yml"><img src="https://github.com/nell-otsuka/Yotsuba-Clover/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/nell-otsuka/Yotsuba-Clover/releases/latest"><img src="https://img.shields.io/github/v/release/nell-otsuka/Yotsuba-Clover?sort=semver" alt="Latest Release" /></a>
    <a href="https://github.com/nell-otsuka/Yotsuba-Clover/pkgs/container/yotsuba-clover"><img src="https://img.shields.io/badge/docker-ghcr.io-2496ED?logo=docker&logoColor=white" alt="Docker GHCR" /></a>
    <a href="docs/DEPLOYMENT.md#nixos"><img src="https://img.shields.io/badge/NixOS-flake-5277C3?logo=nixos&logoColor=white" alt="NixOS Flake" /></a>
    <img src="https://img.shields.io/badge/node-22-339933?logo=node.js&logoColor=white" alt="Node.js 22" />
    <img src="https://img.shields.io/badge/desktop-Tauri%20v2-FFC131?logo=tauri&logoColor=black" alt="Tauri v2" />
  </p>
</div>

## Features

- **Playback** - Direct Play and HLS streaming via Jellyfin, Trickplay seekbar previews, chapter and MediaSegments intro/outro skip, full-viewport subtitles, Document Picture-in-Picture, and in-player screenshots.
- **Syncplay Watch Parties** - App-wide WebSocket-to-TCP/TLS Syncplay bridge compatible with standard Syncplay desktop clients. Supports internal and external rooms, ready checks, buffer auto-pause, per-mode video chat overlays, notification sounds, per-user chat colors, and a synced pop-out chat window.
- **Library & Artwork** - Anime, Movie, and TV views with URL-persisted filters/sorting, persistent custom Cover and Background artwork (including uninstalled library items), and preserved Date Added across release replacements.
- **Subtitles** - Interactive Subtitle Picker and Manager backed by Bazarr with live provider status, OpenSubtitles.com account configuration, and per-episode or batch season/series track visibility toggles.
- **Discover & Downloads** - Seerr discovery and requests, Prowlarr interactive release picking and replacement, and unified qBittorrent, Sonarr, and Radarr queue/schedule management.
- **AniList** - Per-user OAuth2 linking, title matching, and automatic or manual episode progress sync from the player.
- **System & Roles** - Jellyfin-backed accounts with Admin, Moderator, and Watcher roles, container health checks, host media storage breakdown, and Gluetun VPN status and node switching.
- **Desktop App** - Optional Tauri v2 client for Windows and Linux with a server picker, IPC-controlled MPV playback (with watch party sync), and local screenshot saving.

## Integrations

Only **Jellyfin** is required. Other services are optional and enable their respective features when configured.

| Service | Required | Purpose |
| --- | --- | --- |
| **Jellyfin** | Yes | Libraries, authentication, streaming, transcoding, Trickplay, chapters |
| **Seerr** | No | Discovery, TMDB metadata, and media requests |
| **Sonarr / Radarr** | No | Series, anime, and movie automation and release schedule |
| **Prowlarr** | No | Indexer search and interactive release picker |
| **Bazarr** | No | Subtitle search, downloads, and OpenSubtitles.com configuration |
| **qBittorrent** | No | Download queue and torrent management |
| **Gluetun** | No | VPN status and node switching |
| **Syncplay** | No | Watch parties across browsers, MPV, and external Syncplay clients |
| **AniList** | No | Per-user anime progress tracking |

## Quick Start

Deployment guides for Docker Compose, NixOS, systemd, and Windows Task Scheduler are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

### Docker Compose

```bash
cp .env.example .env
cp docker-compose.example.yml docker-compose.yml
# Edit .env and docker-compose.yml for your stack
docker compose up -d
```

Multi-arch images (`linux/amd64`, `linux/arm64`) are published to `ghcr.io/nell-otsuka/yotsuba-clover:latest`.

### NixOS

Add the flake to your system configuration and enable the module:

```nix
services.yotsuba-clover = {
  enable = true;
  openFirewall = true;
};
```

Services running on the same NixOS host (Jellyfin, Seerr, Sonarr, Radarr, Prowlarr, Bazarr, qBittorrent) are detected automatically. See [docs/DEPLOYMENT.md#nixos](docs/DEPLOYMENT.md#nixos) for the full flake setup and remote service options.

### From Source

Requires **Node.js 22+**.

```bash
git clone https://github.com/nell-otsuka/Yotsuba-Clover.git
cd Yotsuba-Clover
cp .env.example .env   # Set JELLYFIN_URL
npm ci
npm run build
npm start
```

Verify the server:

```bash
curl http://127.0.0.1:5175/api/health
```

### Desktop App

Installers are published on [Releases](https://github.com/nell-otsuka/Yotsuba-Clover/releases):

- **Windows:** `Yotsuba.Clover_<version>_x64-setup.exe`
- **Linux:** `Yotsuba.Clover_<version>_amd64.AppImage` or `.deb`
- **Nix:** `nix run github:nell-otsuka/Yotsuba-Clover`

## Configuration

All environment variables are listed in [`.env.example`](.env.example).

| Variable | Default | Description |
| --- | --- | --- |
| `JELLYFIN_URL` | `http://127.0.0.1:8096` | Jellyfin server URL (required) |
| `PORT` / `HOST` | `5175` (`.env.example`) / `0.0.0.0` | Listen port (`5176` if unset) and bind address |
| `SEERR_URL`, `SONARR_URL`, `RADARR_URL`, `PROWLARR_URL`, `BAZARR_URL`, `QBIT_URL` | `http://127.0.0.1:<port>` | Optional media stack endpoints and matching `*_API_KEY` values |
| `GLUETUN_URL` / `GLUETUN_API_KEY` | - | Optional Gluetun control server for VPN status without Docker access |
| `SYNCPLAY_SERVER` | `syncplay.pl:8999` | Default Syncplay server for new user profiles |
| `ANILIST_CLIENT_ID` | - | AniList OAuth2 client ID (redirect: `https://anilist.co/api/v2/oauth/pin`) |
| `OPENSUBTITLES_API_KEY` | - | Optional OpenSubtitles.com app key to verify accounts in Settings |
| `HOMESERVER_ROOT` / `DOCKER_COMPOSE_PROJECT` | cwd / `homeserver` | Optional service key auto-discovery and VPN node switching |
| `STORAGE_PATH` | `HOMESERVER_ROOT` | Path or mount point used for host storage reporting |
| `YOTSUBA_DATA_DIR` | `server/data` | Persistent data directory (profiles, artwork, subtitle visibility, state) |

## Development

```bash
npm run dev          # Vite frontend dev server (port 5175)
npm run dev:server   # Express backend with watch mode (port 5176 when PORT is unset)
npm run tauri:dev    # Desktop app in dev mode
```

Verification commands:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Project Layout

```text
src/          React 19 + TypeScript + Tailwind CSS v4 frontend
server/       Express 5 + TypeScript API, Syncplay bridge, and service clients
src-tauri/    Tauri v2 desktop client (server picker, MPV IPC screen, screenshots)
nix/          NixOS server module, desktop package, and VM tests
docs/         Deployment and reference documentation
```
