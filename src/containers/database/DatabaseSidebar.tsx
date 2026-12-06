import React from 'react';
import {
  Table as TableIcon,
  Search,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  MoreVertical,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { Input } from '@grove/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu';
import { cn } from '@grove/ui';
import type { DbTableSummary } from '../types';
import type { NewColumnDef } from './types';

export interface DatabaseSidebarProps {
  tableSearch: string;
  setTableSearch: (val: string) => void;
  selectedSchema: string;
  setSelectedSchema: (schema: string) => void;
  availableSchemas: string[];
  filteredTables: DbTableSummary[];
  loadingTables: boolean;
  selectedTable: DbTableSummary | null;
  setSelectedTable: (table: DbTableSummary) => void;
  setNewTableName: (name: string) => void;
  setCreateTableError: (err: string | null) => void;
  setNewTableColumns: React.Dispatch<React.SetStateAction<NewColumnDef[]>>;
  setIsCreateTableModalOpen: (open: boolean) => void;
  setRenameTargetName: (name: string) => void;
  setIsRenameTableModalOpen: (open: boolean) => void;
  setTableToTruncate: (table: DbTableSummary) => void;
  setTableToDrop: (table: DbTableSummary) => void;
}

export function DatabaseSidebar({
  tableSearch,
  setTableSearch,
  selectedSchema,
  setSelectedSchema,
  availableSchemas,
  filteredTables,
  loadingTables,
  selectedTable,
  setSelectedTable,
  setNewTableName,
  setCreateTableError,
  setNewTableColumns,
  setIsCreateTableModalOpen,
  setRenameTargetName,
  setIsRenameTableModalOpen,
  setTableToTruncate,
  setTableToDrop,
}: DatabaseSidebarProps) {
  return (
        <div className="flex w-60 sm:w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)]/20 min-h-0">
          <div className="border-b border-[var(--border)] p-3 space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <Input
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Filter tables..."
                className="h-7 pl-8 pr-2 text-[11.5px] bg-[var(--background)]"
              />
            </div>

            {availableSchemas.length > 2 && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {availableSchemas.map((sch) => (
                  <button
                    key={sch}
                    type="button"
                    onClick={() => setSelectedSchema(sch)}
                    className={cn(
                      'rounded px-1.5 py-0.5 text-[10.5px] font-medium transition-colors',
                      selectedSchema === sch
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--sidebar-muted)] text-[var(--muted-foreground)] hover:text-[var(--c-t1)]'
                    )}
                  >
                    {sch}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-3 py-2 text-[10.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Tables ({filteredTables.length})</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setNewTableName('');
                setCreateTableError(null);
                setNewTableColumns([
                  { name: 'id', dataType: 'uuid', isPrimaryKey: true, isNullable: false, defaultValue: 'gen_random_uuid()' },
                  { name: 'created_at', dataType: 'timestamp', isPrimaryKey: false, isNullable: false, defaultValue: 'now()' },
                ]);
                setIsCreateTableModalOpen(true);
              }}
              className="h-5 px-1.5 text-[10.5px] gap-1 text-[var(--accent-text)] hover:bg-[var(--accent)]/10"
              title="Create new table"
            >
              <Plus size={11} /> Table
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
            {loadingTables ? (
              <div className="flex items-center justify-center py-6 text-[12px] text-[var(--muted-foreground)]">
                <RefreshCw className="mr-2 h-3.5 w-3.5 animate-spin" /> Loading tables...
              </div>
            ) : filteredTables.length === 0 ? (
              <div className="px-2 py-6 text-center text-[11.5px] text-[var(--muted-foreground)] space-y-2">
                <p>No tables found.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsCreateTableModalOpen(true)}
                  className="h-6 text-[11px] gap-1"
                >
                  <Plus size={11} /> Create Table
                </Button>
              </div>
            ) : (
              filteredTables.map((t) => {
                const isSelected =
                  selectedTable?.schema === t.schema && selectedTable?.name === t.name;
                return (
                  <div
                    key={`${t.schema}.${t.name}`}
                    className={cn(
                      'group flex items-center justify-between rounded-md px-2 py-1 text-left text-[12px] transition-colors',
                      isSelected
                        ? 'bg-[var(--accent)]/10 text-[var(--accent-text)] font-medium'
                        : 'text-[var(--c-t1)] hover:bg-[var(--sidebar-muted)]'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTable(t)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <TableIcon
                        size={13}
                        className={cn(
                          'shrink-0',
                          isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--muted-foreground)] opacity-70'
                        )}
                      />
                      <div className="min-w-0 truncate">
                        {t.schema !== 'public' && (
                          <span className="text-[10px] opacity-60 mr-1">{t.schema}.</span>
                        )}
                        <span className="truncate">{t.name}</span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1">
                      {t.approxRows !== undefined && (
                        <span className="shrink-0 rounded bg-[var(--sidebar-muted)] px-1.5 py-0.5 font-mono text-[9.5px] text-[var(--muted-foreground)]">
                          {t.approxRows}
                        </span>
                      )}

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
                          >
                            <MoreVertical size={11} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedTable(t);
                              setRenameTargetName(t.name);
                              setIsRenameTableModalOpen(true);
                            }}
                            className="text-[11.5px] gap-1.5"
                          >
                            <Edit2 size={11} /> Rename Table
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setTableToTruncate(t)}
                            className="text-[11.5px] gap-1.5 text-amber-600 dark:text-amber-400"
                          >
                            <SlidersHorizontal size={11} /> Truncate Data
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setTableToDrop(t)}
                            className="text-[11.5px] gap-1.5 text-rose-600 dark:text-rose-400"
                          >
                            <Trash2 size={11} /> Drop Table
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>


  );
}
