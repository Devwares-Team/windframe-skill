<div align="center">

# Windframe Agent Skills

Give your coding agent access to Windframe's curated UI design context so it
can build polished, consistent interfaces in your existing frontend stack.

[Windframe](https://windframe.dev) · [Windframe MCP](https://windframe.dev/mcp) · [Create an API key](https://app.windframe.dev/account?t=api-keys)

</div>

## Quick start

### 1. Install the skill

```bash
npx skills add https://github.com/Devwares-Team/windframe-skill --skill windframe
```

Choose your coding agent when prompted. For an explicit project install, add
`--project --agent codex` or `--project --agent claude-code`; use `--global`
only if you want the skill available across projects. Reload skills or restart
the agent if needed. The repository includes the [Windframe skill](skills/windframe/SKILL.md),
REST/CLI and MCP references, and local context CLI. It does not replace the
agent's own code generation or modify your existing app automatically.

### 2. Choose how to connect

| Connection | Who can use it | What you need |
| --- | --- | --- |
| Windframe MCP | Verified Pro users and limited free-pass access | Native OAuth sign-in; no API key |
| Windframe API / CLI | Verified Windframe Pro users | API key securely available as WINDFRAME_API_KEY |

**Option A: Native MCP.** Connect to https://mcp.windframe.dev/mcp in your MCP
client and complete Windframe's OAuth sign-in. Use the installed skill to fetch
live styles and themes, select the design direction, and retrieve the relevant
design or conversion context. Native free access is limited; exhausted passes
do not reset.

**Option B: Pro API key.** For an agent that can make HTTP requests or run a
terminal CLI:

1. Sign in at [Windframe → Account → API Keys](https://app.windframe.dev/account?t=api-keys).
2. Enter a descriptive name (e.g. Codex agent), click **Create API Key**, then **Copy**.
3. Keep the key somewhere secure and click **Done** to dismiss the one-time display.
4. Set WINDFRAME_API_KEY in your agent's environment and restart or reload the
   agent as needed. Never paste the key into a chat, command argument or project file.

![Illustrative API Keys flow showing the copied confirmation, with an intentionally invalid synthetic key](docs/images/api-keys-copy-example.png)

*The example uses a synthetic fixture and an invalid placeholder key, not a real account credential.*

Use [secure key setup instructions](skills/windframe/references/authentication.md)
for Bash, PowerShell, secret managers and verifying environment inheritance.
If the API Keys tab is unavailable, use native MCP or wait for the matching
app/API release; do not invent a key or bypass account restrictions.

### 3. Ask your agent to build or restyle UI

```text
/windframe create a clean pricing page
/windframe redesign this dashboard in our existing project
```

The agent fetches available design styles and color themes, recommends a few
directions, and uses your selection to retrieve live Windframe context.
It applies the context to your actual framework and project conventions.

## Terminal CLI

If you have Node.js 18+, you can invoke the included CLI directly from the
installed skill's directory:

```bash
node scripts/windframe-context.mjs styles
node scripts/windframe-context.mjs themes
```

Or install it from a trusted local checkout:

```bash
git clone https://github.com/Devwares-Team/windframe-skill.git
cd windframe-skill
npm install -g .
windframe-context styles
windframe-context themes
```

No npm registry package is currently published by this repository. The CLI
uses the same Pro API key from your environment. After selecting a valid style
and theme from the live lists, use the separate design or conversion command:

```bash
windframe-context design --style Linear --color blue --prompt "A pricing page"
windframe-context convert --style Linear --color blue --prompt "Restyle my dashboard"
```

For longer prompts, use `--prompt-stdin`. A successful command returns JSON
with context and optional font metadata. Errors use stderr and nonzero exit
without echoing keys. The CLI returns design guidance, not finished code; your
agent uses the context to produce an implementation.

## How this fits your workflow

- Choose live UI styles and colors rather than hard-coding assumptions.
- Request design context for new screens, or conversion context for existing UI.
- Use your project framework, styling conventions and component architecture.
- Preserve functionality when restyling; inspect responsive layouts and run project tests.
- MCP clients retrieve large context in verified chunks; REST/CLI clients can save
  a single JSON response locally and read it in manageable portions.

## References

- [Skill workflow](skills/windframe/SKILL.md)
- [MCP tools and chunked context](skills/windframe/references/tools.md)
- [REST API and CLI](skills/windframe/references/api.md)
- [Secure key configuration](skills/windframe/references/authentication.md)
- [Styles and themes](skills/windframe/references/styles.md)
- [Troubleshooting and anti-patterns](skills/windframe/references/anti-patterns.md)

## Development

Run the isolated CLI fixture tests with `npm test`.
