# Windframe HTTP API

Read this when making requests or diagnosing failures. This is the Pro API-key path; native MCP OAuth is an alternative.

## Contract

Base URL: `https://mcp.windframe.dev/api`.

Authenticate with `Authorization: Bearer` populated from `WINDFRAME_API_KEY` inside the HTTP client. `x-api-key` is also supported; use one header, not both.

- `GET /ui-styles` returns `{ "styles": ["..."] }`. Use live values and any returned metadata.
- `GET /themes` returns live Tailwind themes.
- `POST /design-context` (new designs) and `POST /conversion-context` (restyle) each require nonempty string fields `prompt`, `uiStyle`, and `primaryColor`. Send JSON with `Content-Type: application/json`.
- Design context is returned inline as a string, with optional `fonts` of unspecified shape. Apply it to project code. A success status without usable context is incomplete, not successful UI generation.

## Request examples

These examples describe the HTTP format. Read `WINDFRAME_API_KEY` from the environment inside the available HTTP client and use its value in the header. Do not put the expanded key in tool arguments or logs, enable verbose HTTP tracing, or forward credentials across redirects.

### Fetch styles and validate access

```http
GET https://mcp.windframe.dev/api/ui-styles
Authorization: Bearer <WINDFRAME_API_KEY>
Accept: application/json
```

Response:

```json
{
  "styles": ["..."]
}
```

Use actual style values from the response. Present recommendations only for choices the user has not already supplied.

### Fetch design context

After the user chooses a live style and primary color:

```http
POST https://mcp.windframe.dev/api/design-context
Authorization: Bearer <WINDFRAME_API_KEY>
Content-Type: application/json

{
  "prompt": "Specific UI brief with relevant project constraints",
  "uiStyle": "User-selected live style",
  "primaryColor": "User-selected color"
}
```

Response:

```json
{
  "context": "Inline design guidance"
}
```

The response may also include `fonts`. Send only relevant project context, excluding secrets. Apply the returned guidance and fonts in the project; do not present the response as finished UI.

## Errors and recovery

| Evidence | Next action |
| --- | --- |
| Local missing key or 401 `missing_api_key` | Follow [authentication.md](authentication.md); check environment inheritance/header setup. |
| 401 `invalid_api_key` | Have the user verify or replace the locally configured key. Do not ask for it in chat. |
| 403 `pro_plan_required` | Explain the plan restriction and link [Windframe pricing](https://windframe.dev/pricing). Do not retry unchanged. |
| Network, DNS, TLS, timeout | Report connectivity failure, not invalid credentials. |
| 502 `api_key_validation_unavailable` | Validation service failure; do not rotate a key solely for this error. |
| 502 `ui_styles_unavailable` or `design_context_unavailable` | Report the Windframe service failure. |
| 400 `missing_required_body_fields` | Correct missing/empty prompt, style, or color fields, then retry. |
| Explicit rejected style/color | Ask for a valid alternative; never silently substitute. |
| Other status, redirect, or malformed success | Report the safe status/classification and uncertainty; do not invent an auth diagnosis. |

Retry transient read-only GET failures at most once, retaining the task and selections. Avoid an automatic POST retry after an ambiguous timeout because it may already have run. After setup or recovery, validate with styles and resume.

Validator 400/401 indicates an invalid key; validator outages map to 502. A previously working key suddenly failing does not by itself prove revocation.

## Compatibility limits

The API requires the validated plan value `pro`; do not promise Team eligibility without confirmation from Windframe. Color handling follows [styles.md](styles.md).

## CLI

Run `node scripts/windframe-context.mjs --help` from the installed skill directory, or install from a local repository checkout and use `windframe-context`. Node 18+ required. Commands: styles, themes, design, convert. Pass --style, --color, and --prompt (or --prompt-stdin) for design/convert. A successful command emits one JSON object, with context and optional fonts. Handle large context by redirecting stdout to a secure local temporary file and reading in manageable portions. Do not put secret values in command arguments or prompt text.

For conversion send the same request body to POST /conversion-context, not the design endpoint. This returns the backend's dedicated conversion guidance. Use the user's existing UI requirements when applying it.
