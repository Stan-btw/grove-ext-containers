import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@grove/ui';

export interface BentoPanelProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  count?: number | string;
}

export function BentoPanel({
  title,
  action,
  children,
  className,
  count,
}: BentoPanelProps) {
  return (
    <section className={cn('flex min-w-0 flex-col ', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-2 text-[13px] font-semibold text-foreground">
          <span>{title}</span>
          {count !== undefined && (
            <span className="text-[12px] font-normal tabular-nums text-muted-foreground">
              {count}
            </span>
          )}
        </h2>
        {action}
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </section>
  );
}

export interface BentoPanelLinkProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export function BentoPanelLink({
  label,
  onClick,
  className,
}: BentoPanelLinkProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group/link inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer',
        className
      )}
    >
      <span>{label}</span>
      <ArrowUpRight className="size-3 transition-transform group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
    </button>
  );
}
