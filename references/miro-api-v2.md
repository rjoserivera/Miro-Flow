# Miro REST API v2 & Plan Schema Reference

## Plan JSON Schema

`scripts/miro.mjs` accepts a JSON plan with three top-level arrays (`frames`, `shapes`, `connectors`):

```json
{
  "frames": [
    {
      "key": "f1",
      "title": "Frame Title",
      "type": "notes",
      "width": 900,
      "height": 640
    }
  ],
  "shapes": [
    {
      "key": "s1",
      "frameKey": "f1",
      "kind": "shape | text | sticky | entity",
      "shape": "round_rectangle | rectangle | rhombus",
      "stickyColor": "light_yellow",
      "stickyShape": "square | rectangle",
      "fontSize": 18,
      "title": "Table name (required when kind is 'entity')",
      "html": "<p><strong>Title:</strong> Content</p>",
      "x": 200,
      "y": 240,
      "width": 220,
      "height": 80
    }
  ],
  "connectors": [
    {
      "from": "s1",
      "to": "s2",
      "caption": "Sí",
      "shape": "elbowed | straight | curved"
    }
  ]
}
```

### Frame Types & Colors (`frames[].type`)
| `type` | Hex Color | Best For |
| :--- | :--- | :--- |
| `notes` / `apuntes` / `flujo` | `#fff6b6` | Study notes, meeting takeaways, flowcharts |
| `docs` / `documento` | `#ffd4d4` | Documentation sections, specs, summaries |
| `architecture` / `arquitectura` | `#adf0c7` | System architecture, services, integrations |
| `data` / `datos` / `cases` / `casos` | `#c6dcff` | ER database models, use cases |
| `mockup` / `ideas` | `#dedaff` | Wireframes, brainstorming, backlog ideas |

### Supported Item Kinds (`shapes[].kind`)
- `sticky`: Miro sticky note (`stickyColor`, optional `stickyShape`: `square` or `rectangle`, optional `width`). Miro computes sticky note height automatically from `width` and shape; keep `width`/`height` ~`200` in the plan for grid spacing.
- `shape`: Diagram node (`shape`: `round_rectangle`, `rectangle`, `rhombus`, `circle`, etc.; uses `width` and `height`).
- `text`: Rich text block (`width`, optional `fontSize`, default `18`).
- `entity`: Two-part ER database table rendered as a dark `50px` header rectangle (`title`) + left-aligned white body rectangle (`html` fields with `PK`, `FK`, `UQ`). Total `height` includes the `50px` header (minimum `120`).

### Sticky Note Colors (`stickyColor`)
Miro REST API v2 sticky notes accept named colors only (not hex):
`gray`, `light_yellow`, `yellow`, `orange`, `light_green`, `green`, `dark_green`, `cyan`, `light_pink`, `pink`, `violet`, `red`, `light_blue`, `blue`, `dark_blue`, `black`.

### HTML Formatting Rules
Miro `content` fields support simple inline HTML tags: `<p>`, `<strong>`, `<em>`, `<br>`. Avoid nested `<div>`, `<table>`, or custom CSS styles.

### Coordinates, Appending & Layout Rules
- **Frames** use board-level coordinates `(x, y)` with `origin: "center"`.
- **Child items** use `(x, y)` relative to the **top-left corner** of the parent frame, with `origin: "center"`.
- Leave at least `150px` at the top of each frame for its title area and `60px` between items.
- **Reuse / Append behavior:** If a planned frame's `title` matches an existing board frame (case-insensitive) and the new items fit below `occupiedUntil` within that frame's height, `organizePlan` appends them to the existing frame (`existingId`). Otherwise, it appends `(cont.)` to the title and allocates a new collision-free frame slot.
- **Dynamic frame sizing:** When `frame.height` is omitted, `organizePlan` expands the frame height automatically (`>= 640px`) so child items are never crushed against the bottom edge.

### Direct Miro REST API v2 Endpoints
Base URL: `https://api.miro.com/v2/boards/{boardId}` (authenticate with `Authorization: Bearer $MIRO_ACCESS_TOKEN` and `Content-Type: application/json`):

1. **List frames:** `GET /items?type=frame&limit=50` (paginate with `cursor`)
2. **Get frame details:** `GET /frames/{frameId}`
3. **List children in frame:** `GET /items?parent_item_id={frameId}&limit=50`
4. **Create frame:** `POST /frames` — `{ "data": { "title": "...", "format": "custom", "type": "freeform" }, "style": { "fillColor": "#fff6b6" }, "position": { "x": 0, "y": 0, "origin": "center" }, "geometry": { "width": 900, "height": 640 } }`
5. **Create sticky note:** `POST /sticky_notes` — `{ "data": { "content": "<p>Note</p>", "shape": "square" }, "style": { "fillColor": "light_yellow" }, "parent": { "id": "{frameId}" }, "position": { "x": 200, "y": 240, "origin": "center" }, "geometry": { "width": 200 } }`
6. **Create shape:** `POST /shapes` — `{ "data": { "content": "<p>Step</p>", "shape": "round_rectangle" }, "style": { "fillColor": "#fff6b6", "color": "#1a1a1a", "textAlign": "center", "textAlignVertical": "middle" }, "parent": { "id": "{frameId}" }, "position": { "x": 200, "y": 240, "origin": "center" }, "geometry": { "width": 220, "height": 80 } }`
7. **Create text:** `POST /texts` — `{ "data": { "content": "<p>Doc</p>" }, "style": { "fontSize": "18" }, "parent": { "id": "{frameId}" }, "position": { "x": 240, "y": 220, "origin": "center" }, "geometry": { "width": 360 } }`
8. **Create connector:** `POST /connectors` — `{ "startItem": { "id": "{startId}" }, "endItem": { "id": "{endId}" }, "shape": "elbowed", "captions": [{ "content": "Sí" }], "style": { "endStrokeCap": "stealth", "strokeColor": "#333333" } }`

### Rate Limits & Retries
- Retry `HTTP 429` responses using the `Retry-After` header (in seconds) or exponential backoff (`1s`, `2s`, `4s`, ...).
- Retry `GET` requests on `5xx` errors, up to 5 attempts. Never retry `POST` requests on `5xx` responses to prevent duplicate items on the board.
