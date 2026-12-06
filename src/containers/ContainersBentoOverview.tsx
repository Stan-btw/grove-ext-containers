import React from 'react';
import {
  Box,
  Play,
  Square,
  RotateCw,
  HardDrive,
  Network,
  CircleDot,
  ExternalLink,
  Plus,
  Download,
  Terminal,
  Activity,
  ChevronRight,
  ShieldCheck,
  Server as ServerIcon,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Badge } from '@grove/ui';
import { cn } from '@grove/ui';
import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  Server as ServerType,
} from './types';
import { shortId } from './types';

export interface ContainersBentoOverviewProps {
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
}

export function ContainersBentoOverview({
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
}: ContainersBentoOverviewProps) {
  const running = containers.filter((c) => c.status === 'running');
  const stopped = containers.filter((c) => c.status !== 'running');

  const systemLabel =
    system.kind === 'running'
      ? 'Engine Active'
      : system.kind === 'starting'
      ? 'Engine Starting…'
      : system.kind === 'not-installed'
      ? 'Engine Unavailable'
      : 'Engine Stopped';

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 min-h-0 bg-background text-foreground select-none">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ── Top Header Bar ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/80 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20 shadow-xs">
                <Box className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-foreground">
                    Containers & Services
                  </h1>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] font-medium border',
                      system.kind === 'running'
                        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                        : 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                    )}
                  >
                    <CircleDot
                      size={9}
                      className={cn(
                        'mr-1',
                        system.kind === 'running' ? 'text-emerald-500 animate-pulse' : 'text-amber-500'
                      )}
                    />
                    {systemLabel}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Containerized application stacks, host port listeners & image repository
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {system.kind !== 'running' && onSystemStart && (
              <button
                type="button"
                onClick={onSystemStart}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
              >
                <Play className="size-3.5" />
                <span>Start Engine</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRunNew}
              disabled
              title="Run container creation"
              className="flex items-center gap-1.5 rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted opacity-60 cursor-not-allowed"
            >
              <Plus className="size-3.5" />
              <span>Run Container</span>
            </button>
          </div>
        </div>

        {/* ── Telemetry Summary Strip ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-border/80 bg-card/70 backdrop-blur-sm p-3.5 shadow-xs transition-all hover:border-emerald-500/40">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5">
              <span className="text-xs font-medium">Running Stacks</span>
              <Play className="size-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground">{running.length}</div>
            <div className="text-[11px] text-muted-foreground truncate mt-0.5">
              {containers.length} Total Containers
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/70 backdrop-blur-sm p-3.5 shadow-xs transition-all hover:border-blue-500/40">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5">
              <span className="text-xs font-medium">Stopped / Inactive</span>
              <Square className="size-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground">{stopped.length}</div>
            <div className="text-[11px] text-muted-foreground truncate mt-0.5">
              Dormant instances
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/70 backdrop-blur-sm p-3.5 shadow-xs transition-all hover:border-indigo-500/40">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5">
              <span className="text-xs font-medium">Local Images</span>
              <HardDrive className="size-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground">{images.length}</div>
            <div className="text-[11px] text-muted-foreground truncate mt-0.5">
              Cached registries
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/70 backdrop-blur-sm p-3.5 shadow-xs transition-all hover:border-violet-500/40">
            <div className="flex items-center justify-between text-muted-foreground mb-1.5">
              <span className="text-xs font-medium">Listening Services</span>
              <Network className="size-4 text-violet-500" />
            </div>
            <div className="text-2xl font-bold font-mono text-foreground">{servers.length}</div>
            <div className="text-[11px] text-muted-foreground truncate mt-0.5">
              Active TCP ports
            </div>
          </div>
        </div>

        {/* ── Bento Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {/* Card 1: Active Container Stacks (Span 8) */}
          <Card className="lg:col-span-8 flex flex-col justify-between border-border/80 bg-card/70 backdrop-blur-sm shadow-sm transition-all hover:border-blue-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                  <Box className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Container Instances</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Orchestrated local container processes
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                {containers.length} containers
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3 pt-1 flex-1 flex flex-col justify-between">
              {containers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-2.5 border border-dashed border-border/70 rounded-2xl bg-muted/20">
                  <Box className="size-9 text-muted-foreground/60" />
                  <div className="text-sm font-semibold text-foreground">No containers present</div>
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Start a container via the CLI or your development stack to monitor logs and metrics.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {containers.map((container) => {
                    const isRunning = container.status === 'running';
                    return (
                      <div
                        key={container.id}
                        onClick={() => onSelectContainer(container.id)}
                        className="group flex items-center justify-between rounded-xl border border-border/60 bg-muted/25 p-3 transition-all hover:bg-muted/50 hover:border-blue-500/30 cursor-pointer shadow-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={cn(
                              'flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm font-mono',
                              isRunning
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'bg-muted border-border text-muted-foreground'
                            )}
                          >
                            <span className={cn('size-2 rounded-full', isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500')} />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-foreground truncate group-hover:text-blue-400 transition-colors">
                                {container.name}
                              </span>
                              <span className="text-[10px] font-mono text-muted-foreground">
                                {shortId(container.id, 8)}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted-foreground font-mono truncate">
                              {container.image} · {container.ports.length ? `${container.ports.map((p) => p.host ? `${p.host}:${p.container}` : p.container).join(', ')}` : 'No ports'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isRunning && onAction && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAction('restart', container.id);
                              }}
                              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                              title="Restart container"
                            >
                              <RotateCw className="size-3.5" />
                            </button>
                          )}

                          <Badge
                            variant="secondary"
                            className={cn(
                              'text-[9px] font-mono px-1.5 py-0',
                              isRunning ? 'text-emerald-400 bg-emerald-500/10' : 'text-muted-foreground'
                            )}
                          >
                            {container.status}
                          </Badge>

                          <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-muted-foreground">
                <span>Select any container to inspect live logs & parameters</span>
                <span className="font-mono text-[11px]">{running.length} Active</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Quick Actions & Operations (Span 4) */}
          <Card className="lg:col-span-4 flex flex-col justify-between border-border/80 bg-card/70 backdrop-blur-sm shadow-sm transition-all hover:border-primary/30">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                  <Terminal className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Stack Operations</CardTitle>
                  <p className="text-xs text-muted-foreground">Quick management triggers</p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5 pt-1 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onRunNew}
                  disabled
                  className="w-full flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 text-xs font-medium text-foreground opacity-60 cursor-not-allowed"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                      <Plus className="size-3.5" />
                    </div>
                    <span>Run New Container</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">CLI</span>
                </button>

                <button
                  type="button"
                  onClick={onPullImage}
                  disabled
                  className="w-full flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 text-xs font-medium text-foreground opacity-60 cursor-not-allowed"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      <Download className="size-3.5" />
                    </div>
                    <span>Pull Remote Image</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">Registry</span>
                </button>

                <button
                  type="button"
                  onClick={onScanServers}
                  className="w-full flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 text-xs font-medium text-foreground transition-all hover:bg-muted hover:border-border cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                      <Network className="size-3.5" />
                    </div>
                    <span>Rescan Local TCP Ports</span>
                  </div>
                  <RotateCw className="size-3.5 text-muted-foreground group-hover:rotate-45 transition-transform" />
                </button>
              </div>

              <div className="pt-2 border-t border-border/40 text-[11px] text-muted-foreground flex items-center justify-between">
                <span>Daemon Virtualization</span>
                <span className="font-mono text-emerald-400">Apple VM</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Listening Services & Port Map (Span 6) */}
          <Card className="lg:col-span-6 flex flex-col justify-between border-border/80 bg-card/70 backdrop-blur-sm shadow-sm transition-all hover:border-violet-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500">
                  <Network className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Listening Services & Ports</CardTitle>
                  <p className="text-xs text-muted-foreground">Active TCP servers on localhost</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                {servers.length} listening
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3 pt-1 flex-1 flex flex-col justify-between">
              {servers.length === 0 ? (
                <div className="py-7 text-center rounded-xl border border-dashed border-border bg-muted/10 text-xs text-muted-foreground">
                  No active TCP servers detected on localhost.
                </div>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {servers.slice(0, 5).map((server) => (
                    <div
                      key={server.id}
                      onClick={() => onSelectServer(server.id)}
                      className="group flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-all hover:bg-muted/50 hover:border-border cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-card border border-border/50 text-xs font-mono text-violet-400">
                          {server.port}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-foreground truncate group-hover:text-violet-400 transition-colors">
                            {server.name}
                          </div>
                          <div className="text-[10px] text-muted-foreground font-mono truncate">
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
                          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors p-1"
                          title="Open URL"
                        >
                          <ExternalLink className="size-3" />
                        </a>
                        <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground flex justify-between">
                <span>Local dev servers indexed</span>
                <span className="font-mono text-[11px]">{servers.length} services</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Local Container Images (Span 6) */}
          <Card className="lg:col-span-6 flex flex-col justify-between border-border/80 bg-card/70 backdrop-blur-sm shadow-sm transition-all hover:border-indigo-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                  <HardDrive className="size-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Image Repository</CardTitle>
                  <p className="text-xs text-muted-foreground">Cached container images</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">
                {images.length} images
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3 pt-1 flex-1 flex flex-col justify-between">
              {images.length === 0 ? (
                <div className="py-7 text-center rounded-xl border border-dashed border-border bg-muted/10 text-xs text-muted-foreground">
                  No local images cached.
                </div>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {images.slice(0, 5).map((image) => (
                    <div
                      key={image.id}
                      onClick={() => onSelectImage(image.id)}
                      className="group flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-all hover:bg-muted/50 hover:border-border cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-foreground truncate group-hover:text-indigo-400 transition-colors font-mono">
                          {image.reference}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono truncate">
                          {shortId(image.id, 12)} · {image.size} · {image.arch || 'arm64'}
                        </div>
                      </div>

                      <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground flex justify-between">
                <span>Cached layers ready for fast spawn</span>
                <span className="font-mono text-[11px]">{images.length} cached</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
