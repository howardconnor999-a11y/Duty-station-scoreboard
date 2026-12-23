import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  isTransientConnectionError,
  READ_RETRY_BACKOFF_MS,
  withTransientRetry,
} from "../src/lib/db-retry.ts";

const dbSource = readFileSync(new URL("../src/lib/db.ts", import.meta.url), "utf8");

const TLS_DISCONNECT =
  "Client network socket disconnected before secure TLS connection was established";
const CONNECTION_DROPPED = "Connection terminated unexpectedly";

describe("isTransientConnectionError", () => {
  it("matches the production TLS disconnect and dropped-connection messages", () => {
    assert.equal(isTransientConnectionError(new Error(TLS_DISCONNECT)), true);
    assert.equal(isTransientConnectionError(new Error(CONNECTION_DROPPED)), true);
  });

  it("matches nested causes and common socket codes", () => {
    const wrapped = new Error("query failed");
    wrapped.cause = Object.assign(new Error(TLS_DISCONNECT), { code: "ECONNRESET" });
    assert.equal(isTransientConnectionError(wrapped), true);
    assert.equal(
      isTransientConnectionError(Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" })),
      true,
    );
  });

  it("leaves non-transient database errors unchanged", () => {
    assert.equal(
      isTransientConnectionError(new Error('duplicate key value violates unique constraint "signups_email_key"')),
      false,
    );
    assert.equal(
      isTransientConnectionError(new Error('relation "entries" does not exist')),
      false,
    );
    assert.equal(isTransientConnectionError(new Error("password authentication failed")), false);
  });
});

describe("withTransientRetry", () => {
  it("retries a transient read failure once after the short backoff", async () => {
    let attempts = 0;
    const sleeps: number[] = [];

    const result = await withTransientRetry(
      async () => {
        attempts += 1;
        if (attempts === 1) throw new Error(TLS_DISCONNECT);
        return "sponsor";
      },
      {
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      },
    );

    assert.equal(result, "sponsor");
    assert.equal(attempts, 2);
    assert.deepEqual(sleeps, [READ_RETRY_BACKOFF_MS]);
  });

  it("does not retry a successful read", async () => {
    let attempts = 0;
    const result = await withTransientRetry(async () => {
      attempts += 1;
      return [{ slug: "fort-bragg" }];
    });
    assert.deepEqual(result, [{ slug: "fort-bragg" }]);
    assert.equal(attempts, 1);
  });

  it("does not retry non-transient errors", async () => {
    let attempts = 0;
    await assert.rejects(
      () =>
        withTransientRetry(async () => {
          attempts += 1;
          throw new Error('duplicate key value violates unique constraint "signups_email_key"');
        }),
      /duplicate key value/,
    );
    assert.equal(attempts, 1);
  });

  it("gives up after one retry when the connection error persists", async () => {
    let attempts = 0;
    await assert.rejects(
      () =>
        withTransientRetry(
          async () => {
            attempts += 1;
            throw new Error(CONNECTION_DROPPED);
          },
          { sleep: async () => undefined },
        ),
      /Connection terminated unexpectedly/,
    );
    assert.equal(attempts, 2);
  });

  it("retries reads through queryRead and leaves writes on the non-retrying query helper", () => {
    const queryFn = dbSource.match(
      /\/\*\* Writes and other non-idempotent statements\. Never retries\. \*\/[\s\S]*?^}/m,
    )?.[0];
    const queryReadFn = dbSource.match(
      /\/\*\* Idempotent reads\.[^*]*\*\/[\s\S]*?^}/m,
    )?.[0];

    assert.ok(queryFn);
    assert.ok(queryReadFn);
    assert.match(queryReadFn, /withTransientRetry/);
    assert.doesNotMatch(queryFn, /withTransientRetry/);
  });
});
