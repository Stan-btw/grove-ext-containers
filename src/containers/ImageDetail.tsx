import React from 'react';
import { Hash, Calendar, HardDrive, Cpu, Trash2, Play } from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import { formatBytes } from './types';
import type { ContainerImage } from './types';

interface ImageDetailProps {
  image: ContainerImage;
  onRun: (image: ContainerImage) => void;
  onRemove: (image: ContainerImage) => void;
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-1.5 text-[12px]">
      <span className="w-28 shrink-0 text-[var(--muted-foreground)]">{label}</span>
      <span className={cn('min-w-0 flex-1 text-[var(--c-t1)]', mono && 'font-mono text-[11.5px]')}>
        {value}
      </span>
    </div>
  );
}

export function ImageDetail({ image, onRun, onRemove }: ImageDetailProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-start gap-3 border-b border-[var(--border)] px-8 pb-4 pt-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[20px] font-semibold tracking-tight text-[var(--c-t1)]">
            {image.reference}
          </h1>
          <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <Hash size={11} className="opacity-60" />
              <span className="font-mono">{image.shortId}</span>
            </span>
            <span className="text-[var(--c-t5)]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <HardDrive size={11} className="opacity-60" />
              {formatBytes(image.size)}
            </span>
            <span className="text-[var(--c-t5)]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu size={11} className="opacity-60" />
              {image.os}/{image.arch}
            </span>
            <span className="text-[var(--c-t5)]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={11} className="opacity-60" />
              {new Date(image.createdAt).toLocaleDateString()}
            </span>
            {image.built && (
              <span className="rounded-sm bg-[var(--accent-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-text)]">
                Built locally
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="default"
            onClick={() => onRun(image)}
            title="Run a container from this image"
            className="h-7 gap-1.5 text-[12px]"
          >
            <Play size={11} /> Run
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onRemove(image)}
            disabled
            aria-label="Remove image (not available yet)"
            className="h-7 gap-1.5 text-[12px] text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
          >
            <Trash2 size={11} />
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-8">
        <section className="max-w-2xl rounded-[var(--r-lg)] border border-border/70 bg-card p-4">
          <h3 className="mb-3 text-[11px] font-semibold text-[var(--muted-foreground)]">
            Reference
          </h3>
          <Row label="Repository" value={image.reference.split(':')[0]} mono />
          <Row label="Tag" value={<span className="font-mono">{image.tag}</span>} />
          <Row label="Image ID" value={image.id} mono />
          <Row label="Short ID" value={image.shortId} mono />
          <Row label="Digest" value={image.id} mono />
          <Row label="Created" value={new Date(image.createdAt).toLocaleString()} />
          <Row label="Virtual size" value={formatBytes(image.size)} />
          <Row label="OS / arch" value={`${image.os} · ${image.arch}`} />
          <Row
            label="In use by"
            value={`${image.inUseBy} container${image.inUseBy === 1 ? '' : 's'}`}
          />
          <Row label="Source" value={image.built ? 'Built locally' : 'Pulled from registry'} />
        </section>
      </div>
    </div>
  );
}
