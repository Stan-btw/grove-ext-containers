import React, { useMemo, useState } from 'react';
import { Search, Plus, RefreshCw, X, Server } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '../ui/sidebar';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import { ContainerListItem, type ContainerAction } from './ContainerListItem';
import { ServerListItem } from './ServerListItem';
import { toContainerRow, toServerRow } from './types';
import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  Server as ServerType,
} from './types';

type Tab = 'containers' | 'images' | 'servers';

interface ContainersSidebarProps {
  containers: Container[];
  images: ContainerImage[];
  servers: ServerType[];
  system: ContainerSystemState;
  selectedId: string | null;
  onSelectContainer: (id: string) => void;
  onSelectImage: (id: string) => void;
  onSelectServer: (id: string) => void;
  onClearSelection: () => void;
  selectedImageId: string | null;
  selectedServerId: string | null;
  onRefresh: () => void;
  onAction: (action: ContainerAction, id: string) => void;
  onRunNew: () => void;
  onPullImage: () => void;
  onScanServers: () => void;
  loading?: boolean;
}

export function ContainersSidebar({
  containers,
  images,
  servers,
  selectedId,
  onSelectContainer,
  onSelectImage,
  onSelectServer,
  onClearSelection,
  selectedImageId,
  selectedServerId,
  onRefresh,
  onAction,
  onRunNew,
  onPullImage,
  onScanServers,
  loading = false,
}: ContainersSidebarProps) {
  const [tab, setTab] = useState<Tab>('containers');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return containers;
    return containers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.image.toLowerCase().includes(q)
    );
  }, [containers, query]);

  const filteredImages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return images;
    return images.filter((i) => i.reference.toLowerCase().includes(q));
  }, [images, query]);

  const filteredServers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return servers;
    return servers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.framework?.toLowerCase().includes(q) ?? false) ||
        (s.source.kind === 'container'
          ? s.source.containerName.toLowerCase().includes(q) ||
            s.source.containerImage.toLowerCase().includes(q)
          : s.source.command.toLowerCase().includes(q) || s.source.user.toLowerCase().includes(q))
    );
  }, [servers, query]);

  const totalRunning = useMemo(
    () => containers.filter((c) => c.status === 'running').length,
    [containers]
  );

  const actionLabel = tab === 'containers' ? 'Run' : tab === 'images' ? 'Pull' : 'Scan';
  const onPrimaryAction =
    tab === 'containers' ? onRunNew : tab === 'images' ? onPullImage : onScanServers;
  const changeTab = (nextTab: Tab) => {
    setTab(nextTab);
    onClearSelection();
  };
  const placeholder =
    tab === 'containers'
      ? 'Filter containers…'
      : tab === 'images'
        ? 'Filter images…'
        : 'Filter servers…';

  return (
    <Sidebar collapsible="none" className="w-full border-r border-[var(--sidebar-border)] bg-[var(--sidebar-background)]">
      <SidebarHeader className="h-auto flex-col items-stretch gap-3 border-b border-[var(--sidebar-border)] px-3 py-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] font-semibold tracking-tight text-[var(--c-t1)]">
              Containers
            </span>
            <span className="text-[11px] tabular-nums text-[var(--muted-foreground)]">
              {totalRunning}/{containers.length}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Refresh"
              title="Refresh"
              onClick={onRefresh}
              disabled={loading}
              className={cn(
                'inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--muted-foreground)]',
                'transition-colors hover:bg-[var(--sidebar-accent)] hover:text-[var(--c-t1)]',
                loading && 'animate-spin'
              )}
            >
              <RefreshCw size={12} />
            </button>
            <Button
              size="sm"
              variant="default"
              onClick={onPrimaryAction}
              disabled={tab !== 'servers'}
              title={
                tab === 'containers'
                  ? 'Run container is not available yet'
                  : tab === 'images'
                    ? 'Pull image is not available yet'
                    : 'Scan servers'
              }
              className="h-6 gap-1 px-2 text-[11px]"
            >
              <Plus size={11} />
              {actionLabel}
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search
            size={11}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--c-t5)]"
          />
          <input
            type="text"
            aria-label={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className={cn(
              'h-7 w-full rounded-md border border-[var(--border)] bg-[var(--background)] pl-7 pr-7 text-[12px]',
              'placeholder:text-[var(--c-t5)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]'
            )}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--c-t5)] hover:text-[var(--c-t1)]"
            >
              <X size={10} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5">
          <TabButton active={tab === 'containers'} onClick={() => changeTab('containers')}>
            Containers
            <span className="ml-1 tabular-nums text-[10px] text-[var(--muted-foreground)]">
              {containers.length}
            </span>
          </TabButton>
          <TabButton active={tab === 'images'} onClick={() => changeTab('images')}>
            Images
            <span className="ml-1 tabular-nums text-[10px] text-[var(--muted-foreground)]">
              {images.length}
            </span>
          </TabButton>
          <TabButton active={tab === 'servers'} onClick={() => changeTab('servers')}>
            Servers
            <span className="ml-1 tabular-nums text-[10px] text-[var(--muted-foreground)]">
              {servers.length}
            </span>
          </TabButton>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {tab === 'containers' ? (
          <SidebarGroup>
            <SidebarGroupLabel>Running & stopped</SidebarGroupLabel>
            <SidebarGroupContent>
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-[11px] text-[var(--muted-foreground)]">
                  {query ? 'No matches.' : 'No containers yet.'}
                </p>
              ) : (
                <SidebarMenu className="gap-0.5">
                  {filtered.map((c) => {
                    const row = toContainerRow(c);
                    return (
                      <SidebarMenuItem key={c.id}>
                        <ContainerListItem
                          row={row}
                          selected={selectedId === c.id}
                          onSelect={onSelectContainer}
                          onAction={onAction}
                        />
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        ) : tab === 'images' ? (
          <SidebarGroup>
            <SidebarGroupLabel>Local images</SidebarGroupLabel>
            <SidebarGroupContent>
              {filteredImages.length === 0 ? (
                <p className="px-3 py-6 text-center text-[11px] text-[var(--muted-foreground)]">
                  {query ? 'No matches.' : 'No images pulled yet.'}
                </p>
              ) : (
                <SidebarMenu className="gap-0.5">
                  {filteredImages.map((img) => (
                    <SidebarMenuItem key={img.id}>
                      <SidebarMenuButton
                        isActive={selectedImageId === img.id}
                        onClick={() => onSelectImage(img.id)}
                        className="h-auto flex-col items-start gap-0.5 rounded-md px-3 py-2"
                      >
                        <div className="flex w-full items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-medium text-[var(--c-t1)]">
                            {img.reference}
                          </span>
                          {img.built && (
                            <span className="rounded-sm bg-[var(--accent-muted)] px-1 py-px text-[9px] font-medium text-[var(--accent-text)]">
                              local
                            </span>
                          )}
                        </div>
                        <div className="flex w-full items-center gap-1.5 text-[10.5px] text-[var(--muted-foreground)]">
                          <span className="font-mono text-[10px] text-[var(--c-t5)]">
                            {img.shortId}
                          </span>
                          <span className="text-[var(--c-t5)]">·</span>
                          <span>{formatSize(img.size)}</span>
                          {img.inUseBy > 0 && (
                            <>
                              <span className="text-[var(--c-t5)]">·</span>
                              <span>{img.inUseBy} in use</span>
                            </>
                          )}
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        ) : (
          <SidebarGroup>
            <SidebarGroupLabel className="inline-flex items-center gap-1.5">
              <Server size={10} className="opacity-70" /> Listening on TCP
            </SidebarGroupLabel>
            <SidebarGroupContent>
              {filteredServers.length === 0 ? (
                <p className="px-3 py-6 text-center text-[11px] text-[var(--muted-foreground)]">
                  {query ? 'No matches.' : 'No servers listening right now.'}
                </p>
              ) : (
                <SidebarMenu className="gap-0.5">
                  {filteredServers.map((s) => {
                    const row = toServerRow(s);
                    return (
                      <SidebarMenuItem key={s.id}>
                        <ServerListItem
                          row={row}
                          selected={selectedServerId === s.id}
                          onSelect={onSelectServer}
                        />
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-6 flex-1 items-center justify-center rounded-[5px] px-2 text-[11px] font-medium transition-colors',
        active
          ? 'bg-[var(--sidebar-accent)] text-[var(--c-t1)]'
          : 'text-[var(--muted-foreground)] hover:text-[var(--c-t1)]'
      )}
    >
      {children}
    </button>
  );
}

function formatSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}
