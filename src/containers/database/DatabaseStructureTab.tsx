import React from 'react';
import {
  RefreshCw,
  Plus,
  Key,
  Trash2,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { DbColumnInfo } from '../types';
import { getTypeBadgeClass, type NewColumnDef } from './types';

export interface DatabaseStructureTabProps {
  columns: DbColumnInfo[];
  loadingSchema: boolean;
  setNewColDef: (def: NewColumnDef) => void;
  setAddColumnError: (err: string | null) => void;
  setIsAddColumnModalOpen: (open: boolean) => void;
  setColToDrop: (col: DbColumnInfo) => void;
}

export function DatabaseStructureTab({
  columns,
  loadingSchema,
  setNewColDef,
  setAddColumnError,
  setIsAddColumnModalOpen,
  setColToDrop,
}: DatabaseStructureTabProps) {
  return (
            
              <div className="flex h-full min-h-0 flex-1 flex-col overflow-auto p-6">
                <div className="mb-3 flex shrink-0 items-center justify-between">
                  <h4 className="text-[13px] font-semibold text-[var(--c-t1)]">
                    Columns Definition ({columns.length})
                  </h4>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => {
                      setNewColDef({ name: '', dataType: 'text', isPrimaryKey: false, isNullable: true, defaultValue: '' });
                      setAddColumnError(null);
                      setIsAddColumnModalOpen(true);
                    }}
                    className="h-7 gap-1 text-[11.5px] bg-[var(--accent)] text-white hover:opacity-90"
                  >
                    <Plus size={12} /> Add Column
                  </Button>
                </div>

                {loadingSchema ? (
                  <div className="flex flex-1 items-center justify-center text-[12px] text-[var(--muted-foreground)]">
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Loading columns...
                  </div>
                ) : columns.length === 0 ? (
                  <p className="text-[12px] text-[var(--muted-foreground)]">No schema info available.</p>
                ) : (
                  <div className="rounded-lg border border-border/70 bg-card overflow-auto">
                    <table className="w-full min-w-full border-collapse text-left text-[12px]">
                      <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--sidebar-muted)]/80 font-medium text-[var(--muted-foreground)]">
                        <tr>
                          <th className="w-12 px-4 py-2.5 text-center text-[11px]">#</th>
                          <th className="px-4 py-2.5">Name</th>
                          <th className="px-4 py-2.5">Type</th>
                          <th className="px-4 py-2.5">Key</th>
                          <th className="px-4 py-2.5">Nullable</th>
                          <th className="px-4 py-2.5">Default Value</th>
                          <th className="w-16 px-4 py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)] font-mono text-[11.5px]">
                        {columns.map((col) => (
                          <tr key={col.name} className="hover:bg-[var(--sidebar-muted)]/40 group">
                            <td className="px-4 py-2.5 text-center text-[10.5px] text-[var(--muted-foreground)]">
                              {col.ordinalPosition}
                            </td>
                            <td className="px-4 py-2.5 font-bold text-[var(--c-t1)]">
                              {col.name}
                            </td>
                            <td className="px-4 py-2.5">
                              <span
                                className={cn(
                                  'inline-flex items-center rounded border px-2 py-0.5 text-[10.5px] font-medium',
                                  getTypeBadgeClass(col.dataType)
                                )}
                              >
                                {col.dataType}
                              </span>
                            </td>
                            <td className="px-4 py-2.5">
                              {col.isPrimaryKey ? (
                                <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                  <Key size={10} /> PK
                                </span>
                              ) : (
                                <span className="text-[var(--c-t5)]">—</span>
                              )}
                            </td>
                            <td className="px-4 py-2.5">
                              {col.isNullable ? (
                                <span className="text-zinc-500 text-[11px]">YES</span>
                              ) : (
                                <span className="font-semibold text-rose-600 dark:text-rose-400 text-[11px]">
                                  NO
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 text-[var(--muted-foreground)]">
                              {col.defaultValue ?? <span className="text-[var(--c-t5)]">—</span>}
                            </td>
                            <td className="px-4 py-2 text-right">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setColToDrop(col)}
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-[var(--muted-foreground)] hover:text-rose-500"
                                title="Drop column"
                              >
                                <Trash2 size={11} />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>



  );
}
