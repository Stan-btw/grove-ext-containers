import React from 'react';
import { cn } from '@grove/ui';
import { formatBytes, shortId } from './types';
import type { ContainerImage } from './types';
import {
  HardDrive,
  Play,
  Trash2,
  Layers,
  Cpu,
  Calendar,
  Download,
  Plus,
  Hash,
} from 'lucide-react';

export interface ContainersImagesViewProps {
  images: ContainerImage[];
  onSelectImage: (img: ContainerImage) => void;
  onRunImage: (img: ContainerImage) => void;
  onPullImage: () => void;
  searchQuery?: string;
  className?: string;
}

export function ContainersImagesView({
  images,
  onSelectImage,
  onRunImage,
  onPullImage,
  searchQuery = '',
  className,
}: ContainersImagesViewProps) {
  const q = searchQuery.toLowerCase().trim();
  const filtered = images.filter(
    (img) =>
      !q ||
      img.reference.toLowerCase().includes(q) ||
      img.tag.toLowerCase().includes(q) ||
      img.shortId.toLowerCase().includes(q)
  );

  const totalBytes = filtered.reduce((acc, img) => acc + img.size, 0);

  return (
    <div className={cn('space-y-4 select-none pb-12', className)}>
      {/* Header Info Bar */}
      <div className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--foreground)]">
            Cached Container Images
          </span>
          <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
            {filtered.length} images · {formatBytes(totalBytes)} total
          </span>
        </div>

        <button
          type="button"
          onClick={onPullImage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 transition-all shadow-xs cursor-pointer"
        >
          <Download className="size-3.5" />
          <span>Pull Image</span>
        </button>
      </div>

      {/* Grid of Image Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((img) => (
          <div
            key={img.id}
            onClick={() => onSelectImage(img)}
            className="group flex flex-col justify-between p-4 rounded-2xl border border-border/70 bg-card hover:border-[var(--primary)]/40 transition-all cursor-pointer space-y-3 shadow-2xs"
          >
            {/* Top row */}
            <div className="flex items-start justify-between gap-2">
              <div className="size-10 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0">
                <HardDrive className="size-5" />
              </div>

              <div className="flex items-center gap-1">
                {img.inUseBy > 0 ? (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                    {img.inUseBy} active
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-[var(--muted-foreground)]">
                    idle
                  </span>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="space-y-1 min-w-0">
              <div
                className="text-xs font-bold text-[var(--foreground)] truncate group-hover:text-[var(--primary)] transition-colors font-mono"
                title={img.reference}
              >
                {img.reference}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[var(--muted-foreground)] font-mono">
                <span>{shortId(img.id, 8)}</span>
                <span>·</span>
                <span>{formatBytes(img.size)}</span>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">
              <span>{img.os}/{img.arch || 'arm64'}</span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRunImage(img);
                }}
                className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-colors cursor-pointer"
                title="Run container from this image"
              >
                <Play className="size-3" />
                <span>Run</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-xs text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-2xl">
          {searchQuery ? 'No images match search query' : 'No images cached'}
        </div>
      )}
    </div>
  );
}
