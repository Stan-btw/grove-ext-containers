import type { DbColumnInfo } from '../types';

export const COMMON_SQL_TYPES = [
  'text',
  'varchar(255)',
  'integer',
  'bigint',
  'smallint',
  'serial',
  'bigserial',
  'uuid',
  'boolean',
  'timestamp',
  'timestamptz',
  'date',
  'jsonb',
  'json',
  'numeric',
  'double precision',
];

export const TYPE_COLORS: Record<string, string> = {
  text: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  varchar: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  'character varying': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  integer: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  int4: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  int8: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  bigint: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  smallint: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  numeric: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  boolean: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  bool: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  json: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  jsonb: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  timestamp: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  'timestamp without time zone': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  'timestamp with time zone': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  date: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  uuid: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
};

export function getTypeBadgeClass(type: string): string {
  const t = type.toLowerCase();
  for (const [key, val] of Object.entries(TYPE_COLORS)) {
    if (t.includes(key)) return val;
  }
  return 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20';
}

export function escapeSqlString(val: string): string {
  return val.replace(/'/g, "''");
}

export function formatSqlValue(val: string, col: DbColumnInfo, isNull: boolean): string {
  if (isNull) return 'NULL';
  const type = col.dataType.toLowerCase();
  if (type.includes('bool')) {
    return val === 'true' ? 'TRUE' : 'FALSE';
  }
  if (
    type.includes('int') ||
    type.includes('numeric') ||
    type.includes('decimal') ||
    type.includes('real') ||
    type.includes('double')
  ) {
    const trimmed = val.trim();
    return trimmed === '' ? 'NULL' : trimmed;
  }
  if (type.includes('json')) {
    return `'${escapeSqlString(val)}'::${type.includes('jsonb') ? 'jsonb' : 'json'}`;
  }
  return `'${escapeSqlString(val)}'`;
}

export interface ColumnFormState {
  value: string;
  isNull: boolean;
  useDefault: boolean;
}

export interface NewColumnDef {
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
  defaultValue: string;
}
