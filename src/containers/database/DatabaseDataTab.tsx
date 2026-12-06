import React from 'react';
import {
  Filter,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  Rows3,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { Input } from '@grove/ui';
import { cn } from '@grove/ui';
import type { DbTableSummary, DbColumnInfo, DbQueryResult } from '../types';

export interface DatabaseDataTabProps {
  dataFilter: string;
  setDataFilter: (val: string) => void;
  filteredRows: Record<string, unknown>[];
  tableData: DbQueryResult | null;
  pageOffset: number;
  pageSize: number;
  setPageOffset: React.Dispatch<React.SetStateAction<number>>;
  loadingData: boolean;
  selectedTable: DbTableSummary | null;
  columns: DbColumnInfo[];
  loadTableData: (table: DbTableSummary, offset?: number, limit?: number) => Promise<void>;
  handleOpenInsert: () => void;
  handleOpenEdit: (row: Record<string, unknown>) => void;
  setRowToDelete: (row: Record<string, unknown>) => void;
  copiedCell: string | null;
  copyCellValue: (val: unknown, key: string) => Promise<void>;
}

export function DatabaseDataTab({
  dataFilter,
  setDataFilter,
  filteredRows,
  tableData,
  pageOffset,
  pageSize,
  setPageOffset,
  loadingData,
  selectedTable,
  columns,
  loadTableData,
  handleOpenInsert,
  handleOpenEdit,
  setRowToDelete,
  copiedCell,
  copyCellValue,
}: DatabaseDataTabProps) {
  return (
            
              <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border)]/60 bg-[var(--card)]/10 px-6 py-2 text-[11.5px]">
                  <div className="flex items-center gap-2">
                    <Filter size={12} className="text-[var(--muted-foreground)]" />
                    <Input
                      value={dataFilter}
                      onChange={(e) => setDataFilter(e.target.value)}
                      placeholder="Search in loaded rows..."
                      className="h-6 w-52 text-[11px] bg-[var(--background)]"
                    />
                    {dataFilter && (
                      <span className="text-[10.5px] text-[var(--muted-foreground)]">
                        Showing {filteredRows.length} of {tableData?.rows.length ?? 0}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--muted-foreground)]">
                      Showing {pageOffset + 1}-
                      {Math.min(pageOffset + pageSize, tableData?.total ?? pageOffset + (tableData?.rows.length ?? 0))}
                      {tableData?.total ? ` of ${tableData.total}` : ''}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pageOffset === 0 || loadingData}
                      onClick={() => {
                        const newOff = Math.max(0, pageOffset - pageSize);
                        setPageOffset(newOff);
                        if (selectedTable) void loadTableData(selectedTable, newOff, pageSize);
                      }}
                      className="h-6 px-2 text-[10.5px]"
                    >
                      Prev
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={
                        loadingData ||
                        (tableData?.total !== undefined && pageOffset + pageSize >= tableData.total) ||
                        (tableData?.rows.length ?? 0) < pageSize
                      }
                      onClick={() => {
                        const newOff = pageOffset + pageSize;
                        setPageOffset(newOff);
                        if (selectedTable) void loadTableData(selectedTable, newOff, pageSize);
                      }}
                      className="h-6 px-2 text-[10.5px]"
                    >
                      Next
                    </Button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-auto bg-[var(--background)]">
                  {loadingData ? (
                    <div className="flex h-full items-center justify-center text-[12px] text-[var(--muted-foreground)]">
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Querying table data...
                    </div>
                  ) : !tableData || !tableData.success ? (
                    <div className="p-8 text-center text-rose-500">
                      <AlertCircle className="mx-auto mb-2 h-6 w-6" />
                      <p className="text-[13px] font-medium">Failed to load data</p>
                      <p className="mt-1 font-mono text-[11px] opacity-80">{tableData?.error}</p>
                    </div>
                  ) : filteredRows.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-[var(--muted-foreground)]">
                      <Rows3 size={28} className="mb-2 opacity-40" />
                      <p className="text-[13px] font-medium">Table is empty</p>
                      <p className="text-[11.5px] mb-4">0 rows found in this table.</p>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={handleOpenInsert}
                        className="h-7 gap-1.5 text-[11.5px] bg-[var(--accent)] text-white"
                      >
                        <Plus size={11} /> Add First Entry
                      </Button>
                    </div>
                  ) : (
                    <table className="w-full min-w-full border-collapse text-left font-mono text-[12px]">
                      <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--card)] shadow-sm">
                        <tr>
                          <th className="w-12 px-3 py-2.5 text-center text-[10.5px] font-bold text-[var(--muted-foreground)] border-r border-[var(--border)]/40">
                            #
                          </th>
                          {tableData.columns.map((col) => (
                            <th
                              key={col}
                              className="px-4 py-2.5 font-semibold text-[var(--c-t1)] border-r border-[var(--border)]/40 last:border-r-0 whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                          <th className="w-20 px-3 py-2.5 text-right font-semibold text-[var(--muted-foreground)]">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]/40 bg-[var(--background)]">
                        {filteredRows.map((row, idx) => (
                          <tr
                            key={idx}
                            className="transition-colors hover:bg-[var(--sidebar-muted)]/50 group"
                          >
                            <td className="px-3 py-2 text-center text-[10.5px] text-[var(--muted-foreground)] opacity-60 border-r border-[var(--border)]/30">
                              {pageOffset + idx + 1}
                            </td>
                            {tableData.columns.map((col) => {
                              const cellVal = row[col];
                              const isNull = cellVal === null || cellVal === undefined;
                              const isBool = typeof cellVal === 'boolean';
                              const isObj = typeof cellVal === 'object' && !isNull;
                              const cellKey = `${idx}-${col}`;
                              const isCopied = copiedCell === cellKey;

                              return (
                                <td
                                  key={col}
                                  onClick={() => void copyCellValue(cellVal, cellKey)}
                                  title={isNull ? 'null (click to copy)' : `${String(cellVal)} (click to copy)`}
                                  className="group relative cursor-pointer px-4 py-2 text-[12px] border-r border-[var(--border)]/30 last:border-r-0 max-w-[420px] truncate"
                                >
                                  {isNull ? (
                                    <span className="italic text-[var(--muted-foreground)] opacity-50">
                                      null
                                    </span>
                                  ) : isBool ? (
                                    <span
                                      className={cn(
                                        'inline-flex rounded px-1.5 py-0.5 text-[10.5px] font-medium',
                                        cellVal
                                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                      )}
                                    >
                                      {String(cellVal)}
                                    </span>
                                  ) : isObj ? (
                                    <span className="text-purple-600 dark:text-purple-400 truncate">
                                      {JSON.stringify(cellVal)}
                                    </span>
                                  ) : (
                                    <span className="text-[var(--c-t1)] truncate">
                                      {String(cellVal)}
                                    </span>
                                  )}
                                  {isCopied && (
                                    <span className="absolute right-2 top-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                                      Copied
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                            <td className="px-2 py-1.5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleOpenEdit(row)}
                                  className="h-6 w-6 p-0 text-[var(--muted-foreground)] hover:text-[var(--c-t1)]"
                                  title="Edit row"
                                >
                                  <Edit2 size={11} />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setRowToDelete(row)}
                                  className="h-6 w-6 p-0 text-[var(--muted-foreground)] hover:text-rose-500"
                                  title="Delete row"
                                >
                                  <Trash2 size={11} />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>


  );
}
