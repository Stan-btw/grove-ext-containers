import React from 'react';
import { cn } from '@grove/ui';
import type { LucideIcon } from 'lucide-react';

export interface BentoCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  onClick?: () => void;
}

export function BentoCard({
  title,
  subtitle,
  icon: Icon,
  badge,
  action,
  children,
  className,
  headerClassName,
  onClick,
}: BentoCardProps) {
  const hasHeader = title || subtitle || Icon || badge || action;

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-4 sm:p-5 shadow-2xs transition-colors',
        onClick && 'cursor-pointer hover:border-border hover:bg-card/90',
        className
      )}
    >
      {hasHeader && (
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b border-border/40 pb-3 mb-3.5',
            headerClassName
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
                <Icon className="size-3.5" />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <div className="text-xs font-semibold text-foreground truncate">
                  {title}
                </div>
              )}
              {subtitle && (
                <div className="text-[11px] text-muted-foreground truncate">
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          {(badge || action) && (
            <div className="flex items-center gap-2 shrink-0">
              {badge}
              {action}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
