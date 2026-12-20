import { getDb } from '../database/connection';
import { dataColumns } from '../database/schemas/tables';
import { newId, now } from '../utils/id';
import { unitOfWork } from './unitOfWork';

export class BaseRepository {
  constructor(table) {
    this.table = table;
    this.columns = dataColumns(table);
  }

  pick(data) {
    const picked = {};
    for (const column of this.columns) {
      if (data[column] !== undefined) picked[column] = data[column];
    }
    return picked;
  }

  async write(db, work) {
    return db ? work(db) : unitOfWork(work);
  }

  async all({ where = '', params = [], orderBy = 'created_at DESC', limit } = {}) {
    const db = await getDb();
    const clause = where ? `AND (${where})` : '';
    const limitSql = limit ? `LIMIT ${Number(limit)}` : '';
    return db.getAllAsync(
      `SELECT * FROM ${this.table} WHERE deleted = 0 ${clause} ORDER BY ${orderBy} ${limitSql}`,
      params,
    );
  }

  async getById(id) {
    const db = await getDb();
    return db.getFirstAsync(`SELECT * FROM ${this.table} WHERE id = ? AND deleted = 0`, [id]);
  }

  async count(where = '', params = []) {
    const db = await getDb();
    const clause = where ? `AND (${where})` : '';
    const row = await db.getFirstAsync(`SELECT COUNT(*) AS n FROM ${this.table} WHERE deleted = 0 ${clause}`, params);
    return row?.n ?? 0;
  }

  async insert(data, db) {
    return this.write(db, async (conn) => {
      const stamp = now();
      const row = { ...this.pick(data), id: data.id || newId() };
      const keys = ['id', ...Object.keys(row).filter((k) => k !== 'id'), 'created_at', 'updated_at', 'deleted', 'dirty'];
      const values = [
        ...keys.slice(0, keys.length - 4).map((k) => row[k]),
        data.created_at ?? stamp, stamp, 0, 1,
      ];
      await conn.runAsync(
        `INSERT INTO ${this.table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
        values,
      );
      return { ...row, created_at: data.created_at ?? stamp, updated_at: stamp, deleted: 0, dirty: 1 };
    });
  }

  async update(id, data, db) {
    return this.write(db, async (conn) => {
      const row = this.pick(data);
      const keys = Object.keys(row);
      if (!keys.length) return;
      await conn.runAsync(
        `UPDATE ${this.table} SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = ?, dirty = 1 WHERE id = ?`,
        [...keys.map((k) => row[k]), now(), id],
      );
    });
  }

  async remove(id, db) {
    return this.write(db, (conn) =>
      conn.runAsync(`UPDATE ${this.table} SET deleted = 1, updated_at = ?, dirty = 1 WHERE id = ?`, [now(), id]),
    );
  }

  // --- usado pela sincronização ---
  async dirtyRows(limit) {
    const db = await getDb();
    return db.getAllAsync(`SELECT * FROM ${this.table} WHERE dirty = 1 ORDER BY updated_at ASC LIMIT ?`, [limit]);
  }

  async countDirty() {
    const db = await getDb();
    const row = await db.getFirstAsync(`SELECT COUNT(*) AS n FROM ${this.table} WHERE dirty = 1`);
    return row?.n ?? 0;
  }

  async markClean(id, updatedAt, db) {
    const conn = db || (await getDb());
    await conn.runAsync(`UPDATE ${this.table} SET dirty = 0 WHERE id = ? AND updated_at = ?`, [id, updatedAt]);
  }

  async applyRemote(row, db) {
    const local = await db.getFirstAsync(`SELECT updated_at, dirty FROM ${this.table} WHERE id = ?`, [row.id]);
    if (local && local.dirty && local.updated_at >= row.updated_at) return false; // alteração local mais nova
    if (local && local.updated_at > row.updated_at) return false;
    const keys = [...this.columns, 'created_at', 'updated_at', 'deleted'];
    const values = keys.map((k) => (row[k] === undefined ? null : row[k]));
    await db.runAsync(
      `INSERT OR REPLACE INTO ${this.table} (id, ${keys.join(', ')}, dirty) VALUES (?, ${keys.map(() => '?').join(', ')}, 0)`,
      [row.id, ...values],
    );
    return true;
  }
}
