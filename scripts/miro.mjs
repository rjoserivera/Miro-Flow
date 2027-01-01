#!/usr/bin/env node
/**
 * Zero-dependency Miro REST API v2 helper for the miro-flow skill.
 * Usage:
 *   node scripts/miro.mjs --help
 *   node scripts/miro.mjs read --board <url_or_id>
 *   node scripts/miro.mjs layout --plan <plan.json> [--board <url_or_id>] [--out <out.json>]
 *   node scripts/miro.mjs draw --plan <plan.json> [--board <url_or_id>] [--dry-run]
 */
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const STEP_X = 1060;
const STEP_Y = 880;
const HEADER_H = 50;

export const COLORS = {
  notes: '#fff6b6',
  apuntes: '#fff6b6',
  flujo: '#fff6b6',
  docs: '#ffd4d4',
  documento: '#ffd4d4',
  architecture: '#adf0c7',
  arquitectura: '#adf0c7',
  data: '#c6dcff',
  datos: '#c6dcff',
  cases: '#c6dcff',
  casos: '#c6dcff',
  mockup: '#dedaff',
  ideas: '#dedaff',
};

const HELP_TEXT = `Usage:
  node scripts/miro.mjs --help
  node scripts/miro.mjs read --board <url_or_id> [--token <token>]
  node scripts/miro.mjs layout --plan <plan.json> [--board <url_or_id>] [--out <out.json>] [--token <token>]
  node scripts/miro.mjs draw --plan <plan.json> [--board <url_or_id>] [--dry-run] [--token <token>]

Commands:
  read      Fetch existing frames, dimensions, colors, and occupied vertical space as JSON.
  layout    Compute collision-free frame positions and clamp child coordinates (writes to --out if set).
  draw      Create or reuse frames, child items (sticky, shape, text, entity), and connectors on Miro.

Options:
  --board <url_or_id>   Miro board URL or ID (falls back to MIRO_BOARD_ID in env or .env).
  --token <token>       Miro OAuth/access token (falls back to MIRO_ACCESS_TOKEN in env or .env).
  --plan <plan.json>    Path to the input JSON plan file (required for layout and draw).
  --out <out.json>      Path to save the computed layout JSON plan (used with layout).
  --dry-run             Validate references and preview frames/items/connectors without mutating Miro.
  -h, --help            Show this help message.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));
const collides = (a, b, m = 80) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 + m &&
  Math.abs(a.y - b.y) < (a.height + b.height) / 2 + m;

export async function loadDotEnv(envPath = path.resolve(process.cwd(), '.env')) {
  if (!existsSync(envPath)) return;
  const content = await readFile(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    const [, key, rawVal] = match;
    if (process.env[key]) continue;
    const val = rawVal.trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
    process.env[key] = val;
  }
}

export function extractBoardId(input = '') {
  const id = input.match(/board\/([^/?#]+)/)?.[1] ?? input.trim();
  return encodeURIComponent(decodeURIComponent(id));
}

function findFreeSlot(occupied, width, height, x0, y0) {
  for (let row = 0; ; row++) {
    for (let col = 0; col < 5; col++) {
      const rect = { x: x0 + col * STEP_X, y: y0 + row * STEP_Y, width, height };
      if (!occupied.some((o) => collides(rect, o))) return rect;
    }
  }
}

export function validatePlanReferences(plan) {
  const frameKeys = new Set((plan.frames || []).map((f) => f.key).filter(Boolean));
  const unmatchedShapes = [];
  const validShapeKeys = new Set();

  for (const s of plan.shapes || []) {
    if (!s.frameKey || !frameKeys.has(s.frameKey)) {
      unmatchedShapes.push({ key: s.key || null, frameKey: s.frameKey || null, kind: s.kind || 'shape' });
    } else if (s.key) {
      validShapeKeys.add(s.key);
    }
  }

  const unmatchedConnectors = [];
  for (const c of plan.connectors || []) {
    if (!validShapeKeys.has(c.from) || !validShapeKeys.has(c.to)) {
      unmatchedConnectors.push({
        from: c.from || null,
        to: c.to || null,
        missingFrom: !validShapeKeys.has(c.from),
        missingTo: !validShapeKeys.has(c.to),
      });
    }
  }

  return { unmatchedShapes, unmatchedConnectors };
}

export function organizePlan(plan, existingFrames = []) {
  const occupied = [...existingFrames];
  const x0 = existingFrames.length ? Math.min(...existingFrames.map((f) => f.x)) : 0;
  const y0 = existingFrames.length ? Math.min(...existingFrames.map((f) => f.y)) : 0;

  for (const frame of plan.frames || []) {
    const children = (plan.shapes || []).filter((s) => s.frameKey === frame.key);
    if (!children.length) continue;

    for (const s of children) {
      if (s.kind === 'entity') {
        s.height = Math.max(s.height || 140, HEADER_H + 40);
      } else {
        s.height = s.height || 80;
      }
      s.width = s.width || 220;
    }

    const top = Math.min(...children.map((s) => s.y - s.height / 2));
    const bottom = Math.max(...children.map((s) => s.y + s.height / 2));
    const maxRight = Math.max(...children.map((s) => (s.x || 200) + s.width / 2));
    const prev = existingFrames.find(
      (f) => (f.title || '').trim().toLowerCase() === (frame.title || '').trim().toLowerCase(),
    );
    let shift = Math.max(0, 150 - top);

    frame.existingId = '';
    if (prev) {
      const extra = Math.max(shift, prev.occupiedUntil + 40 - top);
      if (bottom + extra <= prev.height - 20) {
        Object.assign(frame, { existingId: prev.id, x: prev.x, y: prev.y, width: prev.width, height: prev.height });
        shift = extra;
      } else if (!frame.title.endsWith('(cont.)')) {
        frame.title += ' (cont.)';
      }
    }

    if (!frame.existingId) {
      const autoWidth = Math.max(900, Math.ceil((maxRight + 40) / 40) * 40);
      const autoHeight = Math.max(640, Math.ceil((bottom + shift + 60) / 40) * 40);
      frame.width = frame.width || autoWidth;
      frame.height = frame.height || autoHeight;
      Object.assign(frame, findFreeSlot(occupied, frame.width, frame.height, x0, y0));
      occupied.push(frame);
    }

    for (const s of children) {
      s.width = Math.min(s.width, frame.width - 40);
      s.x = clamp(s.x, s.width / 2 + 20, frame.width - s.width / 2 - 20);
      s.y = clamp(s.y + shift, s.height / 2 + 20, frame.height - s.height / 2 - 20);
    }
  }

  plan.frames = (plan.frames || []).filter((f) => (plan.shapes || []).some((s) => s.frameKey === f.key));
  return plan;
}

export function buildDryRunSummary(rawPlan, organizedPlan, board = '') {
  const { unmatchedShapes, unmatchedConnectors } = validatePlanReferences(rawPlan);
  const validFrameKeys = new Set((organizedPlan.frames || []).map((f) => f.key));
  const validShapeKeys = new Set(
    (organizedPlan.shapes || []).filter((s) => validFrameKeys.has(s.frameKey)).map((s) => s.key),
  );

  const framesToCreate = (organizedPlan.frames || [])
    .filter((f) => !f.existingId)
    .map(({ key, title, type, x, y, width, height }) => ({ key, title, type, x, y, width, height }));

  const framesReused = (organizedPlan.frames || [])
    .filter((f) => Boolean(f.existingId))
    .map(({ key, title, existingId, width, height }) => ({ key, title, existingId, width, height }));

  const itemsToCreate = (organizedPlan.shapes || [])
    .filter((s) => validFrameKeys.has(s.frameKey))
    .map(({ key, frameKey, kind = 'shape', x, y, width, height }) => ({ key, frameKey, kind, x, y, width, height }));

  const connectorsToCreate = (organizedPlan.connectors || [])
    .filter((c) => validShapeKeys.has(c.from) && validShapeKeys.has(c.to))
    .map(({ from, to, caption = '', shape = 'elbowed' }) => ({ from, to, caption, shape }));

  return {
    ok: unmatchedShapes.length === 0 && unmatchedConnectors.length === 0,
    ...(board ? { boardId: decodeURIComponent(extractBoardId(board)) } : {}),
    framesToCreate,
    framesReused,
    itemsToCreate,
    connectorsToCreate,
    unmatchedShapes,
    unmatchedConnectors,
  };
}

export function createMiroClient(token, board) {
  const base = `https://api.miro.com/v2/boards/${extractBoardId(board)}`;

  async function api(method, apiPath, body, attempt = 0) {
    const res = await fetch(base + apiPath, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const retryable = res.status === 429 || (method === 'GET' && res.status >= 500);
    if (retryable && attempt < 5) {
      const sec = Number(res.headers.get('retry-after')) || 2 ** attempt;
      await sleep(sec * 1000);
      return api(method, apiPath, body, attempt + 1);
    }
    if (!res.ok) throw new Error(`Miro ${method} ${apiPath} -> ${res.status}: ${await res.text()}`);
    return res.json();
  }

  async function list(query) {
    const items = [];
    let cursor;
    do {
      const r = await api('GET', `/items?${query}&limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
      items.push(...r.data);
      cursor = r.cursor;
    } while (cursor);
    return items;
  }

  const childPos = (parentId, x, y) => ({ parent: { id: parentId }, position: { x, y, origin: 'center' } });

  async function readBoard() {
    const frames = [];
    for (const f of await list('type=frame')) {
      const detail = await api('GET', `/frames/${f.id}`);
      const children = await list(`parent_item_id=${f.id}`);
      const occupiedUntil = Math.max(0, ...children.map((h) => (h.position?.y ?? 0) + (h.geometry?.height ?? 60) / 2));
      frames.push({
        id: f.id,
        title: f.data?.title ?? '',
        color: detail.style?.fillColor,
        x: f.position.x,
        y: f.position.y,
        width: f.geometry.width,
        height: f.geometry.height,
        occupiedUntil,
      });
    }
    return frames;
  }

  const createFrame = (title, x, y, width, height, fillColor) =>
    api('POST', '/frames', {
      data: { title, format: 'custom', type: 'freeform' },
      style: { fillColor },
      position: { x, y, origin: 'center' },
      geometry: { width, height },
    });

  const createText = (parentId, html, x, y, width, fontSize = 18) =>
    api('POST', '/texts', {
      data: { content: html },
      style: { fontSize: String(fontSize) },
      geometry: { width },
      ...childPos(parentId, x, y),
    });

  const createSticky = (parentId, html, x, y, fillColor = 'light_yellow', shape = 'square', width) =>
    api('POST', '/sticky_notes', {
      data: { content: html, shape },
      style: { fillColor },
      ...(width ? { geometry: { width } } : {}),
      ...childPos(parentId, x, y),
    });

  const createShape = (parentId, html, x, y, width, height, { shape = 'round_rectangle', ...style } = {}) =>
    api('POST', '/shapes', {
      data: { content: html, shape },
      style: { textAlign: 'center', textAlignVertical: 'middle', color: '#1a1a1a', ...style },
      geometry: { width, height },
      ...childPos(parentId, x, y),
    });

  async function createEntity(frameId, title, fieldsHtml, x, topY, w, bodyH, headerColor = '#1a1a2e') {
    const header = await createShape(frameId, `<p><strong>${title}</strong></p>`, x, topY + HEADER_H / 2, w, HEADER_H, {
      shape: 'rectangle',
      fillColor: headerColor,
      color: '#ffffff',
    });
    const body = await createShape(frameId, fieldsHtml, x, topY + HEADER_H + bodyH / 2, w, bodyH, {
      shape: 'rectangle',
      fillColor: '#ffffff',
      textAlign: 'left',
      textAlignVertical: 'top',
    });
    return { header, body };
  }

  const connect = (startId, endId, caption, shapeType = 'elbowed', color = '#333333') =>
    api('POST', '/connectors', {
      startItem: { id: startId },
      endItem: { id: endId },
      shape: shapeType,
      ...(caption && { captions: [{ content: caption }] }),
      style: { endStrokeCap: 'stealth', strokeColor: color },
    });

  return { readBoard, createFrame, createText, createSticky, createShape, createEntity, connect };
}

async function drawPlan(miro, plan) {
  const frameIds = {};
  const ids = {};
  let createdFrames = 0;
  let reusedFrames = 0;
  let createdItems = 0;
  let createdConnectors = 0;

  for (const f of plan.frames || []) {
    const color = COLORS[f.type] || '#c6dcff';
    if (f.existingId) {
      frameIds[f.key] = f.existingId;
      reusedFrames++;
    } else {
      frameIds[f.key] = (await miro.createFrame(f.title, f.x, f.y, f.width, f.height, color)).id;
      createdFrames++;
    }
  }

  for (const s of plan.shapes || []) {
    const parent = frameIds[s.frameKey];
    if (!parent) continue;
    const frameType = plan.frames.find((f) => f.key === s.frameKey)?.type;
    const color = COLORS[frameType] || '#c6dcff';

    if (s.kind === 'entity') {
      const t = await miro.createEntity(parent, s.title, s.html, s.x, s.y - s.height / 2, s.width, s.height - HEADER_H);
      ids[s.key] = t.body.id;
    } else if (s.kind === 'sticky') {
      ids[s.key] = (
        await miro.createSticky(
          parent,
          s.html,
          s.x,
          s.y,
          s.stickyColor || 'light_yellow',
          s.stickyShape || 'square',
          s.width,
        )
      ).id;
    } else if (s.kind === 'text') {
      ids[s.key] = (await miro.createText(parent, s.html, s.x, s.y, s.width, s.fontSize || 18)).id;
    } else {
      ids[s.key] = (
        await miro.createShape(parent, s.html, s.x, s.y, s.width, s.height, { shape: s.shape, fillColor: color })
      ).id;
    }
    createdItems++;
  }

  for (const c of plan.connectors || []) {
    if (ids[c.from] && ids[c.to]) {
      await miro.connect(ids[c.from], ids[c.to], c.caption, c.shape);
      createdConnectors++;
    }
  }

  return { createdFrames, reusedFrames, createdItems, createdConnectors };
}

async function main() {
  const { values: op, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      board: { type: 'string' },
      token: { type: 'string' },
      plan: { type: 'string' },
      out: { type: 'string' },
      'dry-run': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  const cmd = positionals[0];
  if (op.help || !cmd || !['read', 'layout', 'draw'].includes(cmd)) {
    console.log(HELP_TEXT);
    return;
  }

  await loadDotEnv();
  const token = op.token || process.env.MIRO_ACCESS_TOKEN;
  const board = op.board || process.env.MIRO_BOARD_ID;

  if (cmd === 'read') {
    if (!token || !board) throw new Error('MIRO_ACCESS_TOKEN and MIRO_BOARD_ID/--board are required.');
    const frames = await createMiroClient(token, board).readBoard();
    console.log(JSON.stringify(frames, null, 2));
    return;
  }

  if (!op.plan) throw new Error('--plan <file.json> is required.');
  const rawPlan = JSON.parse(await readFile(op.plan, 'utf8'));
  const plan = structuredClone(rawPlan);
  const existing = token && board ? await createMiroClient(token, board).readBoard() : [];
  organizePlan(plan, existing);

  if (cmd === 'layout') {
    const output = JSON.stringify(plan, null, 2);
    if (op.out) await writeFile(op.out, output);
    console.log(output);
    return;
  }

  const drySummary = buildDryRunSummary(rawPlan, plan, board);
  if (op['dry-run']) {
    if (op.out) await writeFile(op.out, JSON.stringify(plan, null, 2));
    console.log(JSON.stringify(drySummary, null, 2));
    return;
  }

  if (!drySummary.ok) {
    throw new Error(
      `Plan validation failed: ${drySummary.unmatchedShapes.length} unmatched shape(s), ${drySummary.unmatchedConnectors.length} unmatched connector(s). Run with --dry-run to inspect.`,
    );
  }
  if (!token || !board) throw new Error('MIRO_ACCESS_TOKEN and MIRO_BOARD_ID/--board are required.');

  const stats = await drawPlan(createMiroClient(token, board), plan);
  console.log(
    JSON.stringify(
      {
        ok: true,
        boardId: decodeURIComponent(extractBoardId(board)),
        ...stats,
      },
      null,
      2,
    ),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((e) => {
    console.error('Error:', e.message);
    process.exitCode = 1;
  });
}
