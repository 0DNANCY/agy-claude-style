import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fetchSubagentTree, normalizeChildSubagent } from '../sidecars/panel/lib/subagent-tree.mjs';

test('normalizeChildSubagent classifies Swarm workers and subagents with state', () => {
  const swarmChild = normalizeChildSubagent(
    {
      id: 'child-1',
      state: { runState: 'RUN_STATE_RUNNING' },
      annotations: { title: '@reviewer' },
    },
    {
      stepCount: 7,
      trajectoryMetadata: {
        subagentSpec: { typeName: 'worker', role: 'Swarm Worker (reviewer)' },
        agentScript: { name: 'reviewer' },
      },
    }
  );
  assert.equal(swarmChild.kind, 'swarm');
  assert.equal(swarmChild.title, '@reviewer');
  assert.equal(swarmChild.state, 'running');
  assert.equal(swarmChild.stepCount, 7);

  const subChild = normalizeChildSubagent(
    {
      id: 'child-2',
      state: { runState: 'RUN_STATE_IDLE' },
    },
    {
      stepCount: 4,
      status: 'COMPLETED',
      trajectoryMetadata: {
        subagentSpec: { typeName: 'research', role: 'Codebase Researcher' },
      },
    }
  );
  assert.equal(subChild.kind, 'subagent');
  assert.equal(subChild.title, 'Codebase Researcher');
  assert.equal(subChild.state, 'done');
});

test('fetchSubagentTree builds parent and child state from the read-only local index', async (t) => {
  let DatabaseSync;
  try { ({ DatabaseSync } = await import('node:sqlite')); } catch { return t.skip('node:sqlite unavailable'); }
  const root = mkdtempSync(join(tmpdir(), 'agy-cs-subagents-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const summaryDbPath = join(root, 'conversation_summaries.db');
  const db = new DatabaseSync(summaryDbPath);
  try {
    db.exec([
      'CREATE TABLE conversation_summaries (conversation_id TEXT, title TEXT, parent_conversation_id TEXT, status TEXT, step_count INTEGER, last_modified_time TEXT);',
      "INSERT INTO conversation_summaries VALUES ('main', 'Main Task', '', 'CASCADE_RUN_STATUS_RUNNING', 12, '2026-11-28T10:00:00Z');",
      "INSERT INTO conversation_summaries VALUES ('child', 'Codebase Researcher', 'main', 'CASCADE_RUN_STATUS_RUNNING', 3, '2026-11-28T10:01:00Z');",
      "INSERT INTO conversation_summaries VALUES ('recent', 'Earlier Task', '', 'CASCADE_RUN_STATUS_IDLE', 4, '2026-11-28T09:00:00Z');",
    ].join(' '));
  } finally { db.close(); }

  const tree = await fetchSubagentTree({ summaryDbPath, force: true });
  assert.equal(tree.available, true);
  assert.equal(tree.running.length, 1);
  assert.equal(tree.running[0].id, 'main');
  assert.equal(tree.running[0].subagentCount, 1);
  assert.equal(tree.running[0].activeSubagentCount, 1);
  assert.equal(tree.running[0].subagents[0].title, 'Codebase Researcher');
  assert.equal(tree.recent[0].id, 'recent');
  const missing = await fetchSubagentTree({ summaryDbPath: join(root, 'absent.db'), force: true });
  assert.equal(missing.available, false);
});
