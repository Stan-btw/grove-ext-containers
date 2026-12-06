import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@grove/ui';
import { X, Maximize2, Minimize2, MoreVertical } from 'lucide-react';

export interface SlideOverDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  breadcrumbs?: string;
  children: React.ReactNode;
  width?: string;
  className?: string;
}

export function SlideOverDrawer({
  isOpen,
  onClose,
  title,
  breadcrumbs = 'Details',
  children,
  width = 'max-w-2xl w-full',
  className,
}: SlideOverDrawerProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  // Close on Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop dimming */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 dark:bg-black/65 backdrop-blur-[2px] transition-opacity"
          />

          {/* Drawer container */}
          <div className="fixed inset-y-0 right-0 flex max-w-full pl-0 sm:pl-10 pointer-events-none">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className={cn(
                'pointer-events-auto relative flex flex-col bg-[var(--card)] shadow-2xl border-l border-[var(--border)]',
                isExpanded ? 'w-screen max-w-5xl' : width,
                className
              )}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0 bg-[var(--card)]">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)]">
                  <span>{breadcrumbs}</span>
                </div>

                <div className="flex items-center gap-1.5 text-[var(--c-t3)]">
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? 'Collapse' : 'Expand'}
                    className="p-1.5 rounded-md hover:bg-[var(--c-hover)] hover:text-[var(--foreground)] transition-colors"
                  >
                    {isExpanded ? (
                      <Minimize2 className="size-4" />
                    ) : (
                      <Maximize2 className="size-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="More actions"
                    className="p-1.5 rounded-md hover:bg-[var(--c-hover)] hover:text-[var(--foreground)] transition-colors"
                  >
                    <MoreVertical className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    title="Close"
                    className="p-1.5 rounded-md hover:bg-[var(--c-hover)] hover:text-[var(--foreground)] transition-colors ml-1"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                {title && (
                  <div>
                    {typeof title === 'string' ? (
                      <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
                        {title}
                      </h2>
                    ) : (
                      title
                    )}
                  </div>
                )}
                {children}
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
