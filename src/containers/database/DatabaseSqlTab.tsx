import React from 'react';
import {
  Terminal,
  Play,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { cn } from '@grove/ui';
import type { DbQueryResult, DbTableSummary } from '../types';

export interface DatabaseSqlTabProps {
  selectedDb: string;
  sqlQuery: string;
  setSqlQuery: (q: string) => void;
  executingSql: boolean;
  handleExecuteSql: (override?: string) => Promise<void>;
  selectedTable: DbTableSummary | null;
  queryResult: DbQueryResult | null;
}

export function DatabaseSqlTab({
  selectedDb,
  sqlQuery,
  setSqlQuery,
  executingSql,
  handleExecuteSql,
  selectedTable,
  queryResult,
}: DatabaseSqlTabProps) {
  return (
            
              <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden p-6 gap-4">
                <div className="flex shrink-0 flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Terminal size={14} className="text-[var(--accent-text)]" />
                      <span className="text-[12px] font-semibold text-[var(--c-t1)]">
                        Query Editor ({selectedDb})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        disabled={executingSql || !sqlQuery.trim()}
                        onClick={() => void handleExecuteSql()}
                        className="h-7 gap-1.5 text-[11.5px] bg-[var(--accent)] hover:opacity-90"
                      >
                        <Play size={11} className={cn(executingSql && 'animate-spin')} />
                        {executingSql ? 'Running...' : 'Run Query (⌘↵)'}
                      </Button>
                    </div>
                  </div>

                  <div className="relative rounded-lg border border-border/70 bg-card overflow-hidden">
                    <textarea
                      value={sqlQuery}
                      onChange={(e) => setSqlQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                          e.preventDefault();
                          void handleExecuteSql();
                        }
                      }}
                      rows={3}
                      placeholder="SELECT * FROM table LIMIT 10;"
                      className="w-full resize-y bg-transparent p-3 font-mono text-[12px] text-[var(--c-t1)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                    />
                  </div>

                  {/* Preset buttons */}
                  {selectedTable && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[var(--muted-foreground)]">Presets:</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSqlQuery(
                            `SELECT * FROM "${selectedTable.schema}"."${selectedTable.name}" LIMIT 50;`
                          )
                        }
                        className="rounded border border-[var(--border)] bg-[var(--sidebar-muted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--c-t1)] hover:bg-[var(--sidebar-muted)]/80"
                      >
                        SELECT 50
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSqlQuery(
                            `SELECT count(*) FROM "${selectedTable.schema}"."${selectedTable.name}";`
                          )
                        }
                        className="rounded border border-[var(--border)] bg-[var(--sidebar-muted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--c-t1)] hover:bg-[var(--sidebar-muted)]/80"
                      >
                        COUNT(*)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSqlQuery(
                            `SELECT * FROM "${selectedTable.schema}"."${selectedTable.name}" ORDER BY 1 DESC LIMIT 20;`
                          )
                        }
                        className="rounded border border-[var(--border)] bg-[var(--sidebar-muted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--c-t1)] hover:bg-[var(--sidebar-muted)]/80"
                      >
                        LATEST 20
                      </button>
                    </div>
                  )}
                </div>

                {/* Query Results */}
                <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border/70 bg-card overflow-hidden">
                  <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--sidebar-muted)]/50 px-4 py-2 text-[11.5px]">
                    <span className="font-semibold text-[var(--c-t1)]">Results</span>
                    {queryResult && (
                      <div className="flex items-center gap-3 font-mono text-[10.5px]">
                        <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
                          <Clock size={10} /> {queryResult.executionTimeMs}ms
                        </span>
                        {queryResult.rowCount > 0 && (
                          <span className="text-[var(--accent-text)] font-semibold">
                            {queryResult.rowCount} rows
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[11.5px]">
                    {executingSql ? (
                      <div className="flex h-full items-center justify-center text-[var(--muted-foreground)]">
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Executing query...
                      </div>
                    ) : !queryResult ? (
                      <div className="flex h-full items-center justify-center text-[var(--muted-foreground)]">
                        Press "Run Query" or ⌘+Enter to execute SQL.
                      </div>
                    ) : !queryResult.success ? (
                      <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-rose-600 dark:text-rose-400">
                        <p className="font-semibold">Query Error:</p>
                        <pre className="mt-1 whitespace-pre-wrap text-[11px] font-mono">
                          {queryResult.error}
                        </pre>
                      </div>
                    ) : queryResult.rows.length > 0 && queryResult.columns.length > 0 ? (
                      <table className="w-full min-w-full border-collapse text-left">
                        <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--card)] font-semibold">
                          <tr>
                            {queryResult.columns.map((c) => (
                              <th key={c} className="px-3 py-2 text-[var(--c-t1)] border-r border-[var(--border)]/40 last:border-r-0 whitespace-nowrap">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]/40">
                          {queryResult.rows.map((r, i) => (
                            <tr key={i} className="hover:bg-[var(--sidebar-muted)]/40">
                              {queryResult.columns.map((c) => (
                                <td key={c} className="px-3 py-1.5 text-[var(--c-t1)] border-r border-[var(--border)]/30 last:border-r-0 max-w-[420px] truncate">
                                  {r[c] === null ? (
                                    <span className="italic text-[var(--muted-foreground)] opacity-50">null</span>
                                  ) : typeof r[c] === 'object' ? (
                                    JSON.stringify(r[c])
                                  ) : (
                                    String(r[c])
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="p-3 text-[var(--muted-foreground)]">
                        {queryResult.message || 'Query executed successfully with 0 rows.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>

  );
}
