import React from 'react';
import { cn } from '@grove/ui';
import type { LucideIcon } from 'lucide-react';

export interface BentoStatCellProps {
  label: string;
  value: React.ReactNode;
  subtext?: React.ReactNode;
  icon?: LucideIcon;
  live?: boolean;
  onClick?: () => void;
  tone?: 'default' | 'live' | 'warning' | 'destructive' | 'ai';
  className?: string;
  title?: string;
}

export function BentoStatCell({
  label,
  value,
  subtext,
  icon: Icon,
  live = false,
  onClick,
  tone = 'default',
  className,
  title,
}: BentoStatCellProps) {
  const Component = onClick ? 'button' : 'div';

  const toneClass =
    tone === 'live'
      ? 'text-emerald-500'
      : tone === 'warning'
      ? 'text-amber-500'
      : tone === 'destructive'
      ? 'text-destructive'
      : tone === 'ai'
      ? 'text-[var(--ai-strong,#5a4c78)]'
      : 'text-foreground';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      title={title}
      className={cn(
        'group flex flex-col items-start gap-1 px-5 py-4 text-left transition-colors relative min-w-0 w-full',
        onClick ? 'cursor-pointer hover:bg-muted/40' : 'cursor-default',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 w-full text-[12px] font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5 truncate">
          {label}
          {live && (
            <span
              className="relative flex size-1.5 shrink-0"
              title="Live Telemetry"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
          )}
        </span>
        {Icon && (
          <Icon className="size-3.5 shrink-0 text-foreground/70 transition-colors group-hover:text-foreground" />
        )}
      </div>

      <div className={cn('text-2xl font-semibold tabular-nums tracking-tight truncate w-full', toneClass)}>
        {value}
      </div>

      {subtext && (
        <div className="text-[12px] text-muted-foreground truncate w-full">
          {subtext}
        </div>
      )}
    </Component>
  );
}

export interface BentoStatRailProps {
  children?: React.ReactNode;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

export function BentoStatRail({
  children,
  columns = 4,
  className,
}: BentoStatRailProps) {
  const colsClass =
    columns === 5
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : columns === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div
      className={cn(
        'grid divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card sm:divide-x sm:divide-y-0 shadow-2xs mb-6',
        colsClass,
        className
      )}
    >
      {children}
    </div>
  );
}
