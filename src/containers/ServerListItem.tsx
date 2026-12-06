import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { cn } from '@grove/ui';
import { LANGUAGE_LABEL, type ServerLanguage, type ServerRow } from './types';

interface ServerListItemProps {
  row: ServerRow;
  selected: boolean;
  onSelect: (id: string) => void;
}

const LANGUAGE_CHIP: Record<ServerLanguage, string> = {
  python: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  node: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  go: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  rust: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
  ruby: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  java: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  php: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  elixir: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  deno: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
  bun: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  system: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
  other: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
};

export function ServerListItem({ row, selected, onSelect }: ServerListItemProps) {
  const isGrove =
    row.framework === 'llama.cpp' ||
    row.framework === 'mlx-lm' ||
    row.framework === 'mlx-vlm' ||
    row.framework === 'grove-tts' ||
    row.framework === 'grove-stt' ||
    row.framework === 'rapid-mlx' ||
    row.name.startsWith('llama-server') ||
    row.name.startsWith('mlx-') ||
    row.name.startsWith('Grove ');

  const title =
    row.name && row.name !== 'python' && row.name !== 'python3' && row.name !== 'node'
      ? row.name
      : (row.framework ?? row.name);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(row.id)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(row.id);
        }
      }}
      className={cn(
        'group relative flex w-full cursor-pointer flex-col gap-1.5 rounded-md px-3 py-2.5 text-left',
        'border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]',
        selected ? 'bg-[var(--sidebar-accent)]' : 'hover:bg-[var(--sidebar-muted)]'
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'inline-flex h-5 items-center rounded-sm px-1.5 text-[10px] font-medium ',
            LANGUAGE_CHIP[row.language]
          )}
        >
          {LANGUAGE_LABEL[row.language]}
        </span>
        {isGrove && (
          <span className="rounded-sm bg-[var(--accent-muted)] px-1 py-px text-[9px] font-semibold text-[var(--accent-text)]">
            Grove
          </span>
        )}
        <span className="truncate text-[13px] font-medium text-[var(--c-t1)]" title={title}>
          {title}
        </span>
        <span className="ml-auto inline-flex items-center gap-0.5 font-mono text-[10.5px] tabular-nums text-[var(--muted-foreground)]">
          :{row.port}
        </span>
      </div>

      <div className="flex items-center gap-1.5 pl-1 text-[11px] text-[var(--muted-foreground)]">
        {row.source.kind === 'container' ? (
          <span className="truncate">
            container <span className="text-[var(--c-t1)]">{row.source.containerName}</span>
          </span>
        ) : (
          <>
            <Globe size={10} className="opacity-60" />
            <span className="font-mono text-[10.5px]">
              {row.address === '0.0.0.0' || row.address === '::' ? 'localhost' : row.address}
            </span>
            <span className="text-[var(--c-t5)]">·</span>
            <span className="truncate font-mono text-[10.5px]">{row.source.user}</span>
          </>
        )}
        <span className="ml-auto inline-flex items-center gap-0.5 text-[10px] tabular-nums text-[var(--c-t5)]">
          {row.uptime}
        </span>
      </div>

      {row.url && (
        <div className="flex items-center gap-1 pl-1 text-[10.5px] text-[var(--muted-foreground)]">
          <ExternalLink size={9} className="opacity-60" />
          <span className="truncate font-mono">{row.url}</span>
        </div>
      )}
    </div>
  );
}
