import React from 'react';
import { cn } from '@grove/ui';
import { ContainerRow } from './ContainerRow';
import type { Container, Server as ServerType } from './types';
import { Plus } from 'lucide-react';

export interface ContainersListViewProps {
  containers: Container[];
  servers?: ServerType[];
  now?: number;
  onSelectContainer: (c: Container) => void;
  onSelectServer?: (s: ServerType) => void;
  onAction: (action: 'start' | 'stop' | 'restart', id: string) => void;
  onRemove: (id: string) => void;
  onRunNew: () => void;
  onScanServers?: () => void;
  searchQuery?: string;
  className?: string;
}

export function ContainersListView({
  containers,
  servers,
  now = Date.now(),
  onSelectContainer,
  onSelectServer,
  onAction,
  onRemove,
  onRunNew,
  onScanServers,
  searchQuery = '',
  className,
}: ContainersListViewProps) {
  const running = containers.filter((c) => c.status === 'running');
  const stopped = containers.filter((c) => c.status !== 'running');

  return (
    <div className={cn('space-y-6 select-none', className)}>
      {/* ── Section 1: Running Containers ── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between py-1 text-xs font-semibold text-[var(--foreground)]">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>Running Containers</span>
            <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
              {running.length} {running.length === 1 ? 'stack' : 'stacks'}
            </span>
          </div>

          <button
            type="button"
            onClick={onRunNew}
            title="Run new container"
            className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors cursor-pointer"
          >
            <Plus className="size-3" />
            <span>New Container</span>
          </button>
        </div>

        <div className="rounded-xl border border-border/70 bg-card shadow-xs divide-y divide-[var(--border)] overflow-hidden">
          {running.map((c) => (
            <ContainerRow
              key={c.id}
              container={c}
              now={now}
              onSelect={() => onSelectContainer(c)}
              onAction={onAction}
              onRemove={onRemove}
              className="rounded-none first:rounded-t-xl last:rounded-b-xl"
            />
          ))}

          {running.length === 0 && (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
              {searchQuery ? 'No matching running containers' : 'No running containers'}
            </div>
          )}
        </div>
      </div>

      {/* ── Section 2: Stopped / Dormant Containers ── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between py-1 text-xs font-semibold text-[var(--foreground)]">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-zinc-400" />
            <span>Stopped & Dormant</span>
            <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
              {stopped.length} {stopped.length === 1 ? 'instance' : 'instances'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-card shadow-xs divide-y divide-[var(--border)] overflow-hidden">
          {stopped.map((c) => (
            <ContainerRow
              key={c.id}
              container={c}
              now={now}
              onSelect={() => onSelectContainer(c)}
              onAction={onAction}
              onRemove={onRemove}
              className="rounded-none first:rounded-t-xl last:rounded-b-xl"
            />
          ))}

          {stopped.length === 0 && (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
              {searchQuery ? 'No matching stopped containers' : 'No stopped containers'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

