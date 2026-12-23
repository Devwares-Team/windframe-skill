#!/usr/bin/env node
import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";

const BASE = "https://mcp.windframe.dev/api";
const usage = "Usage: windframe-context styles | themes | design|convert --style STYLE --color COLOR --prompt PROMPT\nSet WINDFRAME_API_KEY securely in the agent environment. Use --prompt-stdin for a multiline prompt.";
const fail = (error, status) => ({ error, ...(status ? { status } : {}) });

// Injected dependencies exist only for isolated local tests. The executable
// always uses the fixed HTTPS endpoint and refuses redirects.
export async function run(args, { env = process.env, fetchImpl = fetch, readStdin = async () => {
  process.stdin.setEncoding("utf8");
  let result = "";
  for await (const chunk of process.stdin) {
    result += chunk;
    if (result.length > 100_000) throw new Error("prompt_too_large");
  }
  return result;
} } = {}) {
  const [command, ...rest] = args;
  if (!command || command === "--help" || command === "-h") return { help: usage };
  if (!["styles","themes","design","convert"].includes(command)) return fail("invalid_command");
  const key = env.WINDFRAME_API_KEY?.trim();
  if (!key) return fail("missing_api_key");
  let body, route;
  if (command === "styles" || command === "themes") {
    if (rest.length) return fail("invalid_arguments");
    route = command === "styles" ? "ui-styles" : "themes";
  } else {
    const opts = {};
    for (let i = 0; i < rest.length; i++) {
      const flag = rest[i];
      if (!["--style","--color","--prompt","--prompt-stdin"].includes(flag) || flag in opts) return fail("invalid_arguments");
      if (flag === "--prompt-stdin") opts[flag] = true;
      else {
        const value = rest[++i];
        if (!value || value.startsWith("--")) return fail("invalid_arguments");
        opts[flag] = value;
      }
    }
    if (opts["--prompt"] && opts["--prompt-stdin"]) return fail("invalid_arguments");
    let prompt;
    try { prompt = opts["--prompt-stdin"] ? await readStdin() : opts["--prompt"]; }
    catch { return fail("prompt_input_unavailable"); }
    if (!prompt?.trim() || !opts["--style"]?.trim() || !opts["--color"]?.trim()) return fail("missing_required_body_fields");
    if (prompt.length > 100_000) return fail("prompt_too_large");
    body = { prompt, uiStyle: opts["--style"], primaryColor: opts["--color"] };
    route = command === "design" ? "design-context" : "conversion-context";
  }
  try {
    const response = await fetchImpl(BASE + "/" + route, {
      method: body ? "POST" : "GET",
      headers: { Authorization: "Bearer " + key, Accept: "application/json", ...(body ? {"Content-Type":"application/json"} : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      redirect: "error",
      signal: AbortSignal.timeout(65_000),
    });
    if (!response.ok) {
      // Allow only documented safe error codes, never reflect a raw body/key.
      const data = await response.json().catch(() => ({}));
      const known = ["missing_api_key","invalid_api_key","pro_plan_required","api_key_validation_unavailable","ui_styles_unavailable","ui_themes_unavailable","design_context_unavailable","missing_required_body_fields"];
      return fail(known.includes(data?.error) ? data.error : "request_failed", response.status);
    }
    const data = await response.json();
    if (body) {
      if (typeof data?.context !== "string" || !data.context.trim()) return fail("missing_context");
      return { context: data.context, ...(data.fonts !== undefined ? {fonts:data.fonts} : {}) };
    }
    const field = command === "styles" ? "styles" : "themes";
    return Array.isArray(data?.[field]) ? { [field]: data[field] } : fail("invalid_response");
  } catch {
    return fail("network_or_response_error");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const result = await run(process.argv.slice(2));
  if (result.error) {
    console.error(JSON.stringify(result));
    process.exitCode = 1;
  } else console.log(JSON.stringify(result));
}
