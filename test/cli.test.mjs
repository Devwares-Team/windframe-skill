import test from "node:test";
import assert from "node:assert/strict";
import { run } from "../skills/windframe/scripts/windframe-context.mjs";
const env = {WINDFRAME_API_KEY:"fixture-test-only"};
const data = value => new Response(JSON.stringify(value));
test("styles, themes use fixed host, auth, and no redirects", async () => {
  for (const [command, path, field] of [["styles","ui-styles","styles"],["themes","themes","themes"]]) {
    const result = await run([command], {env, fetchImpl: async (url, options) => {
      assert.equal(url, "https://mcp.windframe.dev/api/" + path);
      assert.equal(options.headers.Authorization, "Bearer fixture-test-only");
      assert.equal(options.redirect, "error");
      return data({[field]:["value"]});
    }});
    assert.deepEqual(result, {[field]:["value"]});
  }
});
test("dedicated conversion and design, stdin and fonts", async () => {
  for (const [command, path] of [["design","design-context"],["convert","conversion-context"]]) {
    const result = await run([command,"--style","Linear","--color","blue","--prompt-stdin"], {env, readStdin:async()=> "fixture\nrequest", fetchImpl: async (url, options) => {
      assert.equal(url, "https://mcp.windframe.dev/api/" + path);
      assert.deepEqual(JSON.parse(options.body), {prompt:"fixture\nrequest",uiStyle:"Linear",primaryColor:"blue"});
      return data({context:"guidance",fonts:["Inter"]});
    }});
    assert.deepEqual(result,{context:"guidance",fonts:["Inter"]});
  }
});
test("missing key, bad args, plan restriction, unknown error and missing context", async () => {
  assert.deepEqual(await run(["styles"], {env:{}}),{error:"missing_api_key"});
  assert.deepEqual(await run(["design"], {env}),{error:"missing_required_body_fields"});
  assert.deepEqual(await run(["styles"], {env, fetchImpl:async()=>new Response(JSON.stringify({error:"pro_plan_required"}),{status:403})}), {error:"pro_plan_required",status:403});
  assert.deepEqual(await run(["styles"], {env, fetchImpl:async()=>new Response(JSON.stringify({error:env.WINDFRAME_API_KEY}),{status:500})}), {error:"request_failed",status:500});
  assert.deepEqual(await run(["design","--style","Linear","--color","blue","--prompt","fixture"], {env, fetchImpl:async()=>data({fonts:[]})}), {error:"missing_context"});
});
