import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Database,
  RefreshCw,
  Layers,
  Rows3,
  Code2,
  Plus,
} from 'lucide-react';
import { Button } from '@grove/ui';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import type {
  Container,
  DbInfo,
  DbTableSummary,
  DbColumnInfo,
  DbQueryResult,
} from './types';
import { DatabaseHeader } from './database/DatabaseHeader';
import { DatabaseSidebar } from './database/DatabaseSidebar';
import { DatabaseDataTab } from './database/DatabaseDataTab';
import { DatabaseStructureTab } from './database/DatabaseStructureTab';
import { DatabaseSqlTab } from './database/DatabaseSqlTab';
import { DatabaseModals } from './database/DatabaseModals';
import {
  formatSqlValue,
  type ColumnFormState,
  type NewColumnDef,
} from './database/types';

interface DatabaseViewProps {
  container: Container;
}

export function DatabaseView({ container }: DatabaseViewProps) {
  const [dbInfo, setDbInfo] = useState<DbInfo | null>(null);
  const [databases, setDatabases] = useState<string[]>([]);
  const [selectedDb, setSelectedDb] = useState<string>('');
  const [tables, setTables] = useState<DbTableSummary[]>([]);
  const [selectedSchema, setSelectedSchema] = useState<string>('all');
  const [selectedTable, setSelectedTable] = useState<DbTableSummary | null>(null);
  const [tableSearch, setTableSearch] = useState<string>('');

  const [mainTab, setMainTab] = useState<'data' | 'structure' | 'sql'>('data');
  const [loadingDb, setLoadingDb] = useState(true);
  const [loadingTables, setLoadingTables] = useState(false);

  // Table Data View State
  const [tableData, setTableData] = useState<DbQueryResult | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [pageOffset, setPageOffset] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(50);
  const [dataFilter, setDataFilter] = useState<string>('');

  // Table Schema State
  const [columns, setColumns] = useState<DbColumnInfo[]>([]);
  const [loadingSchema, setLoadingSchema] = useState(false);

  // SQL Console State
  const [sqlQuery, setSqlQuery] = useState<string>('');
  const [queryResult, setQueryResult] = useState<DbQueryResult | null>(null);
  const [executingSql, setExecutingSql] = useState(false);

  // Row Insert / Edit Modal State
  const [isRowModalOpen, setIsRowModalOpen] = useState(false);
  const [rowModalMode, setRowModalMode] = useState<'insert' | 'edit'>('insert');
  const [editingRowOriginal, setEditingRowOriginal] = useState<Record<string, unknown> | null>(null);
  const [rowFormData, setRowFormData] = useState<Record<string, ColumnFormState>>({});
  const [savingRow, setSavingRow] = useState(false);
  const [rowModalError, setRowModalError] = useState<string | null>(null);

  // Row Delete Confirm State
  const [rowToDelete, setRowToDelete] = useState<Record<string, unknown> | null>(null);
  const [deletingRow, setDeletingRow] = useState(false);

  // Create Table Modal State
  const [isCreateTableModalOpen, setIsCreateTableModalOpen] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableSchema, setNewTableSchema] = useState('public');
  const [newTableColumns, setNewTableColumns] = useState<NewColumnDef[]>([
    { name: 'id', dataType: 'uuid', isPrimaryKey: true, isNullable: false, defaultValue: 'gen_random_uuid()' },
    { name: 'created_at', dataType: 'timestamp', isPrimaryKey: false, isNullable: false, defaultValue: 'now()' },
  ]);
  const [creatingTable, setCreatingTable] = useState(false);
  const [createTableError, setCreateTableError] = useState<string | null>(null);

  // Add Column Modal State
  const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);
  const [newColDef, setNewColDef] = useState<NewColumnDef>({
    name: '',
    dataType: 'text',
    isPrimaryKey: false,
    isNullable: true,
    defaultValue: '',
  });
  const [addingColumn, setAddingColumn] = useState(false);
  const [addColumnError, setAddColumnError] = useState<string | null>(null);

  // Drop Column Modal State
  const [colToDrop, setColToDrop] = useState<DbColumnInfo | null>(null);
  const [droppingColumn, setDroppingColumn] = useState(false);

  // Rename Table Modal State
  const [isRenameTableModalOpen, setIsRenameTableModalOpen] = useState(false);
  const [renameTargetName, setRenameTargetName] = useState('');
  const [renamingTable, setRenamingTable] = useState(false);

  // Drop / Truncate Table State
  const [tableToDrop, setTableToDrop] = useState<DbTableSummary | null>(null);
  const [tableToTruncate, setTableToTruncate] = useState<DbTableSummary | null>(null);
  const [droppingTable, setDroppingTable] = useState(false);

  // Create Database Modal State
  const [isCreateDbModalOpen, setIsCreateDbModalOpen] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [creatingDb, setCreatingDb] = useState(false);
  const [createDbError, setCreateDbError] = useState<string | null>(null);

  const [copiedUri, setCopiedUri] = useState(false);
  const [copiedCell, setCopiedCell] = useState<string | null>(null);

  // 1. Detect DB and list databases
  const initDb = useCallback(async () => {
    setLoadingDb(true);
    try {
      const info = await window.grove.containers.dbDetect(container.id);
      setDbInfo(info);
      if (info.isDatabase && info.engine === 'postgresql' && info.reachable !== false) {
        const dbs = await window.grove.containers.dbListDatabases(container.id);
        setDatabases(dbs);
        const currentDb = info.defaultDatabase && dbs.includes(info.defaultDatabase)
          ? info.defaultDatabase
          : dbs[0] || '';
        setSelectedDb(currentDb);
      } else {
        setDatabases([]);
        setSelectedDb('');
        setTables([]);
        setSelectedTable(null);
        setTableData(null);
        setColumns([]);
      }
    } catch {
      setDbInfo(null);
    } finally {
      setLoadingDb(false);
    }
  }, [container.id]);

  useEffect(() => {
    void initDb();
  }, [initDb]);

  // 2. Load tables when database changes
  const loadTables = useCallback(async (db: string, selectTableName?: string) => {
    if (!db) return;
    setLoadingTables(true);
    try {
      const list = await window.grove.containers.dbListTables(container.id, db);
      setTables(list);
      if (list.length > 0) {
        setSelectedTable((prev) => {
          if (selectTableName) {
            const found = list.find((t) => t.name === selectTableName);
            if (found) return found;
          }
          if (prev && list.some((t) => t.schema === prev.schema && t.name === prev.name)) {
            return prev;
          }
          return list[0];
        });
      } else {
        setSelectedTable(null);
      }
    } catch {
      setTables([]);
      setSelectedTable(null);
    } finally {
      setLoadingTables(false);
    }
  }, [container.id]);

  useEffect(() => {
    if (selectedDb) {
      void loadTables(selectedDb);
    }
  }, [selectedDb, loadTables]);

  // 3. Load selected table data
  const loadTableData = useCallback(async (table: DbTableSummary, offset = 0, limit = 50) => {
    setLoadingData(true);
    try {
      const res = await window.grove.containers.dbQueryTable(
        container.id,
        table.schema,
        table.name,
        limit,
        offset,
        selectedDb || undefined
      );
      setTableData(res);
    } catch (e) {
      setTableData({
        success: false,
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs: 0,
        error: e instanceof Error ? e.message : String(e),
      });
    } finally {
      setLoadingData(false);
    }
  }, [container.id, selectedDb]);

  // 4. Load selected table schema
  const loadTableSchema = useCallback(async (table: DbTableSummary) => {
    setLoadingSchema(true);
    try {
      const cols = await window.grove.containers.dbTableSchema(
        container.id,
        table.schema,
        table.name,
        selectedDb || undefined
      );
      setColumns(cols);
    } catch {
      setColumns([]);
    } finally {
      setLoadingSchema(false);
    }
  }, [container.id, selectedDb]);

  // React to table selection
  useEffect(() => {
    if (selectedTable) {
      setPageOffset(0);
      void loadTableData(selectedTable, 0, pageSize);
      void loadTableSchema(selectedTable);
      setSqlQuery(`SELECT * FROM "${selectedTable.schema}"."${selectedTable.name}" LIMIT 50;`);
    } else {
      setTableData(null);
      setColumns([]);
    }
  }, [selectedTable, pageSize, loadTableData, loadTableSchema]);

  // Unique schemas from tables list
  const availableSchemas = useMemo(() => {
    const set = new Set(tables.map((t) => t.schema));
    return ['all', ...Array.from(set)];
  }, [tables]);

  // Filtered tables
  const filteredTables = useMemo(() => {
    return tables.filter((t) => {
      const matchesSchema = selectedSchema === 'all' || t.schema === selectedSchema;
      const matchesSearch =
        tableSearch.trim() === '' ||
        t.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
        t.schema.toLowerCase().includes(tableSearch.toLowerCase());
      return matchesSchema && matchesSearch;
    });
  }, [tables, selectedSchema, tableSearch]);

  // Filtered rows for in-memory quick search
  const filteredRows = useMemo(() => {
    if (!tableData?.rows) return [];
    if (!dataFilter.trim()) return tableData.rows;
    const q = dataFilter.toLowerCase();
    return tableData.rows.filter((row) =>
      Object.values(row).some((val) =>
        String(val ?? '').toLowerCase().includes(q)
      )
    );
  }, [tableData, dataFilter]);

  const handleExecuteSql = async () => {
    if (!sqlQuery.trim() || executingSql) return;
    setExecutingSql(true);
    try {
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        sqlQuery,
        selectedDb || undefined
      );
      setQueryResult(res);
      // Reload tables/data if query had DDL or DML
      const upper = sqlQuery.toUpperCase();
      if (upper.includes('CREATE') || upper.includes('DROP') || upper.includes('ALTER') || upper.includes('TRUNCATE')) {
        void loadTables(selectedDb);
      }
      if (selectedTable && (upper.includes('INSERT') || upper.includes('UPDATE') || upper.includes('DELETE'))) {
        void loadTableData(selectedTable, pageOffset, pageSize);
      }
    } catch (e) {
      setQueryResult({
        success: false,
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs: 0,
        error: e instanceof Error ? e.message : String(e),
      });
    } finally {
      setExecutingSql(false);
    }
  };

  // ── Row Insert / Edit ──
  const handleOpenInsert = () => {
    if (!selectedTable) return;
    const initial: Record<string, ColumnFormState> = {};
    for (const col of columns) {
      const hasDef = col.defaultValue !== null && col.defaultValue !== undefined;
      initial[col.name] = {
        value: '',
        isNull: !hasDef && col.isNullable,
        useDefault: hasDef,
      };
    }
    setRowFormData(initial);
    setRowModalMode('insert');
    setEditingRowOriginal(null);
    setRowModalError(null);
    setIsRowModalOpen(true);
  };

  const handleOpenEdit = (row: Record<string, unknown>) => {
    if (!selectedTable) return;
    const initial: Record<string, ColumnFormState> = {};
    for (const col of columns) {
      const val = row[col.name];
      const isNull = val === null || val === undefined;
      initial[col.name] = {
        value: isNull ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val),
        isNull,
        useDefault: false,
      };
    }
    setRowFormData(initial);
    setRowModalMode('edit');
    setEditingRowOriginal(row);
    setRowModalError(null);
    setIsRowModalOpen(true);
  };

  const handleSaveRow = async () => {
    if (!selectedTable) return;
    setSavingRow(true);
    setRowModalError(null);

    try {
      if (rowModalMode === 'insert') {
        const colsToInsert: string[] = [];
        const valsToInsert: string[] = [];

        for (const col of columns) {
          const form = rowFormData[col.name];
          if (!form) continue;
          if (form.useDefault) continue;

          colsToInsert.push(`"${col.name}"`);
          valsToInsert.push(formatSqlValue(form.value, col, form.isNull));
        }

        if (colsToInsert.length === 0) {
          throw new Error('No columns specified for insertion.');
        }

        const query = `INSERT INTO "${selectedTable.schema}"."${selectedTable.name}" (${colsToInsert.join(
          ', '
        )}) VALUES (${valsToInsert.join(', ')});`;
        const res = await window.grove.containers.dbExecuteQuery(
          container.id,
          query,
          selectedDb || undefined
        );

        if (!res.success) {
          throw new Error(res.error || 'Failed to insert row');
        }
      } else {
        if (!editingRowOriginal) return;

        const setClauses: string[] = [];
        for (const col of columns) {
          const form = rowFormData[col.name];
          if (!form) continue;
          setClauses.push(`"${col.name}" = ${formatSqlValue(form.value, col, form.isNull)}`);
        }

        const pkCols = columns.filter((c) => c.isPrimaryKey);
        const whereCols = pkCols.length > 0 ? pkCols : columns;
        const whereClauses: string[] = [];

        for (const col of whereCols) {
          const origVal = editingRowOriginal[col.name];
          if (origVal === null || origVal === undefined) {
            whereClauses.push(`"${col.name}" IS NULL`);
          } else {
            whereClauses.push(
              `"${col.name}" = ${formatSqlValue(String(origVal), col, false)}`
            );
          }
        }

        const query = `UPDATE "${selectedTable.schema}"."${selectedTable.name}" SET ${setClauses.join(
          ', '
        )} WHERE ${whereClauses.join(' AND ')};`;
        const res = await window.grove.containers.dbExecuteQuery(
          container.id,
          query,
          selectedDb || undefined
        );

        if (!res.success) {
          throw new Error(res.error || 'Failed to update row');
        }
      }

      setIsRowModalOpen(false);
      void loadTableData(selectedTable, pageOffset, pageSize);
    } catch (e) {
      setRowModalError(e instanceof Error ? e.message : String(e));
    } finally {
      setSavingRow(false);
    }
  };

  // ── Row Delete ──
  const handleConfirmDelete = async () => {
    if (!selectedTable || !rowToDelete) return;
    setDeletingRow(true);
    try {
      const pkCols = columns.filter((c) => c.isPrimaryKey);
      const whereCols = pkCols.length > 0 ? pkCols : columns;
      const whereClauses: string[] = [];

      for (const col of whereCols) {
        const origVal = rowToDelete[col.name];
        if (origVal === null || origVal === undefined) {
          whereClauses.push(`"${col.name}" IS NULL`);
        } else {
          whereClauses.push(
            `"${col.name}" = ${formatSqlValue(String(origVal), col, false)}`
          );
        }
      }

      const query = `DELETE FROM "${selectedTable.schema}"."${selectedTable.name}" WHERE ${whereClauses.join(
        ' AND '
      )};`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to delete row');
      }

      setRowToDelete(null);
      void loadTableData(selectedTable, pageOffset, pageSize);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setDeletingRow(false);
    }
  };

  // ── Create Table ──
  const handleCreateTable = async () => {
    if (!newTableName.trim()) return;
    setCreatingTable(true);
    setCreateTableError(null);

    try {
      const colDefs: string[] = [];
      for (const col of newTableColumns) {
        if (!col.name.trim()) continue;
        let def = `"${col.name.trim()}" ${col.dataType.trim()}`;
        if (col.isPrimaryKey) {
          def += ' PRIMARY KEY';
        }
        if (!col.isNullable && !col.isPrimaryKey) {
          def += ' NOT NULL';
        }
        if (col.defaultValue.trim()) {
          def += ` DEFAULT ${col.defaultValue.trim()}`;
        }
        colDefs.push(def);
      }

      if (colDefs.length === 0) {
        throw new Error('At least one column is required to create a table.');
      }

      const targetSchema = newTableSchema.trim() || 'public';
      const query = `CREATE TABLE "${targetSchema}"."${newTableName.trim()}" (\n  ${colDefs.join(
        ',\n  '
      )}\n);`;

      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to create table');
      }

      setIsCreateTableModalOpen(false);
      setNewTableName('');
      void loadTables(selectedDb, newTableName.trim());
    } catch (e) {
      setCreateTableError(e instanceof Error ? e.message : String(e));
    } finally {
      setCreatingTable(false);
    }
  };

  // ── Add Column ──
  const handleAddColumn = async () => {
    if (!selectedTable || !newColDef.name.trim()) return;
    setAddingColumn(true);
    setAddColumnError(null);

    try {
      let query = `ALTER TABLE "${selectedTable.schema}"."${selectedTable.name}" ADD COLUMN "${newColDef.name.trim()}" ${newColDef.dataType.trim()}`;
      if (newColDef.defaultValue.trim()) {
        query += ` DEFAULT ${newColDef.defaultValue.trim()}`;
      }
      if (!newColDef.isNullable) {
        query += ' NOT NULL';
      }
      query += ';';

      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to add column');
      }

      setIsAddColumnModalOpen(false);
      setNewColDef({ name: '', dataType: 'text', isPrimaryKey: false, isNullable: true, defaultValue: '' });
      void loadTableSchema(selectedTable);
      void loadTableData(selectedTable, pageOffset, pageSize);
    } catch (e) {
      setAddColumnError(e instanceof Error ? e.message : String(e));
    } finally {
      setAddingColumn(false);
    }
  };

  // ── Drop Column ──
  const handleDropColumn = async () => {
    if (!selectedTable || !colToDrop) return;
    setDroppingColumn(true);

    try {
      const query = `ALTER TABLE "${selectedTable.schema}"."${selectedTable.name}" DROP COLUMN "${colToDrop.name}" CASCADE;`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to drop column');
      }

      setColToDrop(null);
      void loadTableSchema(selectedTable);
      void loadTableData(selectedTable, pageOffset, pageSize);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setDroppingColumn(false);
    }
  };

  // ── Rename Table ──
  const handleRenameTable = async () => {
    if (!selectedTable || !renameTargetName.trim()) return;
    setRenamingTable(true);

    try {
      const query = `ALTER TABLE "${selectedTable.schema}"."${selectedTable.name}" RENAME TO "${renameTargetName.trim()}";`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to rename table');
      }

      const updatedName = renameTargetName.trim();
      setIsRenameTableModalOpen(false);
      void loadTables(selectedDb, updatedName);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setRenamingTable(false);
    }
  };

  // ── Drop / Truncate Table ──
  const handleDropTable = async () => {
    if (!tableToDrop) return;
    setDroppingTable(true);

    try {
      const query = `DROP TABLE "${tableToDrop.schema}"."${tableToDrop.name}" CASCADE;`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to drop table');
      }

      setTableToDrop(null);
      void loadTables(selectedDb);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setDroppingTable(false);
    }
  };

  const handleTruncateTable = async () => {
    if (!tableToTruncate) return;
    setDroppingTable(true);

    try {
      const query = `TRUNCATE TABLE "${tableToTruncate.schema}"."${tableToTruncate.name}" CASCADE;`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to truncate table');
      }

      setTableToTruncate(null);
      if (selectedTable?.name === tableToTruncate.name) {
        void loadTableData(selectedTable, 0, pageSize);
      }
      void loadTables(selectedDb);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    } finally {
      setDroppingTable(false);
    }
  };

  // ── Create Database ──
  const handleCreateDatabase = async () => {
    if (!newDbName.trim()) return;
    setCreatingDb(true);
    setCreateDbError(null);

    try {
      const query = `CREATE DATABASE "${newDbName.trim()}";`;
      const res = await window.grove.containers.dbExecuteQuery(
        container.id,
        query,
        selectedDb || undefined
      );

      if (!res.success) {
        throw new Error(res.error || 'Failed to create database');
      }

      const createdName = newDbName.trim();
      setIsCreateDbModalOpen(false);
      setNewDbName('');
      const dbs = await window.grove.containers.dbListDatabases(container.id);
      setDatabases(dbs);
      setSelectedDb(createdName);
    } catch (e) {
      setCreateDbError(e instanceof Error ? e.message : String(e));
    } finally {
      setCreatingDb(false);
    }
  };

  const copyConnectionUri = async () => {
    if (!dbInfo?.connectionUri) return;
    try {
      await navigator.clipboard.writeText(dbInfo.connectionUri);
      setCopiedUri(true);
      setTimeout(() => setCopiedUri(false), 1500);
    } catch {
      // ignore
    }
  };

  const copyCellValue = async (val: unknown, key: string) => {
    try {
      const str = typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? '');
      await navigator.clipboard.writeText(str);
      setCopiedCell(key);
      setTimeout(() => setCopiedCell(null), 1200);
    } catch {
      // ignore
    }
  };

  if (loadingDb) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-[var(--muted-foreground)]">
        <RefreshCw className="h-6 w-6 animate-spin text-[var(--accent)]" />
        <p className="text-[13px] font-medium">Detecting database in container...</p>
      </div>
    );
  }

  if (!dbInfo || !dbInfo.isDatabase) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar-muted)] text-[var(--muted-foreground)]">
          <Database size={22} className="opacity-70" />
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-[var(--c-t1)]">
          No Database Server Detected
        </h3>
        <p className="mt-1.5 max-w-sm text-[12.5px] text-[var(--muted-foreground)] leading-relaxed">
          This container doesn't seem to be running a recognizable PostgreSQL, MySQL or Redis database, or the container is currently stopped.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void initDb()}
          className="mt-5 h-8 gap-1.5 text-[12px]"
        >
          <RefreshCw size={12} /> Retry Detection
        </Button>
      </div>
    );
  }

  if (dbInfo.reachable === false) {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar-muted)] text-[var(--muted-foreground)]">
          <Database size={22} className="opacity-70" />
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-[var(--c-t1)]">
          {dbInfo.engine} is not reachable
        </h3>
        <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-[var(--muted-foreground)]">
          The container looks like it contains a database, but its database client could not connect. Check that the service is running and try again.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void initDb()}
          className="mt-5 h-8 gap-1.5 text-[12px]"
        >
          <RefreshCw size={12} /> Retry Detection
        </Button>
      </div>
    );
  }

  if (dbInfo.engine !== 'postgresql') {
    return (
      <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar-muted)] text-[var(--muted-foreground)]">
          <Database size={22} className="opacity-70" />
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-[var(--c-t1)]">
          {dbInfo.engine} detected
        </h3>
        <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-[var(--muted-foreground)]">
          The database is recognized, but table browsing and query editing are currently supported only for PostgreSQL.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void initDb()}
          className="mt-5 h-8 gap-1.5 text-[12px]"
        >
          <RefreshCw size={12} /> Retry Detection
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[var(--background)]">
      <DatabaseHeader
        dbInfo={dbInfo}
        databases={databases}
        selectedDb={selectedDb}
        setSelectedDb={setSelectedDb}
        setNewDbName={setNewDbName}
        setCreateDbError={setCreateDbError}
        setIsCreateDbModalOpen={setIsCreateDbModalOpen}
        copyConnectionUri={copyConnectionUri}
        copiedUri={copiedUri}
        initDb={initDb}
        loadTables={loadTables}
        selectedTable={selectedTable}
        loadTableData={loadTableData}
        pageOffset={pageOffset}
        pageSize={pageSize}
        loadTableSchema={loadTableSchema}
        loadingTables={loadingTables}
        loadingData={loadingData}
      />

      {/* ── Main Split View: Sidebar (Tables) + Main Content (Data / Structure / SQL) ── */}
      <div className="flex min-h-0 flex-1 flex-row overflow-hidden">
        <DatabaseSidebar
          tableSearch={tableSearch}
          setTableSearch={setTableSearch}
          selectedSchema={selectedSchema}
          setSelectedSchema={setSelectedSchema}
          availableSchemas={availableSchemas}
          filteredTables={filteredTables}
          loadingTables={loadingTables}
          selectedTable={selectedTable}
          setSelectedTable={setSelectedTable}
          setNewTableName={setNewTableName}
          setCreateTableError={setCreateTableError}
          setNewTableColumns={setNewTableColumns}
          setIsCreateTableModalOpen={setIsCreateTableModalOpen}
          setRenameTargetName={setRenameTargetName}
          setIsRenameTableModalOpen={setIsRenameTableModalOpen}
          setTableToTruncate={setTableToTruncate}
          setTableToDrop={setTableToDrop}
        />

        {/* ── Right Main Workspace ── */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden min-h-0">
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-6 py-2">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-[var(--c-t1)]">
                {selectedTable ? (
                  <>
                    <span className="text-[var(--muted-foreground)] font-normal">
                      {selectedTable.schema}.
                    </span>
                    {selectedTable.name}
                  </>
                ) : (
                  'SQL Console'
                )}
              </span>
              {selectedTable && tableData?.total !== undefined && (
                <span className="rounded-full bg-[var(--sidebar-muted)] px-2 py-0.5 text-[10.5px] font-mono text-[var(--muted-foreground)]">
                  {tableData.total} total rows
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {selectedTable && (
                <>
                  <Button
                    size="sm"
                    variant="default"
                    onClick={handleOpenInsert}
                    className="h-7 gap-1 text-[11.5px] bg-[var(--accent)] text-white hover:opacity-90"
                  >
                    <Plus size={12} /> Add Entry
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setNewColDef({ name: '', dataType: 'text', isPrimaryKey: false, isNullable: true, defaultValue: '' });
                      setAddColumnError(null);
                      setIsAddColumnModalOpen(true);
                    }}
                    className="h-7 gap-1 text-[11.5px]"
                  >
                    <Plus size={11} /> Add Column
                  </Button>
                </>
              )}

              <Tabs
                value={mainTab}
                onValueChange={(v) => setMainTab(v as 'data' | 'structure' | 'sql')}
                className="h-7"
              >
                <TabsList className="h-7 bg-[var(--sidebar-muted)]">
                  <TabsTrigger value="data" className="h-6 gap-1 text-[11px]">
                    <Rows3 size={11} /> Data
                  </TabsTrigger>
                  <TabsTrigger value="structure" className="h-6 gap-1 text-[11px]">
                    <Layers size={11} /> Structure
                  </TabsTrigger>
                  <TabsTrigger value="sql" className="h-6 gap-1 text-[11px]">
                    <Code2 size={11} /> SQL Console
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {mainTab === 'data' && (
              <DatabaseDataTab
                dataFilter={dataFilter}
                setDataFilter={setDataFilter}
                filteredRows={filteredRows}
                tableData={tableData}
                pageOffset={pageOffset}
                pageSize={pageSize}
                setPageOffset={setPageOffset}
                loadingData={loadingData}
                selectedTable={selectedTable}
                columns={columns}
                loadTableData={loadTableData}
                handleOpenInsert={handleOpenInsert}
                handleOpenEdit={handleOpenEdit}
                setRowToDelete={setRowToDelete}
                copiedCell={copiedCell}
                copyCellValue={copyCellValue}
              />
            )}

            {mainTab === 'structure' && (
              <DatabaseStructureTab
                columns={columns}
                loadingSchema={loadingSchema}
                setNewColDef={setNewColDef}
                setAddColumnError={setAddColumnError}
                setIsAddColumnModalOpen={setIsAddColumnModalOpen}
                setColToDrop={setColToDrop}
              />
            )}

            {mainTab === 'sql' && (
              <DatabaseSqlTab
                selectedDb={selectedDb}
                sqlQuery={sqlQuery}
                setSqlQuery={setSqlQuery}
                executingSql={executingSql}
                handleExecuteSql={handleExecuteSql}
                selectedTable={selectedTable}
                queryResult={queryResult}
              />
            )}
          </div>
        </div>
      </div>

      <DatabaseModals
        isRowModalOpen={isRowModalOpen}
        setIsRowModalOpen={setIsRowModalOpen}
        rowModalMode={rowModalMode}
        selectedTable={selectedTable}
        columns={columns}
        rowFormData={rowFormData}
        setRowFormData={setRowFormData}
        rowModalError={rowModalError}
        savingRow={savingRow}
        handleSaveRow={handleSaveRow}
        rowToDelete={rowToDelete}
        setRowToDelete={setRowToDelete}
        deletingRow={deletingRow}
        handleConfirmDelete={handleConfirmDelete}
        isCreateTableModalOpen={isCreateTableModalOpen}
        setIsCreateTableModalOpen={setIsCreateTableModalOpen}
        newTableName={newTableName}
        setNewTableName={setNewTableName}
        newTableSchema={newTableSchema}
        setNewTableSchema={setNewTableSchema}
        newTableColumns={newTableColumns}
        setNewTableColumns={setNewTableColumns}
        createTableError={createTableError}
        creatingTable={creatingTable}
        handleCreateTable={handleCreateTable}
        isAddColumnModalOpen={isAddColumnModalOpen}
        setIsAddColumnModalOpen={setIsAddColumnModalOpen}
        newColDef={newColDef}
        setNewColDef={setNewColDef}
        addColumnError={addColumnError}
        addingColumn={addingColumn}
        handleAddColumn={handleAddColumn}
        colToDrop={colToDrop}
        setColToDrop={setColToDrop}
        droppingColumn={droppingColumn}
        handleDropColumn={handleDropColumn}
        isRenameTableModalOpen={isRenameTableModalOpen}
        setIsRenameTableModalOpen={setIsRenameTableModalOpen}
        renameTargetName={renameTargetName}
        setRenameTargetName={setRenameTargetName}
        renamingTable={renamingTable}
        handleRenameTable={handleRenameTable}
        tableToDrop={tableToDrop}
        setTableToDrop={setTableToDrop}
        droppingTable={droppingTable}
        handleDropTable={handleDropTable}
        tableToTruncate={tableToTruncate}
        setTableToTruncate={setTableToTruncate}
        handleTruncateTable={handleTruncateTable}
        isCreateDbModalOpen={isCreateDbModalOpen}
        setIsCreateDbModalOpen={setIsCreateDbModalOpen}
        newDbName={newDbName}
        setNewDbName={setNewDbName}
        createDbError={createDbError}
        creatingDb={creatingDb}
        handleCreateDatabase={handleCreateDatabase}
      />
    </div>
  );
}
