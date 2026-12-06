import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Trash2, Download, Search, FolderOpen } from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { LogLine, LogLineStream, Server } from './types';

interface LogsViewProps {
  containerId?: string;
  server?: Server;
  /** When true, the live tail is paused. */
  initialPaused?: boolean;
}

const TAIL = 250;
const MAX_BUFFER = 2000;
const POLL_MS = 2500;

const STREAM_COLOR: Record<LogLineStream, string> = {
  stdout: 'text-[var(--c-t1)]',
  stderr: 'text-rose-500/90',
  system: 'text-sky-500/90',
};

export function LogsView({ containerId, server, initialPaused = false }: LogsViewProps) {
  const [lines, setLines] = useState<LogLine[]>([]);
  const [paused, setPaused] = useState(initialPaused);
  const [filter, setFilter] = useState('');
  const [follow, setFollow] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sourceType, setSourceType] = useState<string | null>(null);
  const [logFilePath, setLogFilePath] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);
  const loadingRef = useRef(false);
  const requestGenerationRef = useRef(0);

  const load = useCallback(
    async (append: boolean) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      const generation = requestGenerationRef.current;
      try {
        let fetched: LogLine[] = [];
        if (server) {
          if (server.source.kind === 'container') {
            fetched = await window.grove.containers.logs(server.source.containerId, TAIL);
            setSourceType('container');
          } else {
            const res = await window.grove.servers.logs(server.source.pid, server.port, TAIL);
            fetched = res.lines;
            setSourceType(res.sourceType);
            setLogFilePath(res.filePath ?? null);
          }
        } else if (containerId) {
          fetched = await window.grove.containers.logs(containerId, TAIL);
          setSourceType('container');
        }

        if (generation !== requestGenerationRef.current) return;
        setError(null);
        setLines((prev) => {
          if (!append || prev.length === 0) return fetched.slice(-MAX_BUFFER);
          const overlap = findOverlap(prev, fetched);
          return [...prev, ...fetched.slice(overlap)].slice(-MAX_BUFFER);
        });
      } catch (e) {
        if (generation === requestGenerationRef.current) {
          setError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (generation === requestGenerationRef.current) {
          loadingRef.current = false;
          setLoading(false);
        }
      }
    },
    [containerId, server]
  );

  useEffect(() => {
    requestGenerationRef.current += 1;
    void load(false);
    return () => {
      requestGenerationRef.current += 1;
      loadingRef.current = false;
    };
  }, [load]);

  // Live tail: poll the CLI window while not paused.
  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => void load(true), POLL_MS);
    return () => clearInterval(t);
  }, [paused, load]);

  // Auto-scroll on new lines unless the user scrolled up.
  useEffect(() => {
    if (!follow) return;
    if (userScrolledRef.current) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, follow]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return lines;
    return lines.filter(
      (l) => l.text.toLowerCase().includes(q) || l.stream.toLowerCase().includes(q)
    );
  }, [lines, filter]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distance < 4;
    userScrolledRef.current = !atBottom;
    if (atBottom) setFollow(true);
    else setFollow(false);
  };

  const handleDownload = () => {
    const text = lines.map(formatLine).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const prefix = server
      ? (server.name || 'server').toLowerCase().replace(/[^a-z0-9_-]/g, '-')
      : (containerId || 'container');
    a.download = `${prefix}-logs.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const emptyHint = error
    ? error
    : paused
      ? 'Log stream paused.'
      : loading
        ? 'Fetching logs…'
        : sourceType === 'none'
          ? 'No logs detected yet for this server process (stdout/stderr might not be redirected).'
          : 'No log lines yet.';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-8 py-2.5">
        <div className="relative flex-1">
          <Search
            size={11}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--c-t5)]"
          />
          <input
            type="text"
            aria-label="Filter logs"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter logs…"
            className={cn(
              'h-7 w-full rounded-md border border-[var(--border)] bg-[var(--background)] pl-7 pr-2 text-[12px] font-mono',
              'placeholder:text-[var(--c-t5)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]'
            )}
          />
        </div>

        {logFilePath && (
          <button
            type="button"
            onClick={() => void window.grove.showInFinder(logFilePath)}
            title={`Reveal in Finder: ${logFilePath}`}
            className="inline-flex items-center gap-1.5 rounded bg-[var(--sidebar-muted)] px-2 py-1 text-[11px] font-mono text-[var(--accent-text)] hover:underline truncate max-w-[260px]"
          >
            <FolderOpen size={11} className="shrink-0" />
            <span className="truncate">{logFilePath.split('/').slice(-2).join('/')}</span>
          </button>
        )}

        {sourceType === 'system' && (
          <span className="inline-flex items-center rounded bg-[var(--sidebar-muted)] px-2 py-1 text-[10.5px] font-medium text-[var(--muted-foreground)]">
            macOS System Log
          </span>
        )}
        <span className="text-[10.5px] tabular-nums text-[var(--muted-foreground)]">
          {filtered.length} {filtered.length === 1 ? 'line' : 'lines'}
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setPaused((p) => !p)}
          className="h-7 gap-1.5 text-[11.5px]"
        >
          {paused ? <Play size={10} /> : <Pause size={10} />}
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleDownload}
          aria-label="Download logs"
          title="Download logs"
          className="h-7 w-7 p-0 text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
        >
          <Download size={11} />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setLines([])}
          aria-label="Clear log buffer"
          title="Clear buffer"
          className="h-7 w-7 p-0 text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
        >
          <Trash2 size={11} />
        </Button>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-auto bg-[var(--sidebar-muted)] px-4 py-3 font-mono text-[11.5px] leading-[1.55]"
      >
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-[12px] text-[var(--muted-foreground)]">{emptyHint}</p>
        ) : (
          filtered.map((l, i) => (
            <div key={i} className="flex gap-3 whitespace-pre-wrap">
              <span className="shrink-0 tabular-nums text-[var(--c-t5)]">{formatTime(l.ts)}</span>
              <span
                className={cn(
                  'shrink-0 select-none text-[9px] font-semibold ',
                  STREAM_COLOR[l.stream]
                )}
              >
                {l.stream}
              </span>
              <span className={cn('min-w-0 break-words', STREAM_COLOR[l.stream])}>{l.text}</span>
            </div>
          ))
        )}
      </div>

      {!follow && filtered.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setFollow(true);
            userScrolledRef.current = false;
            const el = scrollRef.current;
            if (el) el.scrollTop = el.scrollHeight;
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border border-border/70 bg-card px-3 py-1 text-[11px] font-medium text-[var(--c-t1)] shadow-[0_4px_12px_var(--c-shadow-sm)] hover:bg-[var(--sidebar-accent)]"
        >
          ↓ Follow tail
        </button>
      )}
    </div>
  );
}

function findOverlap(previous: LogLine[], next: LogLine[]): number {
  const max = Math.min(previous.length, next.length);
  for (let size = max; size > 0; size -= 1) {
    let matches = true;
    for (let i = 0; i < size; i += 1) {
      const a = previous[previous.length - size + i];
      const b = next[i];
      if (a.stream !== b.stream || a.text !== b.text) {
        matches = false;
        break;
      }
    }
    if (matches) return size;
  }
  return 0;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return (
    d.toLocaleTimeString('en-GB', { hour12: false }) +
    '.' +
    String(d.getMilliseconds()).padStart(3, '0')
  );
}

function formatLine(l: LogLine): string {
  return `${new Date(l.ts).toISOString()} [${l.stream}] ${l.text}`;
}
