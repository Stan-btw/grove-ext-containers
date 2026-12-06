import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { cn } from '@grove/ui';
import { useWindowFocusRefresh } from '../ui/useWindowFocusRefresh';
import { SlideOverDrawer } from '../ui/SlideOverDrawer';
import { ContainersOverviewView } from './ContainersOverviewView';
import { ContainersListView } from './ContainersListView';
import { ContainersServicesView } from './ContainersServicesView';
import { ContainersImagesView } from './ContainersImagesView';
import { ContainerDetailDrawer } from './ContainerDetailDrawer';
import { RunContainerDialog } from './RunContainerDialog';
import { PullImageDialog } from './PullImageDialog';
import {
  MOCK_CONTAINERS,
  MOCK_IMAGES,
  MOCK_SERVERS,
  MOCK_SYSTEM,
} from './mockData';
import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  Server as ServerType,
} from './types';
import type { ContainerAction } from './ContainerListItem';
import {
  Search,
  ChevronDown,
  Plus,
  ArrowUpDown,
  RotateCw,
  Check,
  Box,
  CircleDot,
  Download,
} from 'lucide-react';
import { BentoHeader, BentoTabs } from '../ui/bento';

export type ContainerTab = 'overview' | 'containers' | 'services' | 'images' | 'lists';

export interface ContainerManagerPageProps {
  embedded?: boolean;
  defaultDrawerOpen?: boolean;
  defaultTab?: 'overview' | 'containers' | 'services' | 'images' | 'lists' | 'board' | 'timeline';
  className?: string;
}

export function ContainerManagerPage({
  embedded = false,
  defaultDrawerOpen = false,
  defaultTab = 'overview',
  className,
}: ContainerManagerPageProps) {
  const [containers, setContainers] = useState<Container[]>([]);
  const [images, setImages] = useState<ContainerImage[]>([]);
  const [servers, setServers] = useState<ServerType[]>([]);
  const [system, setSystem] = useState<ContainerSystemState>({ kind: 'unknown' });
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Active subtab
  const [activeTab, setActiveTab] = useState<'overview' | 'containers' | 'services' | 'images'>(() => {
    if (defaultTab === 'lists' || defaultTab === 'containers') return 'containers';
    if (defaultTab === 'services') return 'services';
    if (defaultTab === 'images') return 'images';
    return 'overview';
  });

  // Drawer & Selection state
  const [isDrawerOpen, setIsDrawerOpen] = useState(defaultDrawerOpen);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'running' | 'stopped'>('all');
  const [sortMode, setSortMode] = useState<'default' | 'name' | 'cpu' | 'memory' | 'uptime'>('default');

  // Dropdown states
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);

  // Dialog states
  const [isRunDialogOpen, setIsRunDialogOpen] = useState(false);
  const [isPullDialogOpen, setIsPullDialogOpen] = useState(false);
  const [runDialogDefaultImage, setRunDialogDefaultImage] = useState('');

  // Tick uptime timer
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutside = () => {
      setIsStatusMenuOpen(false);
      setIsSortMenuOpen(false);
    };
    if (isStatusMenuOpen || isSortMenuOpen) {
      window.addEventListener('click', handleOutside);
      return () => window.removeEventListener('click', handleOutside);
    }
  }, [isStatusMenuOpen, isSortMenuOpen]);

  // Browser preview gets fixtures only when it has no native bridge. An empty
  // response from the real backend must remain empty (never look like live data).
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const bridge = (window as any).grove;
      if (!bridge?.containers) {
        // Fallback for standalone web dev / preview
        setSystem(MOCK_SYSTEM);
        setContainers(MOCK_CONTAINERS);
        setImages(MOCK_IMAGES);
        setServers(MOCK_SERVERS);
        setLoading(false);
        return;
      }

      const [sys, containersRes, imagesRes, serversRes] = await Promise.all([
        bridge.containers.systemStatus(),
        bridge.containers.list(),
        bridge.containers.images(),
        bridge.servers?.list?.() ?? Promise.resolve([] as ServerType[]),
      ]);

      setSystem(sys || { kind: 'unknown' });
      setContainers(containersRes ?? []);
      setImages(imagesRes ?? []);
      setServers(dedupeServers(serversRes ?? []));
      setActionError(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e));
      setContainers([]);
      setImages([]);
      setServers([]);
      setSystem({ kind: 'unknown' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useWindowFocusRefresh(loadAll);

  // Selected entities
  const selectedContainer = useMemo(
    () => containers.find((c) => c.id === selectedId) ?? null,
    [containers, selectedId]
  );

  const selectedImage = useMemo(
    () => images.find((i) => i.id === selectedImageId) ?? null,
    [images, selectedImageId]
  );

  const selectedServer = useMemo(
    () => servers.find((s) => s.id === selectedServerId) ?? null,
    [servers, selectedServerId]
  );

  const handleSelectContainer = useCallback((c: Container | string) => {
    const id = typeof c === 'string' ? c : c.id;
    setSelectedId(id);
    setSelectedImageId(null);
    setSelectedServerId(null);
    setIsDrawerOpen(true);
  }, []);

  const handleSelectImage = useCallback((img: ContainerImage | string) => {
    const id = typeof img === 'string' ? img : img.id;
    setSelectedImageId(id);
    setSelectedId(null);
    setSelectedServerId(null);
    setIsDrawerOpen(true);
  }, []);

  const handleSelectServer = useCallback((s: ServerType | string) => {
    const id = typeof s === 'string' ? s : s.id;
    setSelectedServerId(id);
    setSelectedId(null);
    setSelectedImageId(null);
    setIsDrawerOpen(true);
  }, []);

  // Filtered & Sorted Containers
  const processedContainers = useMemo(() => {
    let result = [...containers];

    // Status filter
    if (statusFilter === 'running') {
      result = result.filter((c) => c.status === 'running');
    } else if (statusFilter === 'stopped') {
      result = result.filter((c) => c.status !== 'running');
    }

    // Text search
    if (activeTab === 'containers' && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.image.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.ports.some((p) => String(p.host || p.container).includes(q))
      );
    }

    // Sorting
    if (sortMode === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'cpu') {
      result.sort((a, b) => (b.resources?.cpuPercent || 0) - (a.resources?.cpuPercent || 0));
    } else if (sortMode === 'memory') {
      result.sort((a, b) => (b.resources?.memoryUsageBytes || 0) - (a.resources?.memoryUsageBytes || 0));
    } else if (sortMode === 'uptime') {
      result.sort((a, b) => (b.startedAt || '').localeCompare(a.startedAt || ''));
    }

    return result;
  }, [containers, statusFilter, searchQuery, sortMode, activeTab]);

  // Filtered Servers
  const processedServers = useMemo(() => {
    let result = [...servers];
    if (activeTab === 'services' && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.framework && s.framework.toLowerCase().includes(q)) ||
          String(s.port).includes(q) ||
          (s.source.kind === 'process' && String(s.source.pid).includes(q))
      );
    }
    return result;
  }, [servers, searchQuery, activeTab]);

  // ── Actions ──
  const handleAction = useCallback(
    async (action: ContainerAction, id: string) => {
      setContainers((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          switch (action) {
            case 'start':
              return {
                ...c,
                status: 'running',
                state: 'Up just now',
                startedAt: new Date().toISOString(),
              };
            case 'stop':
              return {
                ...c,
                status: 'exited',
                state: 'Exited (0) just now',
              };
            case 'restart':
              return {
                ...c,
                status: 'running',
                state: 'Up just now',
                startedAt: new Date().toISOString(),
              };
            default:
              return c;
          }
        })
      );
      try {
        const bridge = (window as any).grove;
        if (bridge?.containers?.action) {
          await bridge.containers.action(id, action);
        }
      } catch (e) {
        setActionError(e instanceof Error ? e.message : String(e));
      } finally {
        void loadAll();
      }
    },
    [loadAll]
  );

  const handleRemove = useCallback(
    async (id: string) => {
      setContainers((prev) => prev.filter((c) => c.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setIsDrawerOpen(false);
      }
      try {
        const bridge = (window as any).grove;
        if (bridge?.containers?.action) {
          await bridge.containers.action(id, 'rm');
        }
      } catch (e) {
        setActionError(e instanceof Error ? e.message : String(e));
      } finally {
        void loadAll();
      }
    },
    [loadAll, selectedId]
  );

  const handleSystemStart = useCallback(async () => {
    setSystem({ kind: 'starting' });
    try {
      const bridge = (window as any).grove;
      if (bridge?.containers?.systemStart) {
        await bridge.containers.systemStart();
      }
      setSystem({ kind: 'running' });
    } catch (e) {
      setSystem({ kind: 'error', message: e instanceof Error ? e.message : String(e) });
      return;
    }
    void loadAll();
  }, [loadAll]);

  const handleRunSubmit = useCallback(
    async (data: {
      name: string;
      image: string;
      hostPort?: number;
      containerPort?: number;
      env?: string[];
      command?: string;
    }) => {
      const bridge = (window as any).grove;
      if (!bridge?.containers?.run) {
        throw new Error('Container creation is unavailable in this environment.');
      }
      const id = await bridge.containers.run(data);
      await loadAll();
      setSelectedId(id || data.name);
      setSelectedImageId(null);
      setSelectedServerId(null);
      setIsDrawerOpen(true);
    },
    [loadAll]
  );

  const handlePullSubmit = useCallback(async (imageTag: string) => {
    const bridge = (window as any).grove;
    if (!bridge?.containers?.pullImage) {
      throw new Error('Image pulling is unavailable in this environment.');
    }
    await bridge.containers.pullImage(imageTag);
    await loadAll();
  }, [loadAll]);

  const handleOpenRunDialog = (imageRef = '') => {
    setRunDialogDefaultImage(imageRef);
    setIsRunDialogOpen(true);
  };

  const handleStopProcess = useCallback(
    async (pid: number) => {
      setServers((prev) => prev.filter((s) => !(s.source.kind === 'process' && s.source.pid === pid)));
      if (selectedServer && selectedServer.source.kind === 'process' && selectedServer.source.pid === pid) {
        setSelectedServerId(null);
        setIsDrawerOpen(false);
      }
      try {
        await (window as any).grove?.servers?.stop?.(pid);
      } catch (e) {
        setActionError(e instanceof Error ? e.message : String(e));
      } finally {
        void loadAll();
      }
    },
    [loadAll, selectedServer]
  );

  const handleKillProcess = useCallback(
    async (pid: number) => {
      setServers((prev) => prev.filter((s) => !(s.source.kind === 'process' && s.source.pid === pid)));
      if (selectedServer && selectedServer.source.kind === 'process' && selectedServer.source.pid === pid) {
        setSelectedServerId(null);
        setIsDrawerOpen(false);
      }
      try {
        await (window as any).grove?.servers?.kill?.(pid);
      } catch (e) {
        setActionError(e instanceof Error ? e.message : String(e));
      } finally {
        void loadAll();
      }
    },
    [loadAll, selectedServer]
  );

  return (
    <div className={cn('flex flex-col min-w-0 h-full overflow-hidden bg-transparent select-none', className)}>
      {/* ── UNIFIED BENTO HEADER & TABS ── */}
      <header className="pt-4 pb-2 shrink-0 px-5 md:px-8">
        <BentoHeader
          title="Containers & Services"
          badge={
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0',
                  system.kind === 'running'
                    ? 'border-emerald-500/30 text-emerald-500 bg-emerald-500/10'
                    : 'border-amber-500/30 text-amber-500 bg-amber-500/10'
                )}
                title={system.kind === 'error' ? system.message : undefined}
              >
                <CircleDot
                  size={8}
                  className={cn(system.kind === 'running' && 'text-emerald-500 animate-pulse')}
                />
                <span>
                  {system.kind === 'running'
                    ? 'Engine Active'
                    : system.kind === 'starting'
                      ? 'Engine Starting'
                      : system.kind === 'not-installed'
                        ? 'CLI Not Installed'
                        : system.kind === 'error'
                          ? 'Engine Error'
                          : system.kind === 'unknown'
                            ? 'Engine Unknown'
                            : 'Engine Stopped'}
                </span>
              </span>
              {system.kind === 'stopped' && (
                <button
                  type="button"
                  onClick={() => void handleSystemStart()}
                  className="text-[11px] font-medium text-emerald-500 hover:underline cursor-pointer hidden sm:inline-block"
                >
                  Start Engine
                </button>
              )}
            </div>
          }
          subtitle="Local daemon stacks, virtualization engines, listening ports and cached images."
          actions={
            <>
              {activeTab === 'images' ? (
                <button
                  type="button"
                  onClick={() => setIsPullDialogOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-hover transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <Download className="size-3.5 stroke-[2.5]" />
                  <span>Pull Image</span>
                </button>
              ) : activeTab === 'services' ? (
                <button
                  type="button"
                  onClick={() => void loadAll()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-hover transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <RotateCw className={cn('size-3.5', loading && 'animate-spin')} />
                  <span>Rescan Ports</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOpenRunDialog()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-hover transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <Plus className="size-3.5 stroke-[2.5]" />
                  <span>Run Container</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => void loadAll()}
                title="Refresh containers and services"
                className="p-1.5 rounded-xl border border-border/70 bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
              >
                <RotateCw className={cn('size-3.5', loading && 'animate-spin')} />
              </button>
            </>
          }
        />

        <BentoTabs
          activeTab={activeTab}
          onSelect={(t) => {
            setActiveTab(t as any);
            setSearchQuery('');
          }}
          tabs={[
            { id: 'overview', label: 'Overview' },
            {
              id: 'containers',
              label: 'Containers',
              count: containers.filter((c) => c.status === 'running').length,
            },
            { id: 'services', label: 'Services', count: servers.length },
            { id: 'images', label: 'Images', count: images.length },
          ]}
          rightSlot={
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Search Input (Containers, Services, Images) */}
              {activeTab !== 'overview' && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border/70 bg-card text-xs text-[var(--muted-foreground)] flex-1 sm:w-48 sm:flex-initial shadow-2xs min-w-[130px]">
                <Search className="size-3.5 shrink-0" />
                <input
                  type="text"
                  placeholder={
                    activeTab === 'containers'
                      ? 'Search containers…'
                      : activeTab === 'services'
                      ? 'Search services…'
                      : 'Search images…'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[10px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}

            {/* Containers Tab Specific: Status Filter */}
            {activeTab === 'containers' && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsStatusMenuOpen((prev) => !prev);
                    setIsSortMenuOpen(false);
                  }}
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-md border border-border/70 bg-card text-xs font-medium transition-colors shadow-2xs cursor-pointer',
                    statusFilter !== 'all'
                      ? 'text-[var(--primary)] border-[var(--primary)]/50'
                      : 'text-[var(--foreground)] hover:bg-[var(--c-hover)]'
                  )}
                >
                  <span className="text-[var(--muted-foreground)]">Status:</span>
                  <span className="capitalize font-semibold">
                    {statusFilter === 'all'
                      ? 'All'
                      : statusFilter === 'running'
                      ? 'Running'
                      : 'Stopped'}
                  </span>
                  <ChevronDown className="size-3 text-[var(--muted-foreground)]" />
                </button>

                {isStatusMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1 w-32 rounded-xl border border-border/70 bg-card p-1 shadow-lg z-30 text-xs space-y-0.5"
                  >
                    {[
                      { id: 'all', label: 'All Containers' },
                      { id: 'running', label: 'Running' },
                      { id: 'stopped', label: 'Stopped' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(opt.id as any);
                          setIsStatusMenuOpen(false);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors',
                          statusFilter === opt.id
                            ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-semibold'
                            : 'text-[var(--foreground)] hover:bg-muted/40'
                        )}
                      >
                        <span>{opt.label}</span>
                        {statusFilter === opt.id && <Check className="size-3.5 text-[var(--primary)]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Containers Tab Specific: Sort */}
            {activeTab === 'containers' && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsSortMenuOpen((prev) => !prev);
                    setIsStatusMenuOpen(false);
                  }}
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-md border border-border/70 bg-card text-xs font-medium transition-colors shadow-2xs cursor-pointer',
                    sortMode !== 'default'
                      ? 'text-[var(--primary)] border-[var(--primary)]/50'
                      : 'text-[var(--foreground)] hover:bg-[var(--c-hover)]'
                  )}
                >
                  <ArrowUpDown className="size-3 text-[var(--muted-foreground)]" />
                  <span>Sort</span>
                  <ChevronDown className="size-3 text-[var(--muted-foreground)]" />
                </button>

                {isSortMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-border/70 bg-card p-1 shadow-lg z-30 text-xs space-y-0.5"
                  >
                    {[
                      { id: 'default', label: 'Default Order' },
                      { id: 'name', label: 'By Name (A-Z)' },
                      { id: 'cpu', label: 'By CPU Usage' },
                      { id: 'memory', label: 'By Memory' },
                      { id: 'uptime', label: 'By Uptime' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSortMode(opt.id as any);
                          setIsSortMenuOpen(false);
                        }}
                        className={cn(
                          'w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors',
                          sortMode === opt.id
                            ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-semibold'
                            : 'text-[var(--foreground)] hover:bg-muted/40'
                        )}
                      >
                        <span>{opt.label}</span>
                        {sortMode === opt.id && <Check className="size-3.5 text-[var(--primary)]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        }
      />
    </header>

      {/* ── Action Error Notification ── */}
      {actionError && (
        <div
          role="alert"
          className="mx-4 sm:mx-6 lg:mx-8 mb-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400 shrink-0"
        >
          <span className="min-w-0 flex-1">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-[11px] underline opacity-70 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── Main View Area Based on Active Tab ── */}
      <div className="flex-1 overflow-hidden flex flex-col px-4 sm:px-6 lg:px-8">
        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="flex-1 overflow-y-auto pb-12">
            <ContainersOverviewView
              system={system}
              containers={containers}
              images={images}
              servers={servers}
              onSelectContainer={handleSelectContainer}
              onSelectImage={handleSelectImage}
              onSelectServer={handleSelectServer}
              onRunNew={() => handleOpenRunDialog()}
              onPullImage={() => setIsPullDialogOpen(true)}
              onScanServers={() => void loadAll()}
              onSystemStart={() => void handleSystemStart()}
              onAction={(a, id) => void handleAction(a, id)}
            />
          </div>
        )}

        {/* Tab 2: Containers */}
        {activeTab === 'containers' && (
          <div className="flex-1 overflow-y-auto pb-12">
            <ContainersListView
              containers={processedContainers}
              now={now}
              onSelectContainer={handleSelectContainer}
              onAction={(a, id) => void handleAction(a, id)}
              onRemove={(id) => void handleRemove(id)}
              onRunNew={() => handleOpenRunDialog()}
              searchQuery={searchQuery}
            />
          </div>
        )}

        {/* Tab 3: Services */}
        {activeTab === 'services' && (
          <div className="flex-1 overflow-y-auto pb-12">
            <ContainersServicesView
              servers={processedServers}
              onSelectServer={handleSelectServer}
              onScanServers={() => void loadAll()}
              searchQuery={searchQuery}
            />
          </div>
        )}

        {/* Tab 4: Images & Registries */}
        {activeTab === 'images' && (
          <div className="flex-1 overflow-y-auto pb-12">
            <ContainersImagesView
              images={images}
              onSelectImage={handleSelectImage}
              onRunImage={(img) => handleOpenRunDialog(img.reference)}
              onPullImage={() => setIsPullDialogOpen(true)}
              searchQuery={searchQuery}
            />
          </div>
        )}
      </div>

      {/* ── Slide-over Detail Drawer ── */}
      {(selectedContainer || selectedServer || selectedImage) && (
        <SlideOverDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          breadcrumbs={
            selectedContainer
              ? `Container / ${selectedContainer.name}`
              : selectedServer
              ? `Service / ${selectedServer.name}`
              : selectedImage
              ? `Image / ${selectedImage.reference}`
              : 'Details'
          }
        >
          <ContainerDetailDrawer
            container={selectedContainer}
            server={selectedServer}
            image={selectedImage}
            now={now}
            onAction={(a, id) => void handleAction(a, id)}
            onRemove={(id) => void handleRemove(id)}
            onOpenUrl={(url) => window.open(url, '_blank')}
            onRevealBinary={(path) => (window as any).grove?.showInFinder?.(path)}
            onShowInActivityMonitor={() =>
              (window as any).grove?.openUrl?.('file:///System/Applications/Utilities/Activity Monitor.app')
            }
            onStopProcess={(pid) => void handleStopProcess(pid)}
            onKillProcess={(pid) => void handleKillProcess(pid)}
            onJumpToContainer={(cId) => handleSelectContainer(cId)}
            onRunImage={(img) => handleOpenRunDialog(img.reference)}
            onRemoveImage={(img) => setImages((prev) => prev.filter((i) => i.id !== img.id))}
          />
        </SlideOverDrawer>
      )}

      {/* ── Interactive Dialogs ── */}
      <RunContainerDialog
        isOpen={isRunDialogOpen}
        onClose={() => setIsRunDialogOpen(false)}
        onSubmit={handleRunSubmit}
        images={images}
        defaultImage={runDialogDefaultImage}
      />

      <PullImageDialog
        isOpen={isPullDialogOpen}
        onClose={() => setIsPullDialogOpen(false)}
        onSubmit={handlePullSubmit}
      />
    </div>
  );
}

function dedupeServers(servers: ServerType[]): ServerType[] {
  return [...new Map(servers.map((server) => [server.id, server])).values()];
}
