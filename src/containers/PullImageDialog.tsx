import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Download, HardDrive, Sparkles, LoaderCircle, AlertCircle } from 'lucide-react';

export interface PullImageDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (imageTag: string) => void | Promise<void>;
}

const POPULAR_PRESETS = [
  'postgres:16-alpine',
  'redis:7-alpine',
  'nginx:alpine',
  'node:20-alpine',
  'python:3.11-slim',
  'caddy:alpine',
  'mongo:latest',
  'golang:1.22-alpine',
];

export function PullImageDialog({
  isOpen,
  onClose,
  onSubmit,
}: PullImageDialogProps) {
  const [imageTag, setImageTag] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageTag.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(imageTag.trim());
      setImageTag('');
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : String(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl border border-border/70 bg-card p-0 shadow-2xl overflow-hidden select-none">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
              <HardDrive className="size-4 text-indigo-500" />
              <span>Registry Pull</span>
            </div>
            <DialogTitle className="text-lg font-semibold text-[var(--foreground)] mt-1">
              Pull Remote Image
            </DialogTitle>
          </DialogHeader>

          <div className="px-6 py-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--foreground)]">
                Image Reference & Tag
              </label>
              <input
                type="text"
                placeholder="e.g. postgres:16-alpine or ghcr.io/org/repo:v1"
                value={imageTag}
                onChange={(e) => setImageTag(e.target.value)}
                autoFocus
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            {/* Popular Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                <Sparkles className="size-3 text-amber-500" />
                <span>Popular standard images:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setImageTag(preset)}
                    className="px-2 py-1 rounded-lg border border-[var(--border)] bg-muted/20 hover:bg-muted text-[11px] font-mono text-[var(--foreground)] hover:border-indigo-500/40 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {submitError && (
            <div role="alert" className="mx-6 mb-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <DialogFooter className="px-6 py-3.5 border-t border-[var(--border)] bg-muted/10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-3.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !imageTag.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? <LoaderCircle className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
              <span>{submitting ? 'Pulling…' : 'Pull Image'}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
