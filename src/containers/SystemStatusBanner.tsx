import React from 'react';
import { Power, AlertCircle, Loader2, Download, ExternalLink } from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { ContainerSystemState } from './types';

interface SystemStatusBannerProps {
  state: ContainerSystemState;
  onStart: () => void;
  onInstall?: () => void;
}

export function SystemStatusBanner({ state, onStart, onInstall }: SystemStatusBannerProps) {
  if (state.kind === 'running') return null;

  const variant: 'info' | 'warning' | 'error' =
    state.kind === 'error' ? 'error' : state.kind === 'not-installed' ? 'warning' : 'info';

  return (
    <div
      role="status"
      className={cn(
        'mx-8 mt-6 flex items-start gap-3 rounded-[var(--r-md)] border px-4 py-3 text-[12.5px]',
        variant === 'info' && 'border-sky-500/20 bg-sky-500/5 text-sky-700 dark:text-sky-300',
        variant === 'warning' && 'border-amber-500/30 bg-amber-500/8 text-amber-700 dark:text-amber-300',
        variant === 'error' && 'border-rose-500/30 bg-rose-500/8 text-rose-700 dark:text-rose-300'
      )}
    >
      <span className="mt-0.5 shrink-0">
        {state.kind === 'starting' ? (
          <Loader2 size={14} className="animate-spin" />
        ) : state.kind === 'error' ? (
          <AlertCircle size={14} />
        ) : state.kind === 'not-installed' ? (
          <Download size={14} />
        ) : (
          <Power size={14} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          {state.kind === 'not-installed' && "Apple's `container` CLI isn't installed."}
          {state.kind === 'stopped' && 'The container system is stopped.'}
          {state.kind === 'starting' && 'Starting the container system…'}
          {state.kind === 'error' && 'The container system hit an error.'}
          {state.kind === 'unknown' && "Couldn't reach the container system."}
        </p>
        <p className="mt-0.5 text-[11.5px] opacity-80">
          {state.kind === 'not-installed' &&
            'Install it with `brew install --cask container`, then run `container system start`.'}
          {state.kind === 'stopped' && 'Container commands need the system service running.'}
          {state.kind === 'starting' && 'This usually takes a few seconds.'}
          {state.kind === 'error' && (state.message || 'Check `container system start` in Terminal.')}
          {state.kind === 'unknown' && 'The view is showing cached data.'}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {state.kind === 'not-installed' && onInstall && (
          <Button
            size="sm"
            variant="outline"
            onClick={onInstall}
            className="h-7 gap-1.5 text-[11.5px]"
          >
            <Download size={11} /> Install
          </Button>
        )}
        {state.kind === 'not-installed' && (
          <a
            href="https://github.com/apple/container"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 text-[11.5px] text-[var(--c-t1)] hover:bg-[var(--sidebar-accent)]"
          >
            <ExternalLink size={10} /> Docs
          </a>
        )}
        {state.kind === 'stopped' && (
          <Button
            size="sm"
            variant="default"
            onClick={onStart}
            className="h-7 gap-1.5 text-[11.5px]"
          >
            <Power size={11} /> Start
          </Button>
        )}
      </div>
    </div>
  );
}
