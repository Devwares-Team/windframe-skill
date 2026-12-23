# Windframe Agent Skills

Agent skills for [Windframe](https://windframe.dev), the AI-powered web UI builder.

## Skills

| Skill | Description |
| ----- | ----------- |
| [windframe](./skills/windframe/) | Build, extend, and restyle web interfaces using live Windframe design context |

## Installation

Browse and install interactively:

```bash
npx skills add https://github.com/Devwares-Team/windframe-skill
```

Install Windframe directly:

```bash
npx skills add https://github.com/Devwares-Team/windframe-skill --skill windframe
```

Reload skills or restart the agent after installation. If your agent does not discover the skill, point it at the installed `SKILL.md`.

## Requirements

Choose either access method:
- [Windframe MCP](https://windframe.dev/mcp): OAuth sign-in, limited free pass or Pro access. Endpoint: https://mcp.windframe.dev/mcp.
- REST/CLI: Windframe Pro with a key created in [API Keys](https://app.windframe.dev/account?t=api-keys), securely injected as WINDFRAME_API_KEY. See [key setup](skills/windframe/references/authentication.md). Never paste keys into chat or commit them.

## Local CLI (Node.js 18+)

The skill includes a dependency-free CLI for macOS, Linux and Windows. After installing the skill, run its script using Node, or install the CLI from a trusted local repository checkout with `npm install -g .`. No npm registry publication is implied.

```bash
windframe-context styles
windframe-context themes
windframe-context design --style Linear --color blue --prompt "A pricing page"
windframe-context convert --style Linear --color blue --prompt "Restyle the current dashboard"
```

Only use example style/color combinations if the user selected them. For multiline prompts pass --prompt-stdin. The output is JSON; use context and fonts to generate UI in the project. Missing, invalid or restricted keys produce a safe error on stderr and a nonzero exit. MCP remains available without the CLI.

## Usage

In agents that expose skills as slash commands:

```text
/windframe create a pricing page
/windframe redesign this screen
```
