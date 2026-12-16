#!/usr/bin/env node
/**
 * Zero-dependency Miro REST API v2 helper for the miro-flow skill.
 * Usage:
 *   node scripts/miro.mjs read --board <url_or_id>
 *   node scripts/miro.mjs layout --plan <plan.json> [--board <url_or_id>] [--out <out.json>]
 *   node scripts/miro.mjs draw --plan <plan.json> --board <url_or_id> [--dry-run]
 */
import { readFile, writeFile } from 'node:fs/promises';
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));
const collides = (a, b, m = 80) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 + m &&
  Math.abs(a.y - b.y) < (a.height + b.height) / 2 + m;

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

export function organizePlan(plan, existingFrames = []) {
  const occupied = [...existingFrames];
  const x0 = existingFrames.length ? Math.min(...existingFrames.map((f) => f.x)) : 0;
  const y0 = existingFrames.length ? Math.min(...existingFrames.map((f) => f.y)) : 0;

  for (const frame of plan.frames || []) {
    const children = (plan.shapes || []).filter((s) => s.frameKey === frame.key);
    if (!children.length) continue;

    const top = Math.min(...children.map((s) => s.y - (s.height || 80) / 2));
    const bottom = Math.max(...children.map((s) => s.y + (s.height || 80) / 2));
    const prev = existingFrames.find((f) => f.title.trim().toLowerCase() === frame.title.trim().toLowerCase());
    let shift = Math.max(0, 150 - top);

    frame.existingId = '';
    if (prev) {
      const extra = Math.max(shift, prev.occupiedUntil + 40 - top);
      if (bottom + extra <= prev.height - 20) {
        Object.assign(frame, { existingId: prev.id, width: prev.width, height: prev.height });
        shift = extra;
      } else {
        frame.title += ' (cont.)';
      }
    }

    if (!frame.existingId) {
      frame.width = frame.width || 900;
      frame.height = frame.height || (bottom + shift > 620 ? 720 : 640);
      Object.assign(frame, findFreeSlot(occupied, frame.width, frame.height, x0, y0));
      occupied.push(frame);
    }

    for (const s of children) {
      s.width = Math.min(s.width || 220, frame.width - 40);
      s.height = s.height || 80;
      s.x = clamp(s.x, s.width / 2 + 20, frame.width - s.width / 2 - 20);
      s.y = clamp(s.y + shift, s.height / 2 + 20, frame.height - s.height / 2 - 20);
    }
  }

  plan.frames = (plan.frames || []).filter((f) => (plan.shapes || []).some((s) => s.frameKey === f.key));
  return plan;
}

export function createMiroClient(token, board) {
  const base = `https://api.miro.com/v2/boards/${extractBoardId(board)}`;

  async function api(method, path, body, attempt = 0) {
    const res = await fetch(base + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const retryable = res.status === 429 || (method === 'GET' && res.status >= 500);
    if (retryable && attempt < 5) {
      const sec = Number(res.headers.get('retry-after')) || 2 ** attempt;
      await sleep(sec * 1000);
      return api(method, path, body, attempt + 1);
    }
    if (!res.ok) throw new Error(`Miro ${method} ${path} -> ${res.status}: ${await res.text()}`);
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
    api('POST', '/texts', { data: { content: html }, style: { fontSize: String(fontSize) }, geometry: { width }, ...childPos(parentId, x, y) });

  const createSticky = (parentId, html, x, y, fillColor = 'light_yellow', shape = 'square') =>
    api('POST', '/sticky_notes', { data: { content: html, shape }, style: { fillColor }, ...childPos(parentId, x, y) });

  const createShape = (parentId, html, x, y, width, height, { shape = 'round_rectangle', ...style } = {}) =>
    api('POST', '/shapes', {
      data: { content: html, shape },
      style: { textAlign: 'center', textAlignVertical: 'middle', color: '#1a1a1a', ...style },
      geometry: { width, height },
      ...childPos(parentId, x, y),
    });

  async function createEntity(frameId, title, fieldsHtml, x, topY, w, bodyH, headerColor = '#1a1a2e') {
    const header = await createShape(frameId, `<p><strong>${title}</strong></p>`, x, topY + HEADER_H / 2, w, HEADER_H, {
      shape: 'rectangle', fillColor: headerColor, color: '#ffffff',
    });
    const body = await createShape(frameId, fieldsHtml, x, topY + HEADER_H + bodyH / 2, w, bodyH, {
      shape: 'rectangle', fillColor: '#ffffff', textAlign: 'left', textAlignVertical: 'top',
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

  for (const f of plan.frames) {
    const color = COLORS[f.type] || '#c6dcff';
    frameIds[f.key] = f.existingId || (await miro.createFrame(f.title, f.x, f.y, f.width, f.height, color)).id;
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
      ids[s.key] = (await miro.createSticky(parent, s.html, s.x, s.y, s.stickyColor || 'light_yellow')).id;
    } else if (s.kind === 'text') {
      ids[s.key] = (await miro.createText(parent, s.html, s.x, s.y, s.width)).id;
    } else {
      ids[s.key] = (await miro.createShape(parent, s.html, s.x, s.y, s.width, s.height, { shape: s.shape, fillColor: color })).id;
    }
  }

  for (const c of plan.connectors || []) {
    if (ids[c.from] && ids[c.to]) await miro.connect(ids[c.from], ids[c.to], c.caption, c.shape);
  }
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
    console.log('Usage:\n  node scripts/miro.mjs read --board <url_or_id>\n  node scripts/miro.mjs layout --plan <plan.json> [--out <out.json>]\n  node scripts/miro.mjs draw --plan <plan.json> --board <url_or_id> [--dry-run]');
    return;
  }

  const token = op.token || process.env.MIRO_ACCESS_TOKEN;
  const board = op.board || process.env.MIRO_BOARD_ID;

  if (cmd === 'read') {
    if (!token || !board) throw new Error('MIRO_ACCESS_TOKEN and MIRO_BOARD_ID/--board are required.');
    const frames = await createMiroClient(token, board).readBoard();
    console.log(JSON.stringify(frames, null, 2));
    return;
  }

  if (!op.plan) throw new Error('--plan <file.json> is required.');
  const plan = JSON.parse(await readFile(op.plan, 'utf8'));
  const existing = token && board ? await createMiroClient(token, board).readBoard() : [];
  organizePlan(plan, existing);

  if (cmd === 'layout' || op['dry-run']) {
    const output = JSON.stringify(plan, null, 2);
    if (op.out) await writeFile(op.out, output);
    console.log(output);
    return;
  }

  if (!token || !board) throw new Error('MIRO_ACCESS_TOKEN and MIRO_BOARD_ID/--board are required.');
  await drawPlan(createMiroClient(token, board), plan);
  console.log('Done: board updated.');
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('miro.mjs')) {
  main().catch((e) => {
    console.error('Error:', e.message);
    process.exitCode = 1;
  });
}
