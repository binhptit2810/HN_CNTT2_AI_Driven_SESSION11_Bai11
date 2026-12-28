import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

test('server/db.js thêm cột attendees cho bảng bookings và giữ nguyên lịch cũ', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'ex11-db-'));
  const dbPath = join(tempDir, 'legacy.db');

  try {
    const legacyDb = new DatabaseSync(dbPath);
    legacyDb.exec(`
      CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, capacity INTEGER NOT NULL);
      CREATE TABLE bookings (
        id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id), owner TEXT NOT NULL,
        title TEXT NOT NULL, date TEXT NOT NULL, start_time TEXT NOT NULL, end_time TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'booked', series_id TEXT
      );
      INSERT INTO rooms (id, name, capacity) VALUES (1, 'Phòng Sen', 6);
      INSERT INTO bookings (room_id, owner, title, date, start_time, end_time)
      VALUES (1, 'Nam', 'Lịch cũ', '2026-12-14', '09:00', '10:00');
    `);
    legacyDb.close();

    execFileSync(process.execPath, ['-e', "import('./server/db.js')"], {
      cwd: projectRoot,
      env: {...process.env, DB_PATH: dbPath},
    });

    const migratedDb = new DatabaseSync(dbPath);
    try {
      const columns = migratedDb.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name);
      assert.ok(columns.includes('attendees'));

      const oldRow = migratedDb.prepare('SELECT title, status, attendees FROM bookings WHERE id = 1').get();
      assert.equal(oldRow.title, 'Lịch cũ');
      assert.equal(oldRow.status, 'booked');
      assert.equal(oldRow.attendees, null);
    } finally {
      migratedDb.close();
    }
  } finally {
    rmSync(tempDir, {recursive: true, force: true});
  }
});
