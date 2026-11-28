import test from "node:test";
import assert from "node:assert/strict";
import { cockpitLifecycle, attentionPresentation } from "../src/cockpit/cockpitState.js";
import { validateDmsSession, saveDmsAuthSession, getDmsAuthToken, getStoredDmsDriver } from "../src/utils/authApi.js";
import { requestIdentityJson } from "../src/utils/identityEnrollmentApi.js";
import { createAlertOutbox } from "../src/dms/alertOutbox.js";
import { endDrivingSession } from "../src/utils/drivingSessionApi.js";

test("monitoring needs actual session id; pause, error and end never retain monitoring status", () => {
  assert.equal(cockpitLifecycle("active", {}, null), "AUTHORIZED");
  assert.equal(cockpitLifecycle("active", {}, 1), "MONITORING");
  assert.equal(cockpitLifecycle("locked", {}, 1), "SESSION_PAUSED");
  assert.equal(cockpitLifecycle("error", {}, 1), "ERROR");
  assert.equal(cockpitLifecycle("idle", { step: "SESSION_ENDED" }, null), "SESSION_ENDED");
  assert.equal(cockpitLifecycle("auth", { step: "VERIFYING" }, null), "VERIFYING");
});

test("unknown observation never becomes a normal driver indication", () => {
  assert.equal(attentionPresentation({ attention_state: "UNKNOWN" }, { status: "MODEL_UNAVAILABLE" }, true).level, "unknown");
  assert.equal(attentionPresentation({ attention_state: "NORMAL" }, {}, false).level, "unknown");
  assert.equal(attentionPresentation({ attention_state: "DROWSY" }, {}, true).level, "warning");
  assert.equal(attentionPresentation({ attention_state: "HIGH_RISK" }, {}, true).level, "critical");
});

test("late session validation cannot restore a previous driver's token", async () => {
  const savedFetch = globalThis.fetch, values = new Map();
  globalThis.window = { localStorage: { getItem: key => values.get(key), setItem: (key,v) => values.set(key,v), removeItem: key => values.delete(key) } };
  let complete;
  globalThis.fetch = () => new Promise(resolve => { complete = resolve; });
  try {
    saveDmsAuthSession("test-old-token", "driver-a");
    const pending = validateDmsSession("");
    saveDmsAuthSession("test-new-token", "driver-b");
    complete({ ok: true, status: 200, json: async () => ({ role: "driver", driver_id: "driver-a" }) });
    await pending;
    assert.equal(getDmsAuthToken(), "test-new-token"); assert.equal(getStoredDmsDriver(), "driver-b");
  } finally { globalThis.fetch = savedFetch; delete globalThis.window; }
});

test("identity timeout includes a response body that stalls after HTTP headers", async () => {
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => ({ ok: true, status: 200,
    json: () => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")), { once: true })) });
  try { await assert.rejects(requestIdentityJson("https://test.invalid", {}, { timeoutMs: 8 }), error => error.code === "request_timeout"); }
  finally { globalThis.fetch = savedFetch; }
});

test("session end sends pending and in-flight totals without mixing another session", async () => {
  const savedFetch = globalThis.fetch;
  let finishSend, captured;
  const outbox = createAlertOutbox({ send: () => new Promise(resolve => { finishSend = resolve; }) });
  try {
    outbox.enqueue(12, "drowsy"); outbox.enqueue(12, "drowsy");
    outbox.enqueue(12, "phone"); outbox.enqueue(13, "phone");
    globalThis.fetch = async (_url, init) => {
      captured = init;
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    };
    await endDrivingSession("https://test.invalid", 12, outbox.sessionTotals(12));
    assert.equal(captured.keepalive, true);
    assert.deepEqual(JSON.parse(captured.body), { session_id: 12,
      final_counts: { phone: 1, smoking: 0, drowsy: 2, yawning: 0, distraction: 0 } });
    assert.equal(outbox.pendingCount(), 3);
  } finally {
    outbox.dispose(); finishSend?.({ ok: true }); globalThis.fetch = savedFetch;
  }
});
