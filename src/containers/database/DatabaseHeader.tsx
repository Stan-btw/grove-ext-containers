import React from 'react';
import {
  Database,
  Plus,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { DbInfo, DbTableSummary } from '../types';

export interface DatabaseHeaderProps {
  dbInfo: DbInfo;
  databases: string[];
  selectedDb: string;
  setSelectedDb: (db: string) => void;
  setNewDbName: (name: string) => void;
  setCreateDbError: (err: string | null) => void;
  setIsCreateDbModalOpen: (open: boolean) => void;
  copyConnectionUri: () => void;
  copiedUri: boolean;
  initDb: () => Promise<void>;
  loadTables: (db: string, selectTableName?: string) => Promise<void>;
  selectedTable: DbTableSummary | null;
  loadTableData: (table: DbTableSummary, offset?: number, limit?: number) => Promise<void>;
  pageOffset: number;
  pageSize: number;
  loadTableSchema: (table: DbTableSummary) => Promise<void>;
  loadingTables: boolean;
  loadingData: boolean;
}

export function DatabaseHeader({
  dbInfo,
  databases,
  selectedDb,
  setSelectedDb,
  setNewDbName,
  setCreateDbError,
  setIsCreateDbModalOpen,
  copyConnectionUri,
  copiedUri,
  initDb,
  loadTables,
  selectedTable,
  loadTableData,
  pageOffset,
  pageSize,
  loadTableSchema,
  loadingTables,
  loadingData,
}: DatabaseHeaderProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--card)]/40 px-6 py-2.5 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--sidebar-muted)] px-2.5 py-1 text-[11px] font-medium">
            <Database size={13} className="text-[var(--accent-text)]" />
            <span className="capitalize font-semibold text-[var(--c-t1)]">
              {dbInfo.engine}
            </span>
            {dbInfo.version && (
              <span className="text-[10px] text-[var(--muted-foreground)] border-l border-[var(--border)] pl-1.5">
                {dbInfo.version.split(' on ')[0].replace('PostgreSQL ', 'v')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[var(--muted-foreground)]">Database:</span>
            {databases.length > 1 ? (
              <select
                value={selectedDb}
                onChange={(e) => setSelectedDb(e.target.value)}
                className="h-7 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 text-[11.5px] font-medium text-[var(--c-t1)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              >
                {databases.map((db) => (
                  <option key={db} value={db}>
                    {db}
                  </option>
                ))}
              </select>
            ) : (
              <span className="rounded-md border border-[var(--border)] bg-[var(--sidebar-muted)]/60 px-2.5 py-1 font-mono text-[11px] text-[var(--c-t1)]">
                db: <span className="font-semibold">{selectedDb || dbInfo.defaultDatabase}</span>
              </span>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setNewDbName('');
                setCreateDbError(null);
                setIsCreateDbModalOpen(true);
              }}
              className="h-7 px-2 text-[11px] gap-1 text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
              title="Create new database"
            >
              <Plus size={11} /> New DB
            </Button>
          </div>

          {dbInfo.port && (
            <span className="rounded-md border border-[var(--border)] bg-[var(--sidebar-muted)]/60 px-2.5 py-1 font-mono text-[11px] text-[var(--muted-foreground)]">
              :{dbInfo.hostPort ?? dbInfo.port}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {dbInfo.connectionUri && (
            <Button
              size="sm"
              variant="outline"
              onClick={copyConnectionUri}
              className="h-7 gap-1.5 text-[11.5px] font-mono text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
              title="Copy connection URI"
            >
              {copiedUri ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
              {copiedUri ? 'URI Copied' : 'Copy URI'}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              void initDb();
              if (selectedDb) void loadTables(selectedDb);
              if (selectedTable) {
                void loadTableData(selectedTable, pageOffset, pageSize);
                void loadTableSchema(selectedTable);
              }
            }}
            className="h-7 px-2 text-[11.5px] text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
            title="Refresh database"
          >
            <RefreshCw size={12} className={cn((loadingTables || loadingData) && 'animate-spin')} />
          </Button>
        </div>
      </div>
  );
}
