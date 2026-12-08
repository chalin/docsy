import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { fetchBinary, pinnedVersion } from './pinned.mjs';

test('an archive that does not match its checksum is refused', async (t) => {
  const files = {
    '/a.tar.gz': 'not what the checksums file lists',
    '/sums.txt': `${'0'.repeat(64)}  a.tar.gz\n`,
  };
  const server = createServer((request, response) =>
    response.end(files[request.url]),
  ).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'pinned-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  await assert.rejects(
    fetchBinary({
      base: `http://127.0.0.1:${server.address().port}`,
      archive: 'a.tar.gz',
      checksums: 'sums.txt',
      binary: 'hugo',
      dir,
    }),
    /SHA-256/,
    'mismatched archive is refused',
  );
  assert.deepEqual(fs.readdirSync(dir), [], 'folder is left empty');
});

test('the pin is the nearest .hvm from the working folder upward', (t) => {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'pinned-test-'));
  const cwd = process.cwd();
  t.after(() => {
    process.chdir(cwd);
    fs.rmSync(dir, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(dir, '.hvm'), 'v1.2.3\n');
  fs.mkdirSync(path.join(dir, 'a/b'), { recursive: true });
  process.chdir(path.join(dir, 'a/b'));

  assert.equal(pinnedVersion(), '1.2.3', 'pin is read from two folders up');
});
