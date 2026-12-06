import React from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Layers,
  AlertTriangle,
  Database,
  Save,
  Key,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { Input } from '@grove/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../ui/dialog';
import { cn } from '@grove/ui';
import type { DbTableSummary, DbColumnInfo } from '../types';
import {
  COMMON_SQL_TYPES,
  getTypeBadgeClass,
  type ColumnFormState,
  type NewColumnDef,
} from './types';

export interface DatabaseModalsProps {
  isRowModalOpen: boolean;
  setIsRowModalOpen: (open: boolean) => void;
  rowModalMode: 'insert' | 'edit';
  selectedTable: DbTableSummary | null;
  columns: DbColumnInfo[];
  rowFormData: Record<string, ColumnFormState>;
  setRowFormData: React.Dispatch<React.SetStateAction<Record<string, ColumnFormState>>>;
  rowModalError: string | null;
  savingRow: boolean;
  handleSaveRow: () => Promise<void>;

  rowToDelete: Record<string, unknown> | null;
  setRowToDelete: (row: Record<string, unknown> | null) => void;
  deletingRow: boolean;
  handleConfirmDelete: () => Promise<void>;

  isCreateTableModalOpen: boolean;
  setIsCreateTableModalOpen: (open: boolean) => void;
  newTableName: string;
  setNewTableName: (name: string) => void;
  newTableSchema: string;
  setNewTableSchema: (schema: string) => void;
  newTableColumns: NewColumnDef[];
  setNewTableColumns: React.Dispatch<React.SetStateAction<NewColumnDef[]>>;
  createTableError: string | null;
  creatingTable: boolean;
  handleCreateTable: () => Promise<void>;

  isAddColumnModalOpen: boolean;
  setIsAddColumnModalOpen: (open: boolean) => void;
  newColDef: NewColumnDef;
  setNewColDef: React.Dispatch<React.SetStateAction<NewColumnDef>>;
  addColumnError: string | null;
  addingColumn: boolean;
  handleAddColumn: () => Promise<void>;

  colToDrop: DbColumnInfo | null;
  setColToDrop: (col: DbColumnInfo | null) => void;
  droppingColumn: boolean;
  handleDropColumn: () => Promise<void>;

  isRenameTableModalOpen: boolean;
  setIsRenameTableModalOpen: (open: boolean) => void;
  renameTargetName: string;
  setRenameTargetName: (name: string) => void;
  renamingTable: boolean;
  handleRenameTable: () => Promise<void>;

  tableToDrop: DbTableSummary | null;
  setTableToDrop: (table: DbTableSummary | null) => void;
  droppingTable: boolean;
  handleDropTable: () => Promise<void>;

  tableToTruncate: DbTableSummary | null;
  setTableToTruncate: (table: DbTableSummary | null) => void;
  handleTruncateTable: () => Promise<void>;

  isCreateDbModalOpen: boolean;
  setIsCreateDbModalOpen: (open: boolean) => void;
  newDbName: string;
  setNewDbName: (name: string) => void;
  createDbError: string | null;
  creatingDb: boolean;
  handleCreateDatabase: () => Promise<void>;
}

export function DatabaseModals(props: DatabaseModalsProps) {
  const {
    isRowModalOpen,
    setIsRowModalOpen,
    rowModalMode,
    selectedTable,
    columns,
    rowFormData,
    setRowFormData,
    rowModalError,
    savingRow,
    handleSaveRow,
    rowToDelete,
    setRowToDelete,
    deletingRow,
    handleConfirmDelete,
    isCreateTableModalOpen,
    setIsCreateTableModalOpen,
    newTableName,
    setNewTableName,
    newTableSchema,
    setNewTableSchema,
    newTableColumns,
    setNewTableColumns,
    createTableError,
    creatingTable,
    handleCreateTable,
    isAddColumnModalOpen,
    setIsAddColumnModalOpen,
    newColDef,
    setNewColDef,
    addColumnError,
    addingColumn,
    handleAddColumn,
    colToDrop,
    setColToDrop,
    droppingColumn,
    handleDropColumn,
    isRenameTableModalOpen,
    setIsRenameTableModalOpen,
    renameTargetName,
    setRenameTargetName,
    renamingTable,
    handleRenameTable,
    tableToDrop,
    setTableToDrop,
    droppingTable,
    handleDropTable,
    tableToTruncate,
    setTableToTruncate,
    handleTruncateTable,
    isCreateDbModalOpen,
    setIsCreateDbModalOpen,
    newDbName,
    setNewDbName,
    createDbError,
    creatingDb,
    handleCreateDatabase,
  } = props;

  return (
    <>
      <Dialog open={isRowModalOpen} onOpenChange={setIsRowModalOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px]">
              {rowModalMode === 'insert' ? (
                <>
                  <Plus size={16} className="text-[var(--accent-text)]" /> Add New Entry
                </>
              ) : (
                <>
                  <Edit2 size={16} className="text-[var(--accent-text)]" /> Edit Entry
                </>
              )}
              {selectedTable && (
                <span className="text-[12px] font-normal text-[var(--muted-foreground)]">
                  in {selectedTable.schema}.{selectedTable.name}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>

          {rowModalError && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11.5px] text-rose-600 dark:text-rose-400">
              {rowModalError}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto pr-1 py-1 space-y-3">
            {columns.map((col) => {
              const form = rowFormData[col.name] || { value: '', isNull: false, useDefault: false };
              const typeLower = col.dataType.toLowerCase();
              const isBoolean = typeLower.includes('bool');

              return (
                <div
                  key={col.name}
                  className="rounded-lg border border-border/70 bg-card/40 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[12px] font-semibold text-[var(--c-t1)]">
                        {col.name}
                      </span>
                      <span
                        className={cn(
                          'rounded border px-1.5 py-0.2 font-mono text-[9.5px]',
                          getTypeBadgeClass(col.dataType)
                        )}
                      >
                        {col.dataType}
                      </span>
                      {col.isPrimaryKey && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/10 px-1 py-0.2 text-[9px] font-bold text-amber-600 dark:text-amber-400 border border-amber-500/30">
                          <Key size={9} /> PK
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-[var(--muted-foreground)]">
                      {col.defaultValue !== null && col.defaultValue !== undefined && rowModalMode === 'insert' && (
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.useDefault}
                            onChange={(e) =>
                              setRowFormData((prev) => ({
                                ...prev,
                                [col.name]: {
                                  ...form,
                                  useDefault: e.target.checked,
                                },
                              }))
                            }
                            className="rounded border-[var(--border)]"
                          />
                          <span>Default ({col.defaultValue})</span>
                        </label>
                      )}

                      {col.isNullable && !form.useDefault && (
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.isNull}
                            onChange={(e) =>
                              setRowFormData((prev) => ({
                                ...prev,
                                [col.name]: {
                                  ...form,
                                  isNull: e.target.checked,
                                },
                              }))
                            }
                            className="rounded border-[var(--border)]"
                          />
                          <span>NULL</span>
                        </label>
                      )}
                    </div>
                  </div>

                  {!form.useDefault && !form.isNull && (
                    <div>
                      {isBoolean ? (
                        <select
                          value={form.value}
                          onChange={(e) =>
                            setRowFormData((prev) => ({
                              ...prev,
                              [col.name]: { ...form, value: e.target.value },
                            }))
                          }
                          className="h-8 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 text-[12px] text-[var(--c-t1)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                        >
                          <option value="true">true</option>
                          <option value="false">false</option>
                        </select>
                      ) : typeLower.includes('json') || typeLower.includes('text') ? (
                        <textarea
                          value={form.value}
                          onChange={(e) =>
                            setRowFormData((prev) => ({
                              ...prev,
                              [col.name]: { ...form, value: e.target.value },
                            }))
                          }
                          rows={typeLower.includes('json') ? 3 : 2}
                          placeholder={`Enter ${col.name}...`}
                          className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] p-2 font-mono text-[12px] text-[var(--c-t1)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                        />
                      ) : (
                        <Input
                          value={form.value}
                          onChange={(e) =>
                            setRowFormData((prev) => ({
                              ...prev,
                              [col.name]: { ...form, value: e.target.value },
                            }))
                          }
                          placeholder={`Enter ${col.name}...`}
                          className="h-8 font-mono text-[12px] bg-[var(--background)]"
                        />
                      )}
                    </div>
                  )}

                  {form.useDefault && (
                    <div className="font-mono text-[11px] text-[var(--muted-foreground)] italic">
                      Will use default value: {col.defaultValue}
                    </div>
                  )}

                  {form.isNull && !form.useDefault && (
                    <div className="font-mono text-[11px] text-[var(--muted-foreground)] italic">
                      Value will be set to NULL
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={savingRow}
              onClick={() => setIsRowModalOpen(false)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={savingRow}
              onClick={() => void handleSaveRow()}
              className="h-8 gap-1.5 text-[12px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              <Save size={13} className={cn(savingRow && 'animate-spin')} />
              {savingRow ? 'Saving...' : rowModalMode === 'insert' ? 'Insert Entry' : 'Update Entry'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rowToDelete !== null} onOpenChange={(open) => !open && setRowToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-[15px]">
              <Trash2 size={16} /> Delete Row
            </DialogTitle>
          </DialogHeader>

          <p className="text-[12.5px] text-[var(--muted-foreground)] leading-relaxed">
            Are you sure you want to delete this entry from{' '}
            <strong className="text-[var(--c-t1)]">
              {selectedTable?.schema}.{selectedTable?.name}
            </strong>
            ? This action cannot be undone.
          </p>

          {rowToDelete && (
            <div className="rounded-md border border-[var(--border)] bg-[var(--sidebar-muted)] p-3 font-mono text-[11px] max-h-36 overflow-auto">
              <pre>{JSON.stringify(rowToDelete, null, 2)}</pre>
            </div>
          )}

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={deletingRow}
              onClick={() => setRowToDelete(null)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={deletingRow}
              onClick={() => void handleConfirmDelete()}
              className="h-8 gap-1.5 text-[12px]"
            >
              <Trash2 size={13} className={cn(deletingRow && 'animate-spin')} />
              {deletingRow ? 'Deleting...' : 'Delete Row'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateTableModalOpen} onOpenChange={setIsCreateTableModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px]">
              <Plus size={16} className="text-[var(--accent-text)]" /> Create New Table
            </DialogTitle>
          </DialogHeader>

          {createTableError && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11.5px] text-rose-600 dark:text-rose-400">
              {createTableError}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto pr-1 py-1 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
                  Table Name *
                </label>
                <Input
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="e.g. products, orders..."
                  className="mt-1 h-8 font-mono text-[12px] bg-[var(--background)]"
                />
              </div>
              <div>
                <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
                  Schema
                </label>
                <Input
                  value={newTableSchema}
                  onChange={(e) => setNewTableSchema(e.target.value)}
                  placeholder="public"
                  className="mt-1 h-8 font-mono text-[12px] bg-[var(--background)]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-semibold text-[var(--c-t1)]">
                  Columns Definition ({newTableColumns.length})
                </label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setNewTableColumns((prev) => [
                      ...prev,
                      { name: '', dataType: 'text', isPrimaryKey: false, isNullable: true, defaultValue: '' },
                    ])
                  }
                  className="h-6 text-[11px] gap-1"
                >
                  <Plus size={10} /> Add Column
                </Button>
              </div>

              <div className="rounded-lg border border-border/70 bg-card/40 divide-y divide-[var(--border)] overflow-hidden">
                {newTableColumns.map((col, idx) => (
                  <div key={idx} className="p-2.5 flex items-center gap-2">
                    <Input
                      value={col.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewTableColumns((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, name: val } : c))
                        );
                      }}
                      placeholder="column_name"
                      className="h-7 font-mono text-[11.5px] flex-1 bg-[var(--background)]"
                    />

                    <select
                      value={col.dataType}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewTableColumns((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, dataType: val } : c))
                        );
                      }}
                      className="h-7 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 font-mono text-[11px] text-[var(--c-t1)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    >
                      {COMMON_SQL_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    <Input
                      value={col.defaultValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewTableColumns((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, defaultValue: val } : c))
                        );
                      }}
                      placeholder="Default (e.g. now())"
                      className="h-7 font-mono text-[11px] w-36 bg-[var(--background)]"
                    />

                    <label className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)] cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={col.isPrimaryKey}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setNewTableColumns((prev) =>
                            prev.map((c, i) =>
                              i === idx ? { ...c, isPrimaryKey: val, isNullable: val ? false : c.isNullable } : c
                            )
                          );
                        }}
                      />
                      <span>PK</span>
                    </label>

                    <label className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)] cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={col.isNullable}
                        disabled={col.isPrimaryKey}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setNewTableColumns((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, isNullable: val } : c))
                          );
                        }}
                      />
                      <span>Null</span>
                    </label>

                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={newTableColumns.length === 1}
                      onClick={() =>
                        setNewTableColumns((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="h-6 w-6 p-0 text-[var(--muted-foreground)] hover:text-rose-500 shrink-0"
                    >
                      <Trash2 size={11} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={creatingTable}
              onClick={() => setIsCreateTableModalOpen(false)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={creatingTable || !newTableName.trim()}
              onClick={() => void handleCreateTable()}
              className="h-8 gap-1.5 text-[12px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              <Save size={13} className={cn(creatingTable && 'animate-spin')} />
              {creatingTable ? 'Creating...' : 'Create Table'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddColumnModalOpen} onOpenChange={setIsAddColumnModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px]">
              <Plus size={16} className="text-[var(--accent-text)]" /> Add Column to {selectedTable?.name}
            </DialogTitle>
          </DialogHeader>

          {addColumnError && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11.5px] text-rose-600 dark:text-rose-400">
              {addColumnError}
            </div>
          )}

          <div className="space-y-3 py-1">
            <div>
              <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
                Column Name *
              </label>
              <Input
                value={newColDef.name}
                onChange={(e) => setNewColDef((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. status, bio, count..."
                className="mt-1 h-8 font-mono text-[12px] bg-[var(--background)]"
              />
            </div>

            <div>
              <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
                Data Type
              </label>
              <select
                value={newColDef.dataType}
                onChange={(e) => setNewColDef((prev) => ({ ...prev, dataType: e.target.value }))}
                className="mt-1 h-8 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 font-mono text-[12px] text-[var(--c-t1)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              >
                {COMMON_SQL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
                Default Value (optional)
              </label>
              <Input
                value={newColDef.defaultValue}
                onChange={(e) => setNewColDef((prev) => ({ ...prev, defaultValue: e.target.value }))}
                placeholder="e.g. 'active', now(), 0..."
                className="mt-1 h-8 font-mono text-[12px] bg-[var(--background)]"
              />
            </div>

            <label className="flex items-center gap-2 text-[12px] text-[var(--c-t1)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={newColDef.isNullable}
                onChange={(e) => setNewColDef((prev) => ({ ...prev, isNullable: e.target.checked }))}
                className="rounded border-[var(--border)]"
              />
              <span>Allow NULL values (Nullable)</span>
            </label>
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={addingColumn}
              onClick={() => setIsAddColumnModalOpen(false)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={addingColumn || !newColDef.name.trim()}
              onClick={() => void handleAddColumn()}
              className="h-8 gap-1.5 text-[12px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              <Save size={13} className={cn(addingColumn && 'animate-spin')} />
              {addingColumn ? 'Adding...' : 'Add Column'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={colToDrop !== null} onOpenChange={(open) => !open && setColToDrop(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-[15px]">
              <Trash2 size={16} /> Drop Column
            </DialogTitle>
          </DialogHeader>

          <p className="text-[12.5px] text-[var(--muted-foreground)] leading-relaxed">
            Are you sure you want to drop column{' '}
            <strong className="text-[var(--c-t1)] font-mono">
              {colToDrop?.name}
            </strong>{' '}
            from <strong className="text-[var(--c-t1)]">{selectedTable?.name}</strong>? All data stored in this column will be permanently deleted.
          </p>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={droppingColumn}
              onClick={() => setColToDrop(null)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={droppingColumn}
              onClick={() => void handleDropColumn()}
              className="h-8 gap-1.5 text-[12px]"
            >
              <Trash2 size={13} className={cn(droppingColumn && 'animate-spin')} />
              {droppingColumn ? 'Dropping...' : 'Drop Column'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRenameTableModalOpen} onOpenChange={setIsRenameTableModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px]">
              <Edit2 size={16} className="text-[var(--accent-text)]" /> Rename Table
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 py-1">
            <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
              New Table Name *
            </label>
            <Input
              value={renameTargetName}
              onChange={(e) => setRenameTargetName(e.target.value)}
              placeholder="new_table_name"
              className="h-8 font-mono text-[12px] bg-[var(--background)]"
            />
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={renamingTable}
              onClick={() => setIsRenameTableModalOpen(false)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={renamingTable || !renameTargetName.trim()}
              onClick={() => void handleRenameTable()}
              className="h-8 gap-1.5 text-[12px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              <Save size={13} className={cn(renamingTable && 'animate-spin')} />
              {renamingTable ? 'Renaming...' : 'Rename Table'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={tableToDrop !== null} onOpenChange={(open) => !open && setTableToDrop(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-[15px]">
              <AlertTriangle size={16} /> Drop Table
            </DialogTitle>
          </DialogHeader>

          <p className="text-[12.5px] text-[var(--muted-foreground)] leading-relaxed">
            Are you sure you want to completely DROP table{' '}
            <strong className="text-[var(--c-t1)] font-mono">
              {tableToDrop?.schema}.{tableToDrop?.name}
            </strong>
            ? This will permanently delete the table schema and all its records.
          </p>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={droppingTable}
              onClick={() => setTableToDrop(null)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={droppingTable}
              onClick={() => void handleDropTable()}
              className="h-8 gap-1.5 text-[12px]"
            >
              <Trash2 size={13} className={cn(droppingTable && 'animate-spin')} />
              {droppingTable ? 'Dropping...' : 'Drop Table'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={tableToTruncate !== null} onOpenChange={(open) => !open && setTableToTruncate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-[15px]">
              <AlertTriangle size={16} /> Truncate Table Data
            </DialogTitle>
          </DialogHeader>

          <p className="text-[12.5px] text-[var(--muted-foreground)] leading-relaxed">
            Are you sure you want to TRUNCATE all records in{' '}
            <strong className="text-[var(--c-t1)] font-mono">
              {tableToTruncate?.schema}.{tableToTruncate?.name}
            </strong>
            ? The table structure will remain, but all data rows will be deleted.
          </p>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={droppingTable}
              onClick={() => setTableToTruncate(null)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={droppingTable}
              onClick={() => void handleTruncateTable()}
              className="h-8 gap-1.5 text-[12px] bg-amber-600 hover:bg-amber-700 text-white"
            >
              {droppingTable ? 'Truncating...' : 'Truncate Data'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDbModalOpen} onOpenChange={setIsCreateDbModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[15px]">
              <Plus size={16} className="text-[var(--accent-text)]" /> Create New Database
            </DialogTitle>
          </DialogHeader>

          {createDbError && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11.5px] text-rose-600 dark:text-rose-400">
              {createDbError}
            </div>
          )}

          <div className="space-y-2 py-1">
            <label className="text-[11.5px] font-semibold text-[var(--c-t1)]">
              Database Name *
            </label>
            <Input
              value={newDbName}
              onChange={(e) => setNewDbName(e.target.value)}
              placeholder="e.g. test_db, analytics..."
              className="h-8 font-mono text-[12px] bg-[var(--background)]"
            />
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={creatingDb}
              onClick={() => setIsCreateDbModalOpen(false)}
              className="h-8 text-[12px]"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={creatingDb || !newDbName.trim()}
              onClick={() => void handleCreateDatabase()}
              className="h-8 gap-1.5 text-[12px] bg-[var(--accent)] text-white hover:opacity-90"
            >
              <Save size={13} className={cn(creatingDb && 'animate-spin')} />
              {creatingDb ? 'Creating...' : 'Create Database'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
