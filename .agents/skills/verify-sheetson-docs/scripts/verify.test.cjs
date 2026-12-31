const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

test('the paginate and filter page runs all 14 examples', () => {
  const result = spawnSync('timeout', [
    '-k', '30', '540', 'bash', '-c', `trap 'sleep infinity' TERM; "$@" & wait "$!"`,
    'verify-regression', process.execPath,
    path.join(__dirname, 'verify.cjs'), 'drive', 'manage-data/paginate-filter',
  ], { encoding: 'utf8' });

  assert.ifError(result.error);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /^PASS manage-data\/paginate-filter: 14\/14 blocks$/m);
});
