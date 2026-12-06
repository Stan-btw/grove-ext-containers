import React from 'react';
import {
  Activity,
  Cpu,
  HardDrive,
  Network,
  MemoryStick,
  Database,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import { formatBytes, formatUptime, shortId } from './types';
import type { Container } from './types';

interface OverviewViewProps {
  container: Container;
  now: number;
  onSelectTab?: (tab: string) => void;
}

function Card({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'rounded-[var(--r-lg)] border border-border/70 bg-card p-4',
        className
      )}
    >
      <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
        <Icon size={11} />
        {title}
      </h3>
      {children}
    </section>
  );
}

function KeyValue({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3 py-1.5 text-[12px]">
      <span className="w-28 shrink-0 text-[var(--muted-foreground)]">{label}</span>
      <span className={cn('min-w-0 flex-1 text-[var(--c-t1)]', mono && 'font-mono text-[11.5px]')}>
        {value}
      </span>
    </div>
  );
}

function ResourceBar({
  label,
  used,
  total,
  format = formatBytes,
}: {
  label: string;
  used: number;
  total: number;
  format?: (n: number) => string;
}) {
  const percent = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11.5px]">
        <span className="text-[var(--muted-foreground)]">{label}</span>
        <span className="font-mono tabular-nums text-[var(--c-t1)]">
          {format(used)} <span className="text-[var(--c-t5)]">/ {format(total)}</span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--sidebar-muted)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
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

export function OverviewView({ container, now, onSelectTab }: OverviewViewProps) {
  const res = container.resources;
  const isDb = isDbContainer(container);

  return (
    <div className="grid gap-4 p-8">
      {isDb && (
        <div className="flex items-center justify-between rounded-[var(--r-lg)] border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent-text)]">
              <Database size={20} />
            </div>
            <div>
              <h4 className="text-[13px] font-semibold text-[var(--c-t1)]">
                Database Server Active
              </h4>
              <p className="text-[11.5px] text-[var(--muted-foreground)]">
                Tables, schema structure, data rows and SQL console are available in the Database tab.
              </p>
            </div>
          </div>
          {onSelectTab && (
            <Button
              size="sm"
              variant="default"
              onClick={() => onSelectTab('database')}
              className="h-7 gap-1.5 text-[11.5px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              Open Database Explorer <ArrowRight size={11} />
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Configuration" icon={Activity}>
          <KeyValue label="Name" value={container.name} />
          <KeyValue
            label="Image"
            value={<span className="font-mono text-[11.5px]">{container.image}</span>}
          />
          <KeyValue label="Image ID" value={<span className="text-[10.5px]">{shortId(container.imageId, 20)}</span>} mono />
          <KeyValue label="Command" value={container.command ?? '—'} mono />
          <KeyValue label="Working dir" value={container.workingDir ?? '—'} mono />
          <KeyValue label="Hostname" value={container.hostname ?? '—'} mono />
          <KeyValue
            label="OS / arch"
            value={
              <span>
                {container.os} <span className="text-[var(--c-t5)]">·</span> {container.arch}
              </span>
            }
          />
        </Card>

        <Card title="Networking" icon={Network}>
          {container.networks.length === 0 ? (
            <p className="py-2 text-[12px] text-[var(--muted-foreground)]">Not attached to a network.</p>
          ) : (
            container.networks.map((n) => (
              <div key={n.name} className="space-y-1 py-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-[var(--c-t1)]">{n.name}</span>
                  {n.ipAddress && (
                    <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                      {n.ipAddress}
                    </span>
                  )}
                </div>
                {n.gateway && (
                  <div className="text-[10.5px] text-[var(--muted-foreground)]">
                    Gateway: <span className="font-mono">{n.gateway}</span>
                  </div>
                )}
              </div>
            ))
          )}
          {container.ports.length > 0 && (
            <div className="mt-3 space-y-1 border-t border-[var(--border)] pt-3">
              <p className="text-[10px] font-semibold text-[var(--muted-foreground)]">
                Ports
              </p>
              {container.ports.map((p, i) => (
                <div
                  key={`${p.host}-${p.container}-${i}`}
                  className="flex items-center gap-2 font-mono text-[11.5px]"
                >
                  <span className="rounded bg-[var(--sidebar-muted)] px-1.5 py-0.5">
                    {p.host}
                  </span>
                  <span className="text-[var(--c-t5)]">→</span>
                  <span className="rounded bg-[var(--sidebar-muted)] px-1.5 py-0.5">
                    {p.container}
                  </span>
                  <span className="text-[10px] text-[var(--c-t5)]">{p.protocol}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Storage" icon={HardDrive}>
          {container.mounts.length === 0 ? (
            <p className="py-2 text-[12px] text-[var(--muted-foreground)]">No mounts.</p>
          ) : (
            container.mounts.map((m, i) => (
              <div key={i} className="py-1 text-[11.5px]">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-[var(--sidebar-muted)] px-1.5 py-0.5 font-mono text-[10px]">
                    {m.type}
                  </span>
                  {m.readOnly && (
                    <span className="rounded bg-[var(--sidebar-muted)] px-1.5 py-0.5 text-[10px] text-[var(--muted-foreground)]">
                      ro
                    </span>
                  )}
                </div>
                <div className="mt-1 font-mono text-[10.5px] text-[var(--muted-foreground)]">
                  {m.source}
                </div>
                <div className="font-mono text-[10.5px] text-[var(--muted-foreground)]">
                  ↳ {m.destination}
                </div>
              </div>
            ))
          )}
        </Card>

        <Card title="Resources" icon={Cpu}>
          {res ? (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] text-[var(--muted-foreground)]">CPU</span>
                <span className="font-mono text-[13px] tabular-nums text-[var(--c-t1)]">
                  {res.cpuPercent.toFixed(1)}%
                </span>
              </div>
              <ResourceBar
                label="Memory"
                used={res.memoryUsageBytes}
                total={res.memoryLimitBytes}
              />
              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px]">
                <div>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Net RX</p>
                  <p className="font-mono tabular-nums text-[var(--c-t1)]">
                    {formatBytes(res.networkRxBytes)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Net TX</p>
                  <p className="font-mono tabular-nums text-[var(--c-t1)]">
                    {formatBytes(res.networkTxBytes)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Disk read</p>
                  <p className="font-mono tabular-nums text-[var(--c-t1)]">
                    {formatBytes(res.blockReadBytes)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Disk write</p>
                  <p className="font-mono tabular-nums text-[var(--c-t1)]">
                    {formatBytes(res.blockWriteBytes)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="py-2 text-[12px] text-[var(--muted-foreground)]">
              Resource stats only available for running containers.
            </p>
          )}
        </Card>
      </div>

      <Card title="Environment" icon={MemoryStick}>
        {container.env.length === 0 ? (
          <p className="text-[12px] text-[var(--muted-foreground)]">No environment variables.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">
            {container.env.map((e) => {
              const eq = e.indexOf('=');
              const k = eq >= 0 ? e.slice(0, eq) : e;
              const v = eq >= 0 ? e.slice(eq + 1) : '';
              return (
                <div key={k} className="flex gap-2 py-0.5 text-[11.5px]">
                  <span className="font-mono text-[var(--c-t1)]">{k}</span>
                  <span className="text-[var(--c-t5)]">=</span>
                  <span className="truncate font-mono text-[var(--muted-foreground)]" title={v}>
                    {v}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title="Timeline" icon={Activity}>
        <KeyValue label="Created" value={new Date(container.createdAt).toLocaleString()} />
        <KeyValue
          label="Started"
          value={
            container.startedAt ? new Date(container.startedAt).toLocaleString() : '—'
          }
        />
        {container.startedAt && container.status === 'running' && (
          <KeyValue label="Uptime" value={formatUptime(container.startedAt, now)} />
        )}
        {Object.keys(container.labels).length > 0 && (
          <div className="pt-2">
            <p className="mb-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
              Labels
            </p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(container.labels).map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-md border border-[var(--border)] bg-[var(--sidebar-muted)] px-1.5 py-0.5 font-mono text-[10.5px]"
                >
                  {k}={v}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
