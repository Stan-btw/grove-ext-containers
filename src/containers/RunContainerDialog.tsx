import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { cn } from '@grove/ui';
import type { ContainerImage } from './types';
import { Box, Play, HardDrive, Network, Plus, X, LoaderCircle, AlertCircle } from 'lucide-react';

export interface RunContainerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    image: string;
    hostPort?: number;
    containerPort?: number;
    env?: string[];
    command?: string;
  }) => void | Promise<void>;
  images: ContainerImage[];
  defaultImage?: string;
}

export function RunContainerDialog({
  isOpen,
  onClose,
  onSubmit,
  images,
  defaultImage = '',
}: RunContainerDialogProps) {
  const [name, setName] = useState('');
  const [selectedImage, setSelectedImage] = useState(defaultImage);
  const [customImage, setCustomImage] = useState('');
  const [hostPort, setHostPort] = useState('8080');
  const [containerPort, setContainerPort] = useState('80');
  const [envKey, setEnvKey] = useState('');
  const [envValue, setEnvValue] = useState('');
  const [envList, setEnvList] = useState<string[]>([]);
  const [command, setCommand] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setSelectedImage(defaultImage || (images.length > 0 ? images[0].reference : ''));
      setCustomImage('');
      setEnvList([]);
      setSubmitError(null);
    }
  }, [isOpen, defaultImage, images]);

  const handleAddEnv = () => {
    if (!envKey.trim()) return;
    setEnvList((prev) => [...prev, `${envKey.trim()}=${envValue.trim()}`]);
    setEnvKey('');
    setEnvValue('');
  };

  const handleRemoveEnv = (index: number) => {
    setEnvList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const finalImage = customImage.trim() || selectedImage;
    if (!finalImage) return;

    const host = hostPort.trim() ? Number(hostPort) : undefined;
    const container = containerPort.trim() ? Number(containerPort) : undefined;
    if ((host === undefined) !== (container === undefined)) {
      setSubmitError('Enter both ports, or leave both blank.');
      return;
    }
    if ([host, container].some((port) => port !== undefined && (!Number.isInteger(port) || port < 1 || port > 65535))) {
      setSubmitError('Ports must be whole numbers between 1 and 65535.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        name: name.trim() || `container-${Math.random().toString(36).slice(2, 7)}`,
        image: finalImage,
        hostPort: host,
        containerPort: container,
        env: envList.length > 0 ? envList : undefined,
        command: command.trim() || undefined,
      });
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : String(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-2xl border border-border/70 bg-card p-0 shadow-2xl overflow-hidden select-none">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
              <Box className="size-4 text-[var(--primary)]" />
              <span>Container Engine</span>
            </div>
            <DialogTitle className="text-lg font-semibold text-[var(--foreground)] mt-1">
              Run New Container
            </DialogTitle>
          </DialogHeader>

          {/* Body Fields */}
          <div className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* Container Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--foreground)]">
                Container Name
              </label>
              <input
                type="text"
                placeholder="e.g. web-app-dev"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] font-mono"
              />
            </div>

            {/* Image Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--foreground)]">
                Image Reference
              </label>

              {images.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Pick from cached images:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                    {images.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => {
                          setSelectedImage(img.reference);
                          setCustomImage('');
                        }}
                        className={cn(
                          'flex items-center gap-2 p-2 rounded-xl border text-left text-xs transition-colors cursor-pointer',
                          selectedImage === img.reference && !customImage
                            ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)] font-medium'
                            : 'border-[var(--border)] bg-muted/10 text-[var(--foreground)] hover:bg-muted/20'
                        )}
                      >
                        <HardDrive className="size-3.5 shrink-0" />
                        <span className="truncate font-mono text-[11px]">{img.reference}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-1">
                <input
                  type="text"
                  placeholder="Or enter custom image: tag (e.g. redis:alpine, node:20)"
                  value={customImage}
                  onChange={(e) => setCustomImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] font-mono"
                />
              </div>
            </div>

            {/* Ports */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                <Network className="size-3.5 text-[var(--muted-foreground)]" />
                <span>Port Forwarding (Host → Container)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={65535}
                  step={1}
                  placeholder="Host Port (e.g. 8080)"
                  value={hostPort}
                  onChange={(e) => setHostPort(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] font-mono"
                />
                <span className="text-xs text-[var(--muted-foreground)]">→</span>
                <input
                  type="number"
                  min={1}
                  max={65535}
                  step={1}
                  placeholder="Container Port (e.g. 80)"
                  value={containerPort}
                  onChange={(e) => setContainerPort(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] font-mono"
                />
              </div>
            </div>

            {/* Environment Variables */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--foreground)]">
                Environment Variables
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="KEY"
                  value={envKey}
                  onChange={(e) => setEnvKey(e.target.value)}
                  className="w-1/3 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] font-mono"
                />
                <span>=</span>
                <input
                  type="text"
                  placeholder="VALUE"
                  value={envValue}
                  onChange={(e) => setEnvValue(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddEnv}
                  className="p-1.5 rounded-lg bg-muted text-[var(--foreground)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)] transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>

              {envList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {envList.map((env, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-muted text-[10px] font-mono text-[var(--foreground)]"
                    >
                      <span>{env}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEnv(i)}
                        className="text-[var(--muted-foreground)] hover:text-red-400 cursor-pointer"
                      >
                        <X className="size-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Command */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--foreground)]">
                Command / Entrypoint (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. npm start or python server.py"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-muted/20 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] font-mono"
              />
            </div>
          </div>

          {submitError && (
            <div role="alert" className="mx-6 mb-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Footer */}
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
              disabled={submitting || (!customImage.trim() && !selectedImage)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? <LoaderCircle className="size-3.5 animate-spin" /> : <Play className="size-3.5 fill-current" />}
              <span>{submitting ? 'Starting…' : 'Run Container'}</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
