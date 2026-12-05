// Dashboard subagent tree derived from the local read-only conversation index.
import { readLocalConversationActivity } from './telemetry-db.mjs';

export function normalizeChildSubagent(conv, trajSummary) {
  const meta = trajSummary?.trajectoryMetadata || {};
  const spec = meta.subagentSpec || {};
  const scriptName = String(meta.agentScript?.name || '').trim();
  const typeName = String(spec.typeName || '').toLowerCase();
  const rawRole = String(spec.role || '').trim();
  const isSwarm =
    typeName === 'worker' ||
    /^swarm\s+worker/i.test(rawRole) ||
    /^@/.test(String(conv?.annotations?.title || ''));

  let title = '';
  if (isSwarm) {
    const swarmName =
      scriptName ||
      rawRole.replace(/^Swarm Worker\s*\((.+)\)$/i, '$1').trim() ||
      String(conv?.annotations?.title || '').trim();
    title = swarmName ? (swarmName.startsWith('@') ? swarmName : `@${swarmName}`) : 'Swarm Worker';
  } else {
    title =
      rawRole ||
      String(conv?.annotations?.title || '').trim() ||
      String(trajSummary?.summary || '').trim() ||
      scriptName ||
      'Subagent';
  }

  const runState = String(conv?.state?.runState || '').toUpperCase();
  const sumStatus = String(trajSummary?.status || '').toUpperCase();
  const term = String(trajSummary?.latestExecutorTerminationReason || '').toUpperCase();

  let state = 'done';
  if (runState === 'RUN_STATE_RUNNING' || sumStatus.includes('RUNNING')) {
    state = 'running';
  } else if (runState === 'RUN_STATE_CANCELLING' || sumStatus.includes('CANCELLING')) {
    state = 'cancelling';
  } else if (
    term.includes('CANCELED') ||
    term.includes('TERMINAL_CUSTOM_HOOK') ||
    sumStatus.includes('CANCELLED')
  ) {
    state = 'stopped';
  } else if (term.includes('ERROR') || sumStatus.includes('ERROR')) {
    state = 'error';
  }

  return {
    id: String(conv?.id || ''),
    title,
    kind: isSwarm ? 'swarm' : 'subagent',
    state,
    runState: runState || 'RUN_STATE_IDLE',
    stepCount: Number(trajSummary?.stepCount || 0),
    createdAt: String(conv?.metadata?.createTime || meta.createdAt || trajSummary?.createdTime || ''),
  };
}

const SUBAGENT_CACHE_TTL_MS = 4000;
let subagentCache = null;

function localRunState(row) {
  const status = String(row.status || '').toUpperCase();
  if (row.killed) return 'RUN_STATE_IDLE';
  if (status === 'CANCELLING' || status.endsWith('_CANCELLING')) return 'RUN_STATE_CANCELLING';
  if (status === 'RUNNING' || status.endsWith('_RUNNING') || row.not_fully_idle) return 'RUN_STATE_RUNNING';
  return 'RUN_STATE_IDLE';
}

export async function fetchSubagentTree({ summaryDbPath, force = false } = {}) {
  const now = Date.now();
  if (!force && subagentCache && subagentCache.summaryDbPath === summaryDbPath && now < subagentCache.expiresAt) {
    return subagentCache.data;
  }
  const local = readLocalConversationActivity(summaryDbPath);
  const childrenByParent = new Map();
  for (const row of local?.children || []) {
    const parentId = row.parent_conversation_id;
    const children = childrenByParent.get(parentId) || [];
    children.push(normalizeChildSubagent(
      {
        id: row.conversation_id,
        annotations: { title: row.title },
        state: { runState: localRunState(row) },
      },
      {
        status: row.killed ? 'CANCELLED' : row.status,
        stepCount: row.step_count,
        trajectoryMetadata: { agentScript: { name: row.agent_name } },
      }
    ));
    childrenByParent.set(parentId, children);
  }
  const roots = (local?.roots || []).map((row) => {
    const subagents = childrenByParent.get(row.conversation_id) || [];
    return {
      id: row.conversation_id,
      title: String(row.title || 'Untitled Conversation').trim(),
      runState: localRunState(row),
      updateTime: row.last_modified_time || null,
      stepCount: Number(row.step_count || 0),
      subagents,
      subagentCount: subagents.length,
      activeSubagentCount: subagents.filter((child) => child.state === 'running' || child.state === 'cancelling').length,
    };
  });
  const isActive = (row) => row.runState === 'RUN_STATE_RUNNING' || row.runState === 'RUN_STATE_CANCELLING';
  const data = {
    ok: true,
    available: Boolean(local),
    hasActiveWork: local?.hasActiveWork ?? null,
    ...(local ? {} : { reason: 'local_summaries_unavailable' }),
    running: roots.filter(isActive),
    recent: roots.filter((row) => !isActive(row)).slice(0, 3),
    checkedAt: new Date(now).toISOString(),
  };
  subagentCache = { summaryDbPath, expiresAt: now + SUBAGENT_CACHE_TTL_MS, data };
  return data;
}

export async function isKnownIdle(summaryDbPath) {
  const tree = await fetchSubagentTree({ summaryDbPath, force: true });
  return tree.hasActiveWork === false && tree.running.length === 0;
}
