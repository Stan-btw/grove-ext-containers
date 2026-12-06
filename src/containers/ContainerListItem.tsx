import React from 'react';
import { Play, RotateCw, Square, ExternalLink, Hash, type LucideIcon } from 'lucide-react';
import { cn } from '@grove/ui';
import { StatusDot } from './StatusDot';
import { shortId } from './types';
import type { ContainerRow, ContainerStatus } from './types';

export type ContainerAction = 'start' | 'stop' | 'restart';

interface ContainerListItemProps {
  row: ContainerRow;
  selected: boolean;
  onSelect: (id: string) => void;
  onAction: (action: ContainerAction, id: string) => void;
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--muted-foreground)]',
        'transition-colors hover:bg-[var(--sidebar-accent)] hover:text-[var(--c-t1)]',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]',
        'disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--muted-foreground)]'
      )}
    >
      <Icon size={12} />
    </button>
  );
}

function nextAction(status: ContainerStatus): ContainerAction | null {
  switch (status) {
    case 'running':
      return 'restart';
    case 'stopped':
    case 'exited':
    case 'created':
      return 'start';
    default:
      return null;
  }
}

export function ContainerListItem({ row, selected, onSelect, onAction }: ContainerListItemProps) {
  const action = nextAction(row.status);
  const isRunning = row.status === 'running';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(row.id)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(row.id);
        }
      }}
      className={cn(
        'group relative flex w-full cursor-pointer flex-col gap-1 rounded-md px-3 py-2.5 text-left',
        'border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]',
        selected ? 'bg-[var(--sidebar-accent)]' : 'hover:bg-[var(--sidebar-muted)]'
      )}
    >
      <div className="flex items-center gap-2">
        <StatusDot status={row.status} />
        <span className="truncate text-[13px] font-medium text-[var(--c-t1)]">{row.name}</span>
        <span className="ml-auto text-[10px] tabular-nums text-[var(--muted-foreground)]">
          {row.uptime}
        </span>
      </div>

      <div className="flex items-center gap-1.5 pl-4 text-[11px] text-[var(--muted-foreground)]">
        <span className="truncate">{row.image}</span>
        <span className="text-[var(--c-t5)]">·</span>
        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-[var(--c-t5)]">
          <Hash size={9} className="opacity-60" />
          {shortId(row.id, 8)}
        </span>
      </div>

      {row.portCount > 0 && (
        <div className="flex items-center gap-1 pl-4 text-[10.5px] text-[var(--muted-foreground)]">
          <ExternalLink size={9} className="opacity-60" />
          {row.primaryPort && (
            <span className="font-mono">
              {row.primaryPort.host}→{row.primaryPort.container}
            </span>
          )}
          {row.portCount > 1 && <span className="text-[var(--c-t5)]">+{row.portCount - 1}</span>}
        </div>
      )}

      {action && (
        <div
          className={cn(
            'absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-md p-0.5',
            'opacity-0 transition-opacity group-hover:opacity-100',
            selected && 'opacity-100'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {isRunning ? (
            <>
              <ActionButton
                icon={RotateCw}
                label="Restart"
                onClick={() => onAction('restart', row.id)}
              />
              <ActionButton icon={Square} label="Stop" onClick={() => onAction('stop', row.id)} />
            </>
          ) : (
            <ActionButton icon={Play} label="Start" onClick={() => onAction(action, row.id)} />
          )}
        </div>
      )}
    </div>
  );
}
