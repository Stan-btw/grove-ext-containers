import React from 'react';
import { cn } from '@grove/ui';
import { formatBytes, shortId } from './types';
import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  Server as ServerType,
} from './types';
import {
  Box,
  Play,
  RotateCw,
  HardDrive,
  Network,
  ExternalLink,
  Plus,
  Download,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { BentoStatRail, BentoStatCell } from '../ui/bento';

export interface ContainersOverviewViewProps {
  system: ContainerSystemState;
  containers: Container[];
  images: ContainerImage[];
  servers: ServerType[];
  onSelectContainer: (id: string) => void;
  onSelectImage: (id: string) => void;
  onSelectServer: (id: string) => void;
  onRunNew: () => void;
  onPullImage: () => void;
  onScanServers?: () => void;
  onSystemStart?: () => void;
  onAction?: (action: 'start' | 'stop' | 'restart', id: string) => void;
  className?: string;
}

export function ContainersOverviewView({
  system,
  containers,
  images,
  servers,
  onSelectContainer,
  onSelectImage,
  onSelectServer,
  onRunNew,
  onPullImage,
  onScanServers,
  onSystemStart,
  onAction,
  className,
}: ContainersOverviewViewProps) {
  const running = containers.filter((c) => c.status === 'running');
  const stopped = containers.filter((c) => c.status !== 'running');
  const total = containers.length;
  const percentRunning = total > 0 ? Math.round((running.length / total) * 100) : 0;

  const totalImageBytes = images.reduce((acc, img) => acc + img.size, 0);

  const systemLabel =
    system.kind === 'running'
      ? 'Engine Active'
      : system.kind === 'starting'
      ? 'Starting…'
      : system.kind === 'not-installed'
      ? 'Unavailable'
      : 'Engine Stopped';

  return (
    <div className={cn('space-y-4 sm:space-y-6 select-none', className)}>
      {/* ── BENTO TELEMETRY RAIL ── */}
      <BentoStatRail columns={4}>
        <BentoStatCell
          label="Container Stacks"
          value={`${percentRunning}%`}
          subtext={`${running.length}/${total} running`}
          icon={CheckCircle2}
          live={running.length > 0}
          tone={running.length > 0 ? 'live' : 'default'}
        />
        <BentoStatCell
          label="Runtime Engine"
          value={systemLabel}
          subtext={
            system.kind !== 'running' && onSystemStart ? (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onSystemStart();
                }}
                className="text-emerald-500 font-semibold hover:underline cursor-pointer"
              >
                Start Engine
              </span>
            ) : (
              'Apple VM hypervisor'
            )
          }
          icon={ShieldCheck}
          tone={system.kind === 'running' ? 'live' : 'warning'}
        />
        <BentoStatCell
          label="Listening Services"
          value={servers.length}
          subtext="Active TCP ports"
          icon={Network}
        />
        <BentoStatCell
          label="Image Cache"
          value={images.length}
          subtext={totalImageBytes > 0 ? formatBytes(totalImageBytes) : 'Cached images'}
          icon={HardDrive}
        />
      </BentoStatRail>

      {/* ── Main Workload & Operations Grid (2 + 1 cols) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Container Stacks & Telemetry (2 cols) */}
        <div className="lg:col-span-2 rounded-xl sm:rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div>
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Active Container Stacks
              </h3>
              <p className="text-[11px] text-[var(--muted-foreground)]">
                Click any container to open inspector & live logs
              </p>
            </div>
            <span className="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">
              {running.length} running · {stopped.length} stopped
            </span>
          </div>

          {containers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-2.5 border border-dashed border-[var(--border)] rounded-xl bg-muted/10">
              <Box className="size-8 text-[var(--muted-foreground)]" />
              <div className="text-xs font-semibold text-[var(--foreground)]">No containers active</div>
              <p className="text-[11px] text-[var(--muted-foreground)] max-w-xs">
                Launch a container using the CLI or the "+ Run Container" button above.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {containers.map((c) => {
                const isRunning = c.status === 'running';
                const res = c.resources;
                return (
                  <div
                    key={c.id}
                    onClick={() => onSelectContainer(c.id)}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border border-[var(--border)] bg-muted/10 hover:bg-muted/20 hover:border-[var(--primary)]/30 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-lg border text-xs font-mono',
                          isRunning
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : 'bg-muted border-[var(--border)] text-[var(--muted-foreground)]'
                        )}
                      >
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'
                          )}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--foreground)] truncate group-hover:text-[var(--primary)] transition-colors">
                            {c.name}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                            {shortId(c.id, 8)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--muted-foreground)] font-mono truncate">
                          {c.image}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                      {/* Telemetry */}
                      {res && isRunning && (
                        <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-[var(--muted-foreground)]">
                          <span className="px-1.5 py-0.5 rounded bg-muted/40">
                            CPU {res.cpuPercent.toFixed(1)}%
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-muted/40">
                            {formatBytes(res.memoryUsageBytes)}
                          </span>
                        </div>
                      )}

                      {/* Ports */}
                      {c.ports.length > 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/60 text-[var(--foreground)]">
                          :{c.ports[0].host || c.ports[0].container}
                        </span>
                      )}

                      {/* Action buttons */}
                      {isRunning && onAction && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAction('restart', c.id);
                          }}
                          className="p-1 rounded text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-muted transition-colors cursor-pointer"
                          title="Restart container"
                        >
                          <RotateCw className="size-3.5" />
                        </button>
                      )}

                      <ChevronRight className="size-4 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Operations & Management Card (1 col) */}
        <div className="rounded-xl sm:rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-4 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold text-[var(--foreground)] mb-1">
              Stack Operations
            </h3>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Quick commands & engine controls
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onRunNew}
              className="w-full flex items-center justify-between rounded-xl border border-[var(--border)] bg-muted/15 p-2.5 text-xs font-medium text-[var(--foreground)] hover:bg-muted/35 hover:border-[var(--primary)]/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex size-7 items-center justify-center rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
                  <Plus className="size-3.5" />
                </div>
                <span>Run New Container</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">CLI</span>
            </button>

            <button
              type="button"
              onClick={onPullImage}
              className="w-full flex items-center justify-between rounded-xl border border-[var(--border)] bg-muted/15 p-2.5 text-xs font-medium text-[var(--foreground)] hover:bg-muted/35 hover:border-primary/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
                  <Download className="size-3.5" />
                </div>
                <span>Pull Image from Registry</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">Hub</span>
            </button>

            {onScanServers && (
              <button
                type="button"
                onClick={onScanServers}
                className="w-full flex items-center justify-between rounded-xl border border-[var(--border)] bg-muted/15 p-2.5 text-xs font-medium text-[var(--foreground)] hover:bg-muted/35 hover:border-primary/40 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
                    <Network className="size-3.5" />
                  </div>
                  <span>Rescan Localhost TCP</span>
                </div>
                <RotateCw className="size-3.5 text-[var(--muted-foreground)] group-hover:rotate-45 transition-transform" />
              </button>
            )}

            {system.kind !== 'running' && onSystemStart && (
              <button
                type="button"
                onClick={onSystemStart}
                className="w-full flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Play className="size-3.5" />
                  <span>Start Apple VM Engine</span>
                </div>
                <span className="text-[10px] font-mono">Daemon</span>
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--border)] text-[11px] text-[var(--muted-foreground)] flex items-center justify-between">
            <span>Daemon Virtualization</span>
            <span className="font-mono text-emerald-500 font-semibold">Apple Hypervisor</span>
          </div>
        </div>
      </div>

      {/* ── Secondary Bento Row (Listening Services + Image Repo) ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Listening Services & Ports */}
        <div className="rounded-xl sm:rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-3 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="size-4 text-primary-text" />
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Listening Services
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-muted text-[var(--muted-foreground)]">
              {servers.length} ports
            </span>
          </div>

          {servers.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-xl">
              No active TCP servers detected on localhost.
            </div>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {servers.slice(0, 5).map((server) => (
                <div
                  key={server.id}
                  onClick={() => onSelectServer(server.id)}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-[var(--border)] bg-muted/10 hover:bg-muted/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-card border border-[var(--border)] text-xs font-mono text-primary-text font-semibold">
                      {server.port}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--foreground)] truncate group-hover:text-primary-text transition-colors">
                        {server.name}
                      </div>
                      <div className="text-[10px] text-[var(--muted-foreground)] font-mono truncate">
                        PID {server.source.kind === 'process' ? server.source.pid : 'Container'} · {server.address}:{server.port}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`http://${server.address === '0.0.0.0' ? 'localhost' : server.address}:${server.port}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                      title="Open URL in browser"
                    >
                      <ExternalLink className="size-3" />
                    </a>
                    <ChevronRight className="size-3.5 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] flex justify-between">
            <span>Local dev servers indexed</span>
            <span className="font-mono text-[11px]">{servers.length} detected</span>
          </div>
        </div>

        {/* Local Container Images */}
        <div className="rounded-xl sm:rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-3 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive className="size-4 text-primary-text" />
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Cached Images
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-muted text-[var(--muted-foreground)]">
              {images.length} images
            </span>
          </div>

          {images.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-xl">
              No local container images cached.
            </div>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {images.slice(0, 5).map((img) => (
                <div
                  key={img.id}
                  onClick={() => onSelectImage(img.id)}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-[var(--border)] bg-muted/10 hover:bg-muted/20 transition-all cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[var(--foreground)] truncate group-hover:text-primary-text transition-colors font-mono">
                      {img.reference}
                    </div>
                    <div className="text-[10px] text-[var(--muted-foreground)] font-mono truncate">
                      {shortId(img.id, 10)} · {formatBytes(img.size)} · {img.arch || 'arm64'}
                    </div>
                  </div>

                  <ChevronRight className="size-3.5 text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] transition-colors shrink-0" />
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] flex justify-between">
            <span>Fast launch image layers</span>
            <span className="font-mono text-[11px]">{images.length} cached</span>
          </div>
        </div>
      </div>
    </div>
  );
}
