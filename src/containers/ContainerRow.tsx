import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@grove/ui';
import { StatusDot } from './StatusDot';
import { formatBytes, formatUptime, shortId } from './types';
import type { Container, PortMapping } from './types';
import {
  Play,
  Square,
  RotateCw,
  Trash2,
  ExternalLink,
  MoreHorizontal,
  Activity,
  Database,
  Terminal,
  Cpu,
} from 'lucide-react';

export interface ContainerRowProps {
  container: Container;
  now?: number;
  onSelect?: (container: Container) => void;
  onAction?: (action: 'start' | 'stop' | 'restart', id: string) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

function isDbContainer(c: Container): boolean {
  const img = c.image.toLowerCase();
  const cmd = (c.command ?? '').toLowerCase();
  const envStr = c.env.join(' ').toLowerCase();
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
    c.ports.some(
      (p) => p.container === 5432 || p.container === 3306 || p.container === 6379 || p.container === 27017
    )
  );
}

export function ContainerRow({
  container,
  now = Date.now(),
  onSelect,
  onAction,
  onRemove,
  className,
}: ContainerRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isRunning = container.status === 'running';
  const isDb = isDbContainer(container);
  const res = container.resources;

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const uptimeStr = container.startedAt && isRunning
    ? formatUptime(container.startedAt, now)
    : container.state;

  return (
    <div
      onClick={() => onSelect?.(container)}
      className={cn(
        'group relative flex items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 rounded-lg transition-colors cursor-pointer border border-transparent',
        'hover:bg-[var(--c-hover)] hover:border-[var(--c-b1)] bg-[var(--card)]',
        !isRunning && 'opacity-80 hover:opacity-100',
        className
      )}
    >
      {/* Left: Status & Identity */}
      <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
        <StatusDot status={container.status} />

        <div className="min-w-0 flex-1 flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--foreground)] truncate select-none group-hover:text-[var(--primary)] transition-colors">
            {container.name}
          </span>

          <span className="font-mono text-[10px] text-[var(--muted-foreground)] px-1.5 py-0.5 rounded bg-muted/40 shrink-0 hidden min-[480px]:inline-block">
            {shortId(container.id, 8)}
          </span>

          {isDb && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0 border border-emerald-500/20">
              <Database className="size-2.5" />
              <span className="hidden sm:inline">DB</span>
            </span>
          )}

          <span className="text-xs text-[var(--muted-foreground)] font-mono truncate hidden md:inline-block max-w-[200px]">
            {container.image}
          </span>
        </div>
      </div>

      {/* Meta Indicators */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 text-xs text-[var(--muted-foreground)]">
        {/* Port Badges */}
        {container.ports.length > 0 && (
          <div className="hidden min-[480px]:flex items-center gap-1.5">
            {container.ports.slice(0, 2).map((port, idx) => (
              <a
                key={idx}
                href={`http://localhost:${port.host || port.container}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                title={`Open http://localhost:${port.host || port.container}`}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md font-mono text-[11px] bg-muted text-[var(--foreground)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-colors"
              >
                <span>{port.host ? `${port.host}:${port.container}` : port.container}</span>
                <ExternalLink className="size-2.5 opacity-60" />
              </a>
            ))}
            {container.ports.length > 2 && (
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                +{container.ports.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Telemetry (CPU & RAM) */}
        {res && isRunning && (
          <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-mono">
            <div className="flex items-center gap-1 text-[var(--muted-foreground)]" title="CPU Usage">
              <Cpu className="size-3" />
              <span>{res.cpuPercent.toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-1 text-[var(--muted-foreground)]" title="Memory Usage">
              <Activity className="size-3" />
              <span>{formatBytes(res.memoryUsageBytes)}</span>
            </div>
          </div>
        )}

        {/* Uptime / State */}
        <div className="hidden md:flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
          <span>{uptimeStr}</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {isRunning ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.('restart', container.id);
                }}
                title="Restart container"
                className="p-1 rounded hover:bg-[var(--c-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <RotateCw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.('stop', container.id);
                }}
                title="Stop container"
                className="p-1 rounded hover:bg-[var(--c-hover)] text-[var(--muted-foreground)] hover:text-amber-400 transition-colors cursor-pointer"
              >
                <Square className="size-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAction?.('start', container.id);
              }}
              title="Start container"
              className="p-1 rounded hover:bg-[var(--c-hover)] text-[var(--muted-foreground)] hover:text-emerald-400 transition-colors cursor-pointer"
            >
              <Play className="size-3.5" />
            </button>
          )}

          {/* More actions button */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              title="More container actions"
              className="p-1 rounded hover:bg-[var(--c-hover)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            >
              <MoreHorizontal className="size-3.5" />
            </button>

            {menuOpen && (
              <div
                ref={menuRef}
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-border/70 bg-card p-1.5 shadow-lg z-30 text-xs space-y-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect?.(container);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--c-hover)] text-left cursor-pointer text-[var(--foreground)]"
                >
                  <Terminal className="size-3.5 text-[var(--primary)]" />
                  <span>Inspect & Logs</span>
                </button>

                <div className="h-px bg-[var(--border)] my-1" />

                {onRemove && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Remove container "${container.name}"?`)) {
                        onRemove(container.id);
                      }
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-red-400 hover:bg-red-500/10 text-left cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Remove Container</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
