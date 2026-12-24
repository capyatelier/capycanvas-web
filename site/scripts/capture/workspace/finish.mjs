import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { finish } from './encode.mjs';

const takes = process.argv.slice(2);
assert.ok(takes.length, 'Name the take folders to encode, such as artifacts/workspace-demos/devices');
for (const take of takes) await finish(resolve(take));
