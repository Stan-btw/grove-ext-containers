import React, { useState } from 'react';
import { Database, Play, RotateCw, Square, Trash2 } from 'lucide-react';
import { Button } from '@grove/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { StatusDot, getStatusLabel } from './StatusDot';
import { LogsView } from './LogsView';
import { InspectView } from './InspectView';
import { OverviewView } from './OverviewView';
import { DatabaseView } from './DatabaseView';
import { shortId } from './types';
import type { Container } from './types';

interface ContainerDetailProps {
  container: Container;
  onAction: (action: 'start' | 'stop' | 'restart', id: string) => void;
  onRemove: (id: string) => void;
  now: number;
}

function looksLikeDatabase(container: Container): boolean {
  const img = container.image.toLowerCase();
  const cmd = (container.command ?? '').toLowerCase();
  const envStr = container.env.join(' ').toLowerCase();
  const hasDbPort = container.ports.some(
    (p) => p.container === 5432 || p.container === 3306 || p.container === 6379 || p.container === 27017
  );
  return (
    img.includes('postgres') ||
    img.includes('mysql') ||
    img.includes('mariadb') ||
    img.includes('redis') ||
    img.includes('mongo') ||
    cmd.includes('postgres') ||
    cmd.includes('mysqld') ||
    cmd.includes('redis-server') ||
    envStr.includes('postgres') ||
    envStr.includes('mysql') ||
    hasDbPort
  );
}

export function ContainerDetail({ container, onAction, onRemove, now }: ContainerDetailProps) {
  const isDb = looksLikeDatabase(container);
  const [tab, setTab] = useState(isDb && container.status === 'running' ? 'database' : 'overview');
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const isRunning = container.status === 'running';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-start gap-3 border-b border-[var(--border)] px-8 pb-4 pt-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[20px] font-semibold tracking-tight text-[var(--c-t1)]">
              {container.name}
            </h1>
            <span className="rounded-sm bg-[var(--sidebar-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
              {shortId(container.id, 12)}
            </span>
            {isDb && (
              <span className="inline-flex items-center gap-1 rounded bg-[var(--accent)]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
                <Database size={10} /> Database
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <StatusDot status={container.status} />
              {getStatusLabel(container.status)} · {container.state}
            </span>
            <span className="text-[var(--c-t5)]">·</span>
            <span className="font-mono">{container.image}</span>
            <span className="text-[var(--c-t5)]">·</span>
            <span>
              {container.os}/{container.arch}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {isRunning && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAction('restart', container.id)}
                className="h-7 gap-1.5 text-[12px]"
              >
                <RotateCw size={11} /> Restart
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAction('stop', container.id)}
                className="h-7 gap-1.5 text-[12px]"
              >
                <Square size={11} /> Stop
              </Button>
            </>
          )}
          {!isRunning && container.status !== 'paused' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAction('start', container.id)}
              className="h-7 gap-1.5 text-[12px]"
            >
              <Play size={11} /> Start
            </Button>
          )}
          {confirmingRemove ? (
            <div className="flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/8 px-2 py-1">
              <span className="text-[10px] text-rose-700 dark:text-rose-300">Remove?</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onRemove(container.id)}
                className="h-6 px-1.5 text-[10px] text-[var(--destructive)]"
              >
                Remove
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmingRemove(false)}
                className="h-6 px-1.5 text-[10px]"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmingRemove(true)}
              aria-label={`Remove container ${container.name}`}
              title="Remove container"
              className="h-7 gap-1.5 text-[12px] text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
            >
              <Trash2 size={11} />
            </Button>
          )}
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
        <div className="px-8 pt-3">
          <TabsList className="h-7 bg-[var(--sidebar-muted)]">
            <TabsTrigger value="overview" className="h-6 text-[11px]">
              Overview
            </TabsTrigger>
            <TabsTrigger value="database" className="h-6 gap-1 text-[11px]">
              <Database size={11} /> Database
            </TabsTrigger>
            <TabsTrigger value="logs" className="h-6 text-[11px]">
              Logs
            </TabsTrigger>
            <TabsTrigger value="inspect" className="h-6 text-[11px]">
              Inspect
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <TabsContent
            value="overview"
            className="m-0 p-0 flex-1 overflow-auto data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <OverviewView container={container} now={now} onSelectTab={setTab} />
          </TabsContent>
          <TabsContent
            value="database"
            className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <DatabaseView container={container} />
          </TabsContent>
          <TabsContent
            value="logs"
            className="m-0 p-0 flex-1 min-h-0 overflow-hidden data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <LogsView containerId={container.id} />
          </TabsContent>
          <TabsContent
            value="inspect"
            className="m-0 p-0 flex-1 overflow-auto data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:flex-col"
          >
            <InspectView container={container} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
