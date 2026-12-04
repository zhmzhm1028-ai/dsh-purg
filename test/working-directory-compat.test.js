import test from "node:test";
import assert from "node:assert/strict";
import { installWorkingDirectoryVariable } from "../lib/working-directory-compat.js";

function makeMockCtx({ initialWorkingDirectory } = {}) {
  const vars = new Map();
  const listeners = new Map();
  const services = new Map();
  if (initialWorkingDirectory !== undefined) {
    services.set("workingDirectory", initialWorkingDirectory);
  }

  return {
    vars,
    reflect: {
      get(name) {
        return services.get(name);
      },
    },
    systemPrompt: {
      variable(name, provider) {
        if (vars.has(name)) {
          throw new Error(`prompt variable "${name}" is already registered`);
        }
        vars.set(name, provider);
        return () => {
          vars.delete(name);
        };
      },
    },
    on(event, handler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(handler);
      return () => {
        listeners.get(event)?.delete(handler);
      };
    },
    provideWorkingDirectory(svc) {
      services.set("workingDirectory", svc);
      for (const fn of [...(listeners.get("internal/service") || [])]) {
        fn("workingDirectory", svc);
      }
    },
    listenerCount(event) {
      return listeners.get(event)?.size || 0;
    },
  };
}

test("<= 0.2.0 host (no workingDirectory service) skips cwd registration so AgentLoop succeeds", () => {
  const ctx = makeMockCtx();
  const dispose = installWorkingDirectoryVariable(ctx);

  assert.equal(ctx.vars.has("cwd"), false);
  assert.equal(ctx.__dshPurgeCwdVariable, undefined);

  // Subsequent AgentLoop activation registers `cwd` without duplicate error
  const agentDispose = ctx.systemPrompt.variable("cwd", () => "D:\\host-cwd");
  assert.equal(ctx.vars.get("cwd")(), "D:\\host-cwd");

  agentDispose();
  dispose();
  assert.equal(ctx.listenerCount("internal/service"), 0);
});

test(">= 0.2.1 host (workingDirectory already present) registers cwd immediately and reads directory.get", () => {
  const ctx = makeMockCtx({
    initialWorkingDirectory: {
      get(session) {
        return session?.id === "s1" ? "D:\\live-cd" : "";
      },
    },
  });

  const dispose = installWorkingDirectoryVariable(ctx);
  assert.equal(ctx.vars.has("cwd"), true);
  assert.equal(ctx.__dshPurgeCwdVariable, true);
  assert.equal(ctx.vars.get("cwd")({ agent: { session: { id: "s1", header: { cwd: "D:\\orig" } } } }), "D:\\live-cd");

  dispose();
  assert.equal(ctx.vars.has("cwd"), false);
  assert.equal(ctx.__dshPurgeCwdVariable, undefined);
});

test(">= 0.2.1 host (workingDirectory activates later) registers cwd once on internal/service and cleans up", () => {
  const ctx = makeMockCtx();
  const dispose = installWorkingDirectoryVariable(ctx);

  assert.equal(ctx.vars.has("cwd"), false);
  assert.equal(ctx.listenerCount("internal/service"), 1);

  ctx.provideWorkingDirectory({
    get() {
      return "D:\\late-wd";
    },
  });

  assert.equal(ctx.vars.has("cwd"), true);
  assert.equal(ctx.__dshPurgeCwdVariable, true);
  assert.equal(ctx.listenerCount("internal/service"), 0);
  assert.equal(ctx.vars.get("cwd")({ agent: { session: { id: "s2" } } }), "D:\\late-wd");

  // Idempotent on second call
  const dispose2 = installWorkingDirectoryVariable(ctx);
  dispose2();
  assert.equal(ctx.vars.has("cwd"), true);

  dispose();
  assert.equal(ctx.vars.has("cwd"), false);
  assert.equal(ctx.__dshPurgeCwdVariable, undefined);
});
