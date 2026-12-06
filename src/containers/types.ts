/**
 * Domain types for the Containers extension.
 *
 * Modelled after `container ls` / `container images ls` (Apple's `container`
 * CLI). Populated from the Rust Tauri commands in `window.grove.containers`
 * and `window.grove.servers`; the mock fixtures in `mockData.ts` back the
 * browser dev preview (`containers-dev.html`).
 */

export type ContainerStatus = 'running' | 'stopped' | 'paused' | 'created' | 'exited' | 'unknown';

export interface PortMapping {
  /** Port inside the container. */
  container: number;
  /** Port exposed on the host (may differ for mapping). */
  host: number;
  protocol: 'tcp' | 'udp';
  hostAddress?: string;
}

export interface ContainerMount {
  type: 'bind' | 'volume' | 'tmpfs';
  source: string;
  destination: string;
  readOnly?: boolean;
}

export interface NetworkSummary {
  name: string;
  ipAddress?: string;
  gateway?: string;
}

export interface ContainerResources {
  cpuPercent: number;
  memoryUsageBytes: number;
  memoryLimitBytes: number;
  networkRxBytes: number;
  networkTxBytes: number;
  blockReadBytes: number;
  blockWriteBytes: number;
}

export interface Container {
  id: string;
  /** Stable display name; usually the `--name` flag value. */
  name: string;
  /** Image reference, e.g. `ghcr.io/me/api:v1.2.0`. */
  image: string;
  imageId: string;
  status: ContainerStatus;
  /** Human-friendly state string from the CLI (e.g. "Up 3 hours", "Exited (0) 2 days ago"). */
  state: string;
  /** ISO timestamp the container was created. */
  createdAt: string;
  /** ISO timestamp the container last started. Undefined if never started. */
  startedAt?: string;
  /** Linux kernel inside the VM. */
  os: string;
  arch: 'arm64' | 'x86_64';
  /** Command / entrypoint, joined for display. */
  command?: string;
  /** Working directory inside the container. */
  workingDir?: string;
  hostname?: string;
  /** Port mappings from `-p` flags. */
  ports: PortMapping[];
  /** Bind/volume mounts. */
  mounts: ContainerMount[];
  /** Environment variables — kept as raw string (KEY=VALUE). */
  env: string[];
  networks: NetworkSummary[];
  /** Optional assigned IP. */
  ipAddress?: string;
  resources?: ContainerResources;
  /** Optional labels (key/value, free-form). */
  labels: Record<string, string>;
}

export type ImageOs = 'linux' | 'unknown';

export interface ContainerImage {
  id: string;
  /** Registry reference, e.g. `docker.io/library/nginx:latest`. */
  reference: string;
  /** Short id, 12 chars (matches `docker images` output). */
  shortId: string;
  tag: string;
  /** Uncompressed virtual size in bytes. */
  size: number;
  /** Created timestamp (image build/push time). */
  createdAt: string;
  os: ImageOs;
  arch: 'arm64' | 'x86_64' | 'unknown';
  /** Number of containers currently using this image. */
  inUseBy: number;
  /** Whether this is a locally built image (vs. pulled). */
  built: boolean;
}

export type ContainerSystemState =
  | { kind: 'unknown' }
  | { kind: 'not-installed' }
  | { kind: 'stopped' }
  | { kind: 'starting' }
  | { kind: 'running' }
  | { kind: 'error'; message: string };

export type ContainerSort = 'name' | 'status' | 'created' | 'image';

export type LogLineStream = 'stdout' | 'stderr' | 'system';

export interface LogLine {
  ts: number;
  stream: LogLineStream;
  text: string;
}

export interface ServerLogsResult {
  lines: LogLine[];
  sourceType: 'file' | 'system' | 'container' | 'none';
  filePath?: string;
}

export interface ExecResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

// ──────────────────────────────────────────────────────────────────────────────
// Container Database Inspection & Querying
// ──────────────────────────────────────────────────────────────────────────────

export type DbEngine = 'postgresql' | 'mysql' | 'redis' | 'mongodb' | 'unknown';

export interface DbInfo {
  engine: DbEngine;
  isDatabase: boolean;
  /** Whether the database client inside the container accepted a probe query. */
  reachable?: boolean;
  version?: string;
  defaultDatabase?: string;
  user?: string;
  port?: number;
  hostPort?: number;
  connectionUri?: string;
}

export interface DbTableSummary {
  schema: string;
  name: string;
  tableType: string;
  approxRows: number;
}

export interface DbColumnInfo {
  name: string;
  dataType: string;
  isNullable: boolean;
  defaultValue?: string | null;
  isPrimaryKey: boolean;
  ordinalPosition: number;
}

export interface DbQueryResult {
  success: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  total?: number;
  executionTimeMs: number;
  error?: string;
  message?: string;
}

// ──────────────────────────────────────────────────────────────────────────────
// Servers — a unifying view over anything listening on a TCP port.
// Source is either an Apple container or a bare host process. v1 is read-only
// for containers (jump back to the container) and full-control for processes
// (open URL, SIGTERM, SIGKILL, reveal in Finder, show in Activity Monitor).
// ──────────────────────────────────────────────────────────────────────────────

export type ServerLanguage =
  | 'python'
  | 'node'
  | 'go'
  | 'rust'
  | 'ruby'
  | 'java'
  | 'php'
  | 'elixir'
  | 'deno'
  | 'bun'
  | 'system'
  | 'other';

export type ServerSource =
  | {
      kind: 'container';
      containerId: string;
      containerName: string;
      containerImage: string;
    }
  | {
      kind: 'process';
      pid: number;
      user: string;
      command: string;
      binaryPath?: string;
      workingDir?: string;
    };

export interface Server {
  /** `container:<id>:<port>` or `process:<pid>:<port>` — globally unique. */
  id: string;
  /** Display name: container name, process basename, or command head. */
  name: string;
  port: number;
  protocol: 'tcp' | 'udp';
  /** Bind address — `0.0.0.0`, `127.0.0.1`, `::1`, `*`, etc. */
  address: string;
  status: 'running' | 'stopped';
  source: ServerSource;
  /** Optional: process started-at (ISO). Containers inherit from the container. */
  startedAt?: string;
  /** Detected language for chip + filtering. */
  language: ServerLanguage;
  /** Optional: detected framework (flask, django, uvicorn, express, vite…). */
  framework?: string;
  /** Optional resource snapshot. */
  cpuPercent?: number;
  memoryBytes?: number;
  /** Optional macOS bundle id if the binary lives inside an .app. */
  bundleId?: string;
}

export interface ServerRow {
  id: string;
  name: string;
  port: number;
  protocol: 'tcp' | 'udp';
  address: string;
  source: ServerSource;
  language: ServerLanguage;
  framework?: string;
  startedAt?: string;
  uptime: string;
  status: 'running' | 'stopped';
  /** Pre-computed `http://host:port` if address is local-ish. */
  url: string | null;
}

export function toServerRow(s: Server, now = Date.now()): ServerRow {
  return {
    id: s.id,
    name: s.name,
    port: s.port,
    protocol: s.protocol,
    address: s.address,
    source: s.source,
    language: s.language,
    framework: s.framework,
    startedAt: s.startedAt,
    uptime: s.startedAt ? formatUptime(s.startedAt, now) : '—',
    status: s.status,
    url: buildUrl(s.address, s.port, s.protocol),
  };
}

export function buildUrl(address: string, port: number, protocol: 'tcp' | 'udp'): string | null {
  if (protocol === 'udp') return null;
  if (address.startsWith('/')) return null;
  if (address === '0.0.0.0' || address === '::' || address === '*') {
    return `http://localhost:${port}`;
  }
  if (address.includes(':')) return `http://[${address}]:${port}`;
  return `http://${address}:${port}`;
}

export function serverUrl(s: Pick<Server, 'address' | 'port' | 'protocol'>): string | null {
  return buildUrl(s.address, s.port, s.protocol);
}

export const LANGUAGE_LABEL: Record<ServerLanguage, string> = {
  python: 'Python',
  node: 'Node',
  go: 'Go',
  rust: 'Rust',
  ruby: 'Ruby',
  java: 'Java',
  php: 'PHP',
  elixir: 'Elixir',
  deno: 'Deno',
  bun: 'Bun',
  system: 'System',
  other: 'Process',
};

/**
 * UI-only view of a `Container` projected for the sidebar list row.
 * Built from `toContainerRow(container)` to keep the row cheap to render.
 */
export interface ContainerRow {
  id: string;
  name: string;
  image: string;
  status: ContainerStatus;
  state: string;
  startedAt?: string;
  /** Memo'd pretty uptime string ("3h 12m") or "—" for stopped. */
  uptime: string;
  /** First host:port mapping, or null when none. */
  primaryPort: PortMapping | null;
  /** Count of host port mappings. */
  portCount: number;
}

export function toContainerRow(c: Container, now = Date.now()): ContainerRow {
  return {
    id: c.id,
    name: c.name,
    image: c.image,
    status: c.status,
    state: c.state,
    startedAt: c.startedAt,
    uptime: c.startedAt && c.status === 'running' ? formatUptime(c.startedAt, now) : '—',
    primaryPort: c.ports[0] ?? null,
    portCount: c.ports.length,
  };
}

export function formatUptime(startedAt: string, now = Date.now()): string {
  const start = Date.parse(startedAt);
  if (Number.isNaN(start)) return '—';
  const delta = Math.max(0, Math.floor((now - start) / 1000));
  if (delta < 60) return `${delta}s`;
  const m = Math.floor(delta / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  const d = Math.floor(h / 24);
  return `${d}d ${h % 24}h`;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function shortId(id: string, length = 12): string {
  return id.length <= length ? id : id.slice(0, length);
}
