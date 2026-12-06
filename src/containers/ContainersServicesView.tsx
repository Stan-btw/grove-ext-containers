import React from 'react';
import { cn } from '@grove/ui';
import type { Server as ServerType } from './types';
import { Network, RotateCw, ExternalLink } from 'lucide-react';

export interface ContainersServicesViewProps {
  servers: ServerType[];
  onSelectServer: (s: ServerType) => void;
  onScanServers?: () => void;
  searchQuery?: string;
  className?: string;
}

export function ContainersServicesView({
  servers,
  onSelectServer,
  onScanServers,
  searchQuery = '',
  className,
}: ContainersServicesViewProps) {
  const q = searchQuery.toLowerCase().trim();
  const filtered = servers.filter((s) => {
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      String(s.port).includes(q) ||
      (s.framework && s.framework.toLowerCase().includes(q)) ||
      (s.source.kind === 'process' && String(s.source.pid).includes(q)) ||
      (s.source.kind === 'container' && s.source.containerName.toLowerCase().includes(q))
    );
  });

  return (
    <div className={cn('space-y-4 select-none pb-12', className)}>
      {/* Subheader bar */}
      <div className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--foreground)]">
            Listening Localhost Services
          </span>
          <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
            {filtered.length} {filtered.length === 1 ? 'service' : 'services'} detected
          </span>
        </div>

        {onScanServers && (
          <button
            type="button"
            onClick={onScanServers}
            title="Rescan localhost TCP ports"
            className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-border/70 bg-card text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--c-hover)] transition-colors shadow-2xs cursor-pointer"
          >
            <RotateCw className="size-3" />
            <span>Rescan Ports</span>
          </button>
        )}
      </div>

      {/* Services List Table / Cards */}
      <div className="rounded-xl border border-border/70 bg-card shadow-xs divide-y divide-[var(--border)] overflow-hidden">
        {filtered.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelectServer(s)}
            className="group flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 transition-colors cursor-pointer hover:bg-[var(--c-hover)] bg-[var(--card)]"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 border border-violet-500/20 font-mono text-xs font-bold text-violet-400">
                {s.port}
              </div>
              <div className="min-w-0 flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[var(--foreground)] truncate group-hover:text-violet-400 transition-colors">
                  {s.name}
                </span>
                <span className="text-[10px] font-mono text-[var(--muted-foreground)] px-1.5 py-0.5 rounded bg-muted/50 border border-[var(--border)] shrink-0">
                  PID {s.source.kind === 'process' ? s.source.pid : 'Docker'}
                </span>
                {s.framework && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 shrink-0 font-medium">
                    {s.framework}
                  </span>
                )}
                <span className="text-[11px] font-mono text-[var(--muted-foreground)] hidden md:inline-block">
                  {s.address}:{s.port}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 text-xs text-[var(--muted-foreground)]">
              <a
                href={`http://${s.address === '0.0.0.0' ? 'localhost' : s.address}:${s.port}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-muted text-[var(--foreground)] hover:bg-violet-500/15 hover:text-violet-400 transition-colors text-[11px] font-mono"
                title="Open in default browser"
              >
                <span>Open</span>
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-10 text-center space-y-2">
            <div className="flex size-10 items-center justify-center rounded-full bg-muted/40 mx-auto text-[var(--muted-foreground)]">
              <Network className="size-5" />
            </div>
            <div className="text-xs font-semibold text-[var(--foreground)]">
              {searchQuery ? 'No matching TCP services' : 'No active TCP services'}
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)] max-w-sm mx-auto">
              {searchQuery
                ? `No listening services matching "${searchQuery}".`
                : 'No local development or container servers were detected listening on localhost.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
