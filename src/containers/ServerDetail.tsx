import React, { useState } from 'react';
import {
  ExternalLink,
  Copy,
  FolderOpen,
  Activity,
  Power,
  Skull,
  Box,
  Terminal,
  Check,
  AlertTriangle,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { LogsView } from './LogsView';
import { cn } from '@grove/ui';
import {
  formatBytes,
  formatUptime,
  LANGUAGE_LABEL,
  serverUrl,
  type Server,
  type ServerLanguage,
} from './types';

interface ServerDetailProps {
  server: Server;
  now: number;
  onOpenUrl: (url: string) => void;
  onRevealBinary: (path: string) => void;
  onShowInActivityMonitor: () => void;
  onStop: (pid: number) => void;
  onKill: (pid: number) => void;
  onJumpToContainer: (containerId: string) => void;
}

const LANGUAGE_CHIP: Record<ServerLanguage, string> = {
  python: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  node: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  go: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  rust: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
  ruby: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  java: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  php: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  elixir: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  deno: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
  bun: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  system: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
  other: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
};

type ConfirmKind = 'stop' | 'kill' | null;

export function ServerDetail({
  server,
  now,
  onOpenUrl,
  onRevealBinary,
  onShowInActivityMonitor,
  onStop,
  onKill,
  onJumpToContainer,
}: ServerDetailProps) {
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'overview' | 'logs'>('overview');
  const source = server.source;
  const url = serverUrl(server);

  const copyPort = async () => {
    try {
      await navigator.clipboard.writeText(String(server.port));
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  const isGrove =
    server.framework === 'llama.cpp' ||
    server.framework === 'mlx-lm' ||
    server.framework === 'mlx-vlm' ||
    server.framework === 'grove-tts' ||
    server.framework === 'grove-stt' ||
    server.framework === 'rapid-mlx' ||
    server.name.startsWith('llama-server') ||
    server.name.startsWith('mlx-') ||
    server.name.startsWith('Grove ');

  const title =
    server.name && server.name !== 'python' && server.name !== 'python3' && server.name !== 'node'
      ? server.name
      : (server.framework ?? server.name);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-start gap-3 border-b border-[var(--border)] px-8 pb-4 pt-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'inline-flex h-5 items-center rounded-sm px-1.5 text-[10px] font-medium ',
                LANGUAGE_CHIP[server.language]
              )}
            >
              {LANGUAGE_LABEL[server.language]}
            </span>
            {isGrove && (
              <span className="rounded-sm bg-[var(--accent-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
                Grove Service
              </span>
            )}
            <h1 className="truncate text-[20px] font-semibold tracking-tight text-[var(--c-t1)]" title={title}>
              {title}
            </h1>
            <span className="rounded-sm bg-[var(--sidebar-muted)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--muted-foreground)]">
              :{server.port}/{server.protocol}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--muted-foreground)]">
            {source.kind === 'container' ? (
              <span className="inline-flex items-center gap-1.5">
                <Box size={11} className="opacity-60" />
                container{' '}
                <span className="font-medium text-[var(--c-t1)]">{source.containerName}</span>
                <span className="text-[var(--c-t5)]">·</span>
                <span className="font-mono">{source.containerImage}</span>
              </span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Terminal size={11} className="opacity-60" />
                  pid <span className="font-mono text-[var(--c-t1)]">{source.pid}</span>
                </span>
                <span className="text-[var(--c-t5)]">·</span>
                <span className="font-mono">{source.user}</span>
                <span className="text-[var(--c-t5)]">·</span>
                <span className="font-mono">{server.address}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {url && (
            <Button
              size="sm"
              variant="default"
              onClick={() => onOpenUrl(url)}
              className="h-7 gap-1.5 text-[12px]"
            >
              <ExternalLink size={11} /> Open
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={copyPort}
            className="h-7 gap-1.5 text-[12px]"
            title="Copy port"
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied' : String(server.port)}
          </Button>
          {source.kind === 'container' ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onJumpToContainer(source.containerId)}
              className="h-7 gap-1.5 text-[12px]"
            >
              <Box size={11} /> Jump to container
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (confirm === 'stop') {
                    onStop(source.pid);
                    setConfirm(null);
                  } else {
                    setConfirm('stop');
                  }
                }}
                className={cn(
                  'h-7 gap-1.5 text-[12px]',
                  confirm === 'stop' &&
                    'border-amber-500/40 bg-amber-500/10 text-amber-700 hover:bg-amber-500/15 dark:text-amber-300'
                )}
                title="Send SIGTERM (graceful shutdown)"
              >
                <Power size={11} />
                {confirm === 'stop' ? 'Confirm stop' : 'Stop'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (confirm === 'kill') {
                    onKill(source.pid);
                    setConfirm(null);
                  } else {
                    setConfirm('kill');
                  }
                }}
                className={cn(
                  'h-7 gap-1.5 text-[12px]',
                  confirm === 'kill' &&
                    'border-rose-500/40 bg-rose-500/10 text-rose-700 hover:bg-rose-500/15 dark:text-rose-300'
                )}
                title="Send SIGKILL (cannot be undone)"
              >
                <Skull size={11} />
                {confirm === 'kill' ? 'Confirm kill' : 'Kill'}
              </Button>
            </>
          )}
        </div>
      </div>

      {confirm !== null && source.kind === 'process' && (
        <div
          role="alert"
          className={cn(
            'mx-8 mt-4 flex items-start gap-2 rounded-[var(--r-md)] border px-3 py-2 text-[11.5px]',
            confirm === 'stop'
              ? 'border-amber-500/30 bg-amber-500/8 text-amber-700 dark:text-amber-300'
              : 'border-rose-500/30 bg-rose-500/8 text-rose-700 dark:text-rose-300'
          )}
        >
          <AlertTriangle size={12} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {confirm === 'stop'
                ? `Send SIGTERM to pid ${source.pid}?`
                : `Force-kill pid ${source.pid}?`}
            </p>
            <p className="opacity-80">
              {confirm === 'stop'
                ? 'The process gets a chance to clean up. No second confirmation.'
                : 'SIGKILL cannot be caught — open files and sockets die uncleanly.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirm(null)}
            className="text-[10.5px] underline opacity-70 hover:opacity-100"
          >
            Cancel
          </button>
        </div>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as 'overview' | 'logs')} className="flex min-h-0 flex-1 flex-col">
        <div className="px-8 pt-3">
          <TabsList className="h-7 bg-[var(--sidebar-muted)]">
            <TabsTrigger value="overview" className="h-6 text-[11px]">
              Overview
            </TabsTrigger>
            <TabsTrigger value="logs" className="h-6 gap-1 text-[11px]">
              <ScrollText size={11} /> Logs
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TabsContent
            value="overview"
            className="m-0 p-0 flex-1 overflow-auto data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <div className="min-h-0 flex-1 overflow-auto p-8">
              <div className="grid max-w-3xl gap-4">
                {source.kind === 'container' ? (
                  <ContainerSourceCard source={source} address={server.address} port={server.port} protocol={server.protocol} />
                ) : (
                  <ProcessSourceCard
                    source={source}
                    address={server.address}
                    port={server.port}
                    protocol={server.protocol}
                    onRevealBinary={onRevealBinary}
                    onShowInActivityMonitor={onShowInActivityMonitor}
                    now={now}
                    bundleId={server.bundleId}
                    cpuPercent={server.cpuPercent}
                    memoryBytes={server.memoryBytes}
                    startedAt={server.startedAt}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent
            value="logs"
            className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <LogsView server={server} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

function Card({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[var(--r-lg)] border border-border/70 bg-card p-4">
      <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
        <Icon size={11} className="opacity-80" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function KeyValue({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3 py-1.5 text-[12px]">
      <span className="w-28 shrink-0 text-[var(--muted-foreground)]">{label}</span>
      <span
        className={cn(
          'min-w-0 flex-1 break-words text-[var(--c-t1)]',
          mono && 'font-mono text-[11.5px]'
        )}
      >
        {value}
      </span>
    </div>
  );
}

function ContainerSourceCard({
  source,
  address,
  port,
  protocol,
}: {
  source: Extract<Server['source'], { kind: 'container' }>;
  address: string;
  port: number;
  protocol: 'tcp' | 'udp';
}) {
  const url = serverUrl({ address, port, protocol });
  return (
    <>
      <Card title="Source" icon={Box}>
        <KeyValue label="Container" value={source.containerName} />
        <KeyValue label="Image" value={<span className="font-mono">{source.containerImage}</span>} />
        <KeyValue label="Container ID" value={source.containerId} mono />
      </Card>
      <Card title="Endpoint" icon={ExternalLink}>
        <KeyValue
          label="Address"
          value={
            <span className="font-mono">
              {address}:{port}
            </span>
          }
        />
        <KeyValue label="Protocol" value={protocol.toUpperCase()} />
        {url && (
          <KeyValue
            label="Open URL"
            value={
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[var(--accent-text)] hover:underline"
              >
                {url}
              </a>
            }
          />
        )}
      </Card>
    </>
  );
}

function ProcessSourceCard({
  source,
  address,
  port,
  protocol,
  onRevealBinary,
  onShowInActivityMonitor,
  now,
  bundleId,
  cpuPercent,
  memoryBytes,
  startedAt,
}: {
  source: Extract<Server['source'], { kind: 'process' }>;
  address: string;
  port: number;
  protocol: 'tcp' | 'udp';
  onRevealBinary: (path: string) => void;
  onShowInActivityMonitor: () => void;
  now: number;
  bundleId?: string;
  cpuPercent?: number;
  memoryBytes?: number;
  startedAt?: string;
}) {
  const url = serverUrl({ address, port, protocol });
  return (
    <>
      <Card title="Process" icon={Terminal}>
        <KeyValue label="PID" value={<span className="font-mono">{source.pid}</span>} />
        <KeyValue label="User" value={source.user} />
        <KeyValue
          label="Command"
          value={<span className="font-mono text-[11.5px]">{source.command}</span>}
        />
        <KeyValue label="Working dir" value={source.workingDir ?? '—'} />
        {source.binaryPath && (
          <div className="flex items-start gap-3 py-1.5 text-[12px]">
            <span className="w-28 shrink-0 text-[var(--muted-foreground)]">Binary</span>
            <div className="min-w-0 flex-1">
              <div
                className="truncate font-mono text-[11.5px] text-[var(--c-t1)]"
                title={source.binaryPath}
              >
                {source.binaryPath}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onRevealBinary(source.binaryPath!)}
                  className="inline-flex items-center gap-1 text-[10.5px] text-[var(--accent-text)] hover:underline"
                >
                  <FolderOpen size={10} /> Reveal in Finder
                </button>
                <span className="text-[var(--c-t5)]">·</span>
                <button
                  type="button"
                  onClick={onShowInActivityMonitor}
                  className="inline-flex items-center gap-1 text-[10.5px] text-[var(--accent-text)] hover:underline"
                >
                  <Activity size={10} /> Activity Monitor
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>

      <Card title="Endpoint" icon={ExternalLink}>
        <KeyValue
          label="Address"
          value={
            <span className="font-mono">
              {address}:{port}
            </span>
          }
        />
        <KeyValue label="Protocol" value={protocol.toUpperCase()} />
        {url && (
          <KeyValue
            label="Open URL"
            value={
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[var(--accent-text)] hover:underline"
              >
                {url}
              </a>
            }
          />
        )}
        {bundleId && <KeyValue label="Bundle" value={bundleId} mono />}
      </Card>

      <Card title="Resources" icon={Activity}>
        {cpuPercent !== undefined && (
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-[11px] text-[var(--muted-foreground)]">CPU</span>
            <span className="font-mono text-[13px] tabular-nums text-[var(--c-t1)]">
              {cpuPercent.toFixed(1)}%
            </span>
          </div>
        )}
        {memoryBytes !== undefined && (
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-[11px] text-[var(--muted-foreground)]">Memory</span>
            <span className="font-mono text-[12px] tabular-nums text-[var(--c-t1)]">
              {formatBytes(memoryBytes)}
            </span>
          </div>
        )}
        {startedAt && (
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] text-[var(--muted-foreground)]">Uptime</span>
            <span className="font-mono text-[12px] tabular-nums text-[var(--c-t1)]">
              {formatUptime(startedAt, now)}
            </span>
          </div>
        )}
      </Card>
    </>
  );
}
