import type { D1Database, D1PreparedStatement } from '@cloudflare/workers-types';

type Value = string | number | null;
type Row = Record<string, Value>;

const jsonColumns = new Set(['flavours', 'variants']);

const toCamel = (column: string) =>
  column.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

const readValue = (column: string, value: Value) => {
  if (column.startsWith('is_')) return value === 1;
  if (jsonColumns.has(column) && typeof value === 'string') return JSON.parse(value) as unknown;
  return value;
};

const readRow = <Result>(row: Row) =>
  Object.fromEntries(
    Object.entries(row).map(([column, value]) => [toCamel(column), readValue(column, value)]),
  ) as Result;

export const queryAll = async <Result>(statement: D1PreparedStatement) => {
  const { results } = await statement.all<Row>();
  return results.map((row) => readRow<Result>(row));
};

export const queryFirst = async <Result>(statement: D1PreparedStatement) => {
  const row = await statement.first<Row>();
  return row ? readRow<Result>(row) : null;
};

export const insertReturningId = async (statement: D1PreparedStatement) => {
  const row = await statement.first<{ id: number }>();
  if (!row) throw new Error('The new row was not saved');
  return row.id;
};

export const placeholders = (count: number) => Array.from({ length: count }, () => '?').join(', ');

export const nextSortOrder = (table: 'products' | 'categories' | 'builder_items') =>
  `(SELECT coalesce(max(sort_order), 0) + 1 FROM ${table})`;

export const runAll = async (database: D1Database, statements: D1PreparedStatement[]) => {
  if (statements.length > 0) await database.batch(statements);
};
