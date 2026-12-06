/**
 * Realistic mock data for the Containers extension — used until the Rust
 * Tauri command for `container ls` / `container images ls` lands.
 *
 * The fixtures are deliberately diverse: a long-running dev API, an exited
 * one-shot job, a paused container, a couple of dangling images. They make
 * the UI feel real in design review without needing `container` installed.
 */

import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  LogLine,
  Server,
} from './types';

const iso = (daysAgo: number, hoursAgo = 0) =>
  new Date(Date.now() - (daysAgo * 24 + hoursAgo) * 3_600_000).toISOString();

export const MOCK_SYSTEM: ContainerSystemState = { kind: 'running' };

export const MOCK_CONTAINERS: Container[] = [
  {
    id: 'a1f4c2b9d8e7f0c1a2b3c4d5e6f70819',
    name: 'grove-api',
    image: 'grove/api:1.4.2',
    imageId: 'sha256:9f1c4ab27d8e1f3a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a',
    status: 'running',
    state: 'Up 3 hours',
    createdAt: iso(6, 4),
    startedAt: iso(0, 3),
    os: 'linux',
    arch: 'arm64',
    command: 'node server.js',
    workingDir: '/app',
    hostname: 'grove-api',
    ports: [
      { container: 3000, host: 3000, protocol: 'tcp' },
      { container: 9090, host: 9090, protocol: 'tcp' },
    ],
    mounts: [
      { type: 'bind', source: '/Users/stanley/code/grove/api', destination: '/app', readOnly: false },
      { type: 'volume', source: 'grove_api_data', destination: '/var/lib/data' },
    ],
    env: ['NODE_ENV=production', 'PORT=3000', 'LOG_LEVEL=info', 'DATABASE_URL=postgres://grove@db:5432/main'],
    networks: [{ name: 'bridge', ipAddress: '192.168.64.2', gateway: '192.168.64.1' }],
    ipAddress: '192.168.64.2',
    resources: {
      cpuPercent: 3.4,
      memoryUsageBytes: 142_606_336,
      memoryLimitBytes: 1_073_741_824,
      networkRxBytes: 1_482_193,
      networkTxBytes: 989_244,
      blockReadBytes: 12_582_912,
      blockWriteBytes: 4_194_304,
    },
    labels: { 'com.apple.container.project': 'grove', 'env': 'prod' },
  },
  {
    id: 'b2c5d3e0a1f9b2c4d5e6f70819a1b2c3',
    name: 'postgres-dev',
    image: 'docker.io/library/postgres:16-alpine',
    imageId: 'sha256:0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    status: 'running',
    state: 'Up 12 hours',
    createdAt: iso(20, 0),
    startedAt: iso(0, 12),
    os: 'linux',
    arch: 'arm64',
    command: 'postgres',
    workingDir: '/',
    hostname: 'postgres-dev',
    ports: [{ container: 5432, host: 5432, protocol: 'tcp' }],
    mounts: [
      { type: 'volume', source: 'pgdata', destination: '/var/lib/postgresql/data' },
    ],
    env: ['POSTGRES_USER=grove', 'POSTGRES_DB=main', 'POSTGRES_PASSWORD=***'],
    networks: [{ name: 'bridge', ipAddress: '192.168.64.3', gateway: '192.168.64.1' }],
    ipAddress: '192.168.64.3',
    resources: {
      cpuPercent: 1.1,
      memoryUsageBytes: 89_128_960,
      memoryLimitBytes: 536_870_912,
      networkRxBytes: 522_311,
      networkTxBytes: 1_904_887,
      blockReadBytes: 6_291_456,
      blockWriteBytes: 2_359_296,
    },
    labels: { 'env': 'dev' },
  },
  {
    id: 'c3d6e4f1b2a0c3d4e5f60718293a4b5c',
    name: 'redis-cache',
    image: 'docker.io/library/redis:7-bookworm',
    imageId: 'sha256:1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
    status: 'stopped',
    state: 'Exited (0) 2 hours ago',
    createdAt: iso(2, 0),
    startedAt: iso(0, 2),
    os: 'linux',
    arch: 'arm64',
    command: 'redis-server --appendonly yes',
    ports: [{ container: 6379, host: 6379, protocol: 'tcp' }],
    mounts: [],
    env: [],
    networks: [],
    labels: {},
  },
  {
    id: 'd4e7f5a2c3b1d4e5f60718293a4b5c6d',
    name: 'ml-bench',
    image: 'grove/mlx-bench:dev',
    imageId: 'sha256:2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d',
    status: 'paused',
    state: 'Paused (5 minutes ago)',
    createdAt: iso(0, 2),
    startedAt: iso(0, 2),
    os: 'linux',
    arch: 'arm64',
    command: 'python -m bench.run --model mlx-7b',
    workingDir: '/workspace',
    ports: [],
    mounts: [
      { type: 'bind', source: '/Users/stanley/code/bench', destination: '/workspace', readOnly: false },
    ],
    env: ['MLX_METAL_DEBUG=0', 'OMP_NUM_THREADS=8'],
    networks: [{ name: 'bridge', ipAddress: '192.168.64.5', gateway: '192.168.64.1' }],
    ipAddress: '192.168.64.5',
    resources: {
      cpuPercent: 0.0,
      memoryUsageBytes: 4_120_971_264,
      memoryLimitBytes: 8_589_934_592,
      networkRxBytes: 0,
      networkTxBytes: 0,
      blockReadBytes: 0,
      blockWriteBytes: 0,
    },
    labels: { 'bench.target': 'mlx-7b' },
  },
  {
    id: 'e5f8a6b3c4d2e5f60718293a4b5c6d7e',
    name: 'migrate-2026-06',
    image: 'grove/api:1.4.1',
    imageId: 'sha256:9f1c4ab27d8e1f3a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a',
    status: 'exited',
    state: 'Exited (0) 4 days ago',
    createdAt: iso(5, 0),
    startedAt: iso(4, 0),
    os: 'linux',
    arch: 'arm64',
    command: 'node scripts/migrate.js',
    ports: [],
    mounts: [{ type: 'bind', source: '/Users/stanley/code/grove/api', destination: '/app' }],
    env: ['NODE_ENV=production'],
    networks: [],
    labels: { 'job.kind': 'migration' },
  },
];

export const MOCK_IMAGES: ContainerImage[] = [
  {
    id: 'sha256:9f1c4ab27d8e1f3a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a',
    reference: 'grove/api:1.4.2',
    shortId: '9f1c4ab27d8e',
    tag: '1.4.2',
    size: 287_356_672,
    createdAt: iso(2, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 1,
    built: true,
  },
  {
    id: 'sha256:0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    reference: 'docker.io/library/postgres:16-alpine',
    shortId: '0a1b2c3d4e5f',
    tag: '16-alpine',
    size: 251_658_240,
    createdAt: iso(45, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 1,
    built: false,
  },
  {
    id: 'sha256:1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c',
    reference: 'docker.io/library/redis:7-bookworm',
    shortId: '1b2c3d4e5f6a',
    tag: '7-bookworm',
    size: 138_412_032,
    createdAt: iso(120, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 0,
    built: false,
  },
  {
    id: 'sha256:2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d',
    reference: 'grove/mlx-bench:dev',
    shortId: '2c3d4e5f6a7b',
    tag: 'dev',
    size: 2_147_483_648,
    createdAt: iso(1, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 1,
    built: true,
  },
  {
    id: 'sha256:3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e',
    reference: 'ghcr.io/me/grove-web:2.1.0',
    shortId: '3d4e5f6a7b8c',
    tag: '2.1.0',
    size: 412_316_860,
    createdAt: iso(10, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 0,
    built: false,
  },
  {
    id: 'sha256:4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f',
    reference: 'docker.io/library/alpine:3.20',
    shortId: '4e5f6a7b8c9d',
    tag: '3.20',
    size: 7_340_032,
    createdAt: iso(180, 0),
    os: 'linux',
    arch: 'arm64',
    inUseBy: 0,
    built: false,
  },
];

/**
 * A small but realistic log stream for the `grove-api` container.
 * The real implementation will subscribe to `container logs -f`.
 */
export const MOCK_LOGS: LogLine[] = [
  { ts: Date.now() - 240_000, stream: 'system', text: 'container grove-api started' },
  { ts: Date.now() - 238_000, stream: 'stdout', text: 'info  server listening on :3000 (env=production)' },
  { ts: Date.now() - 235_500, stream: 'stdout', text: 'info  connected to postgres://grove@db:5432/main' },
  { ts: Date.now() - 221_200, stream: 'stdout', text: 'info  GET /healthz 200 1ms' },
  { ts: Date.now() - 218_700, stream: 'stdout', text: 'info  GET /api/v1/agents 200 14ms' },
  { ts: Date.now() - 212_900, stream: 'stdout', text: 'info  GET /api/v1/containers 200 6ms' },
  { ts: Date.now() - 198_440, stream: 'stdout', text: 'info  GET /api/v1/wiki/search?q=memory 200 22ms' },
  { ts: Date.now() - 184_300, stream: 'stderr', text: 'warn  cache miss for key=tool:registry (cold)' },
  { ts: Date.now() - 172_010, stream: 'stdout', text: 'info  GET /api/v1/chat/sessions 200 4ms' },
  { ts: Date.now() - 153_700, stream: 'stdout', text: 'info  POST /api/v1/agents/billie/chat 202 8ms' },
  { ts: Date.now() - 151_220, stream: 'stdout', text: 'info  llm.upstream: chat-role port=8081 status=ready model=qwen2.5-7b' },
  { ts: Date.now() - 122_800, stream: 'stdout', text: 'info  llm.complete: tokens=412 latency=612ms model=qwen2.5-7b' },
  { ts: Date.now() - 98_400, stream: 'stdout', text: 'info  GET /api/v1/agents 200 6ms' },
  { ts: Date.now() - 72_100, stream: 'stdout', text: 'info  GET /api/v1/containers/a1f4c2b9/logs 200 3ms' },
  { ts: Date.now() - 41_300, stream: 'stdout', text: 'info  GET /healthz 200 1ms' },
  { ts: Date.now() - 12_000, stream: 'stdout', text: 'info  GET /api/v1/skills 200 5ms' },
];

/**
 * Listening-port snapshot — what a real `lsof -nP -iTCP -sTCP:LISTEN` would
 * return on a developer's machine. Mixes container-published ports with bare
 * host processes (Python, Node, Go, system daemons) so the Servers tab
 * feels like the real thing.
 */
export const MOCK_SERVERS: Server[] = [];

