import React, { useEffect, useState } from 'react';
import { cn } from '@grove/ui';
import { StatusDot, getStatusLabel } from './StatusDot';
import { LogsView } from './LogsView';
import { InspectView } from './InspectView';
import { OverviewView } from './OverviewView';
import { DatabaseView } from './DatabaseView';
import { ServerDetail } from './ServerDetail';
import { ImageDetail } from './ImageDetail';
import { shortId } from './types';
import type {
  Container,
  ContainerImage,
  Server as ServerType,
} from './types';
import {
  Database,
  Play,
  RotateCw,
  Square,
  Trash2,
  Activity,
  Terminal,
  Code2,
  Layers,
  HardDrive,
  Network,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';

export interface ContainerDetailDrawerProps {
  container: Container | null;
  server: ServerType | null;
  image: ContainerImage | null;
  now?: number;
  onAction?: (action: 'start' | 'stop' | 'restart', id: string) => void;
  onRemove?: (id: string) => void;
  onOpenUrl?: (url: string) => void;
  onRevealBinary?: (path: string) => void;
  onShowInActivityMonitor?: () => void;
  onStopProcess?: (pid: number) => void;
  onKillProcess?: (pid: number) => void;
  onJumpToContainer?: (containerId: string) => void;
  onRunImage?: (image: ContainerImage) => void;
  onRemoveImage?: (image: ContainerImage) => void;
}

function looksLikeDatabase(container: Container): boolean {
  const img = container.image.toLowerCase();
  const cmd = (container.command ?? '').toLowerCase();
  const envStr = container.env.join(' ').toLowerCase();
  const hasDbPort = container.ports.some(
    (p) =>
      p.container === 5432 ||
      p.container === 3306 ||
      p.container === 6379
  );
  return (
    img.includes('postgres') ||
    img.includes('mysql') ||
    img.includes('mariadb') ||
    img.includes('redis') ||
    cmd.includes('postgres') ||
    cmd.includes('mysqld') ||
    cmd.includes('redis-server') ||
    envStr.includes('postgres') ||
    envStr.includes('mysql') ||
    hasDbPort
  );
}

export function ContainerDetailDrawer({
  container,
  server,
  image,
  now = Date.now(),
  onAction,
  onRemove,
  onOpenUrl = (url) => window.open(url, '_blank'),
  onRevealBinary = () => {},
  onShowInActivityMonitor = () => {},
  onStopProcess = () => {},
  onKillProcess = () => {},
  onJumpToContainer = () => {},
  onRunImage = () => {},
  onRemoveImage = () => {},
}: ContainerDetailDrawerProps) {
  const isDb = container ? looksLikeDatabase(container) : false;
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    setTab(isDb && container?.status === 'running' ? 'database' : 'overview');
  }, [container?.id, container?.status, isDb]);

  // If a server is selected
  if (server) {
    return (
      <div className="flex-1 overflow-y-auto">
        <ServerDetail
          server={server}
          now={now}
          onOpenUrl={onOpenUrl}
          onRevealBinary={onRevealBinary}
          onShowInActivityMonitor={onShowInActivityMonitor}
          onStop={onStopProcess}
          onKill={onKillProcess}
          onJumpToContainer={onJumpToContainer}
        />
      </div>
    );
  }

  // If an image is selected
  if (image) {
    return (
      <div className="flex-1 overflow-y-auto">
        <ImageDetail
          image={image}
          onRun={onRunImage}
          onRemove={onRemoveImage}
        />
      </div>
    );
  }

  // If a container is selected
  if (!container) return null;

  const isRunning = container.status === 'running';

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      {/* ── Top Container Header ── */}
      <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[var(--border)] bg-muted/10 shrink-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)] truncate">
              {container.name}
            </h2>
            <span className="rounded font-mono text-[10px] px-1.5 py-0.5 bg-muted text-[var(--muted-foreground)]">
              {shortId(container.id, 10)}
            </span>
            {isDb && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                <Database size={10} /> Database
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2.5 text-xs text-[var(--muted-foreground)] font-mono flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <StatusDot status={container.status} />
              <span className="capitalize">{getStatusLabel(container.status)}</span>
            </span>
            <span>·</span>
            <span className="truncate">{container.image}</span>
            <span>·</span>
            <span>{container.os}/{container.arch}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isRunning ? (
            <>
              <button
                type="button"
                onClick={() => onAction?.('restart', container.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border)] bg-muted/20 text-xs font-medium text-[var(--foreground)] hover:bg-muted transition-colors cursor-pointer"
                title="Restart container"
              >
                <RotateCw size={11} />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={() => onAction?.('stop', container.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[var(--border)] bg-muted/20 text-xs font-medium text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
                title="Stop container"
              >
                <Square size={11} />
                <span>Stop</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onAction?.('start', container.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              title="Start container"
            >
              <Play size={11} />
              <span>Start</span>
            </button>
          )}

          {onRemove && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Remove container "${container.name}"?`)) {
                  onRemove(container.id);
                }
              }}
              className="p-1.5 rounded-md hover:bg-red-500/10 text-[var(--muted-foreground)] hover:text-red-400 transition-colors cursor-pointer"
              title="Remove container"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Subtabs: Overview, Database, Logs, Inspect ── */}
      <Tabs value={tab} onValueChange={setTab} className="flex flex-col min-h-0 flex-1">
        <div className="px-6 pt-2.5 border-b border-[var(--border)] bg-muted/5 shrink-0">
          <TabsList className="h-8 bg-muted/30 p-0.5">
            <TabsTrigger value="overview" className="h-7 text-xs">
              Overview
            </TabsTrigger>
            {isDb && (
              <TabsTrigger value="database" className="h-7 gap-1 text-xs text-emerald-400">
                <Database size={11} /> Database
              </TabsTrigger>
            )}
            <TabsTrigger value="logs" className="h-7 gap-1 text-xs">
              <Terminal size={11} /> Logs
            </TabsTrigger>
            <TabsTrigger value="inspect" className="h-7 gap-1 text-xs">
              <Code2 size={11} /> Inspect
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          <TabsContent
            value="overview"
            className="m-0 p-0 flex-1 overflow-y-auto data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <OverviewView container={container} now={now} onSelectTab={setTab} />
          </TabsContent>

          {isDb && (
            <TabsContent
              value="database"
              className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
            >
              <DatabaseView container={container} />
            </TabsContent>
          )}

          <TabsContent
            value="logs"
            className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <LogsView containerId={container.id} />
          </TabsContent>

          <TabsContent
            value="inspect"
            className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <InspectView container={container} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
