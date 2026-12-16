# Miro REST API v2 & Plan Schema Reference

## Plan JSON Schema

`scripts/miro.mjs` accepts a JSON plan with three top-level arrays:

```json
{
  "frames": [
    { "key": "f1", "title": "Frame Title", "type": "notes" }
  ],
  "shapes": [
    {
      "key": "s1",
      "frameKey": "f1",
      "kind": "shape | text | sticky | entity",
      "shape": "round_rectangle | rectangle | rhombus",
      "stickyColor": "light_yellow",
      "title": "Optional (for entity)",
      "html": "<p>HTML content</p>",
      "x": 200,
      "y": 240,
      "width": 220,
      "height": 80
    }
  ],
  "connectors": [
    { "from": "s1", "to": "s2", "caption": "Sí", "shape": "elbowed" }
  ]
}
```

### Frame Types & Colors
| `type` | Hex Color | Best For |
| :--- | :--- | :--- |
| `notes` / `apuntes` / `flujo` | `#fff6b6` | Study notes, meeting takeaways, flowcharts |
| `docs` / `documento` | `#ffd4d4` | Documentation sections, specs, summaries |
| `architecture` / `arquitectura` | `#adf0c7` | System architecture, services, integrations |
| `data` / `datos` / `cases` / `casos` | `#c6dcff` | ER database models, use cases |
| `mockup` / `ideas` | `#dedaff` | Wireframes, brainstorming, backlog ideas |

### Sticky Note Colors (`stickyColor`)
Miro REST API v2 sticky notes accept named colors such as:
`light_yellow`, `yellow`, `orange`, `light_green`, `green`, `dark_green`, `cyan`, `light_blue`, `blue`, `dark_blue`, `light_pink`, `pink`, `violet`, `red`, `gray`, `black`.

### HTML Formatting Rules
Miro `content` fields only support simple tags: `<p>`, `<strong>`, `<br>`. Avoid nested `<div>`, `<ul>`, or inline styles.

### Coordinates & Layout Rules
- **Frames** use board-level coordinates `(x, y)` with `origin: "center"`.
- **Child items** (`shapes`, `texts`, `sticky_notes`, `entities`) use `(x, y)` relative to the **top-left corner** of the parent frame, with `origin: "center"`.
- Leave at least `150px` at the top of each frame for its header and `60px` between elements.
- `scripts/miro.mjs layout` automatically recalculates frame positions to avoid colliding with existing frames on the board.
