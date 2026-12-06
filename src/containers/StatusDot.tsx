import React from 'react';
import { cn } from '@grove/ui';
import type { ContainerStatus } from './types';

interface StatusDotProps {
  status: ContainerStatus;
  className?: string;
  withLabel?: boolean;
}

const STATUS_COLOR: Record<ContainerStatus, string> = {
  running: 'bg-emerald-500',
  paused: 'bg-amber-500',
  created: 'bg-sky-500',
  stopped: 'bg-zinc-400',
  exited: 'bg-zinc-400',
  unknown: 'bg-zinc-400',
};

const STATUS_LABEL: Record<ContainerStatus, string> = {
  running: 'Running',
  paused: 'Paused',
  created: 'Created',
  stopped: 'Stopped',
  exited: 'Exited',
  unknown: 'Unknown',
};

const STATUS_PULSE: Record<ContainerStatus, string> = {
  running: 'after:bg-emerald-500/40 after:animate-ping',
  paused: '',
  created: '',
  stopped: '',
  exited: '',
  unknown: '',
};

export function StatusDot({ status, className, withLabel }: StatusDotProps) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span
        className={cn(
          'relative inline-block h-1.5 w-1.5 rounded-full',
          STATUS_COLOR[status],
          STATUS_PULSE[status]
        )}
        aria-hidden
      />
      {withLabel && (
        <span className="text-[11px] text-[var(--muted-foreground)]">{STATUS_LABEL[status]}</span>
      )}
    </span>
  );
}

export function getStatusLabel(status: ContainerStatus): string {
  return STATUS_LABEL[status];
}
