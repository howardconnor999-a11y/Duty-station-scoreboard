import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  CONNECT_TIMEOUT_RETRY_BACKOFF_MS,
  isConnectTimeoutError,
  isShutdownRestartError,
  isTransientConnectionError,
  READ_RETRY_BACKOFF_MS,
  retryBackoffMs,
  SHUTDOWN_RETRY_BACKOFF_MS,
  withTransientRetry,
} from "../src/lib/db-retry.ts";

const dbSource = readFileSync(new URL("../src/lib/db.ts", import.meta.url), "utf8");
const writeRouteSources = [
  "../src/lib/submit-review.ts",
  "../src/app/api/submit/route.ts",
  "../src/app/api/submissions/route.ts",
  "../src/app/api/signup/route.ts",
  "../src/app/api/questions/route.ts",
  "../src/app/api/questions/[id]/answers/route.ts",
  "../src/app/api/sponsor-inquiry/route.ts",
  "../src/app/api/search-miss/route.ts",
  "../src/app/api/pageview/route.ts",
].map((relativePath) => ({
  relativePath,
  source: readFileSync(new URL(relativePath, import.meta.url), "utf8"),
}));

const TLS_DISCONNECT =
  "Client network socket disconnected before secure TLS connection was established";
const CONNECTION_DROPPED = "Connection terminated unexpectedly";
const SERVER_SHUTTING_DOWN = "server shutting down";
const CONNECT_TIMEOUT = "Connection terminated due to connection timeout";
const POOL_CONNECT_TIMEOUT = "timeout exceeded when trying to connect";
const stationsSource = readFileSync(new URL("../src/lib/stations.ts", import.meta.url), "utf8");
const sponsorLoaderSource = readFileSync(
  new URL("../src/components/SponsorBarLoader.tsx", import.meta.url),
  "utf8",
);
const adminSponsorsSource = readFileSync(
  new URL("../src/app/api/admin/sponsors/route.ts", import.meta.url),
  "utf8",
);

describe("isTransientConnectionError", () => {
  it("matches the production TLS disconnect and dropped-connection messages", () => {
    assert.equal(isTransientConnectionError(new Error(TLS_DISCONNECT)), true);
    assert.equal(isTransientConnectionError(new Error(CONNECTION_DROPPED)), true);
    assert.equal(isTransientConnectionError(new Error(CONNECT_TIMEOUT)), true);
    assert.equal(isTransientConnectionError(new Error(POOL_CONNECT_TIMEOUT)), true);
    assert.equal(isConnectTimeoutError(new Error(CONNECT_TIMEOUT)), true);
    assert.equal(isConnectTimeoutError(new Error(POOL_CONNECT_TIMEOUT)), true);
  });

  it("matches the production server shutting down message and restart SQLSTATEs", () => {
    assert.equal(isTransientConnectionError(new Error(SERVER_SHUTTING_DOWN)), true);
    assert.equal(isTransientConnectionError(new Error("The server is shutting down")), true);
    assert.equal(isShutdownRestartError(new Error("The server is shutting down")), true);
    assert.equal(
      isTransientConnectionError(new Error("the database system is shutting down")),
      true,
    );
    assert.equal(
      isTransientConnectionError(new Error("the database system is starting up")),
      true,
    );
    assert.equal(
      isTransientConnectionError(
        new Error("terminating connection due to administrator command"),
      ),
      true,
    );
    assert.equal(
      isTransientConnectionError(
        Object.assign(new Error(SERVER_SHUTTING_DOWN), { code: "57P01" }),
      ),
      true,
    );
    assert.equal(
      isTransientConnectionError(
        Object.assign(new Error("terminating connection because of crash of another server process"), {
          code: "57P02",
        }),
      ),
      true,
    );
    assert.equal(
      isTransientConnectionError(
        Object.assign(new Error("the database system is starting up"), { code: "57P03" }),
      ),
      true,
    );
    assert.equal(
      isTransientConnectionError(Object.assign(new Error("connection failure"), { code: "08006" })),
      true,
    );
  });

  it("matches nested causes and common socket codes", () => {
    const wrapped = new Error("query failed");
    wrapped.cause = Object.assign(new Error(TLS_DISCONNECT), { code: "ECONNRESET" });
    assert.equal(isTransientConnectionError(wrapped), true);
    assert.equal(
      isTransientConnectionError(Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" })),
      true,
    );

    const shutdownWrap = new Error("getStations failed");
    shutdownWrap.cause = Object.assign(new Error(SERVER_SHUTTING_DOWN), { code: "57P01" });
    assert.equal(isTransientConnectionError(shutdownWrap), true);
    assert.equal(isShutdownRestartError(shutdownWrap), true);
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
    assert.equal(
      isTransientConnectionError(
        Object.assign(new Error("password authentication failed for user"), { code: "28P01" }),
      ),
      false,
    );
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

  it("retries a server shutting down read once after the restart backoff", async () => {
    let attempts = 0;
    const sleeps: number[] = [];

    const result = await withTransientRetry(
      async () => {
        attempts += 1;
        if (attempts === 1) {
          throw Object.assign(new Error(SERVER_SHUTTING_DOWN), { code: "57P01" });
        }
        return [{ slug: "fort-bragg" }];
      },
      {
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      },
    );

    assert.deepEqual(result, [{ slug: "fort-bragg" }]);
    assert.equal(attempts, 2);
    assert.deepEqual(sleeps, [SHUTDOWN_RETRY_BACKOFF_MS]);
    assert.equal(retryBackoffMs(new Error(SERVER_SHUTTING_DOWN)), SHUTDOWN_RETRY_BACKOFF_MS);
    assert.equal(retryBackoffMs(new Error(TLS_DISCONNECT)), READ_RETRY_BACKOFF_MS);
    assert.equal(retryBackoffMs(new Error(CONNECT_TIMEOUT)), CONNECT_TIMEOUT_RETRY_BACKOFF_MS);
    assert.equal(retryBackoffMs(new Error(POOL_CONNECT_TIMEOUT)), CONNECT_TIMEOUT_RETRY_BACKOFF_MS);
  });

  it("retries a Neon connect timeout once after the cold-start backoff", async () => {
    let attempts = 0;
    const sleeps: number[] = [];

    const result = await withTransientRetry(
      async () => {
        attempts += 1;
        if (attempts === 1) throw new Error(CONNECT_TIMEOUT);
        return [{ slug: "acme" }];
      },
      {
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      },
    );

    assert.deepEqual(result, [{ slug: "acme" }]);
    assert.equal(attempts, 2);
    assert.deepEqual(sleeps, [CONNECT_TIMEOUT_RETRY_BACKOFF_MS]);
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

  it("gives up after one retry when shutdown persists", async () => {
    let attempts = 0;
    await assert.rejects(
      () =>
        withTransientRetry(
          async () => {
            attempts += 1;
            throw new Error(SERVER_SHUTTING_DOWN);
          },
          { sleep: async () => undefined },
        ),
      /server shutting down/,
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

  it("retries idempotent schema setup and clears a failed schema promise", () => {
    assert.match(dbSource, /await withTransientRetry\(\(\) => initializeSchema\(db\)\)/);
    assert.match(dbSource, /schemaPromise = null/);
  });

  it("does not retry review, question, signup, or sponsor writes", () => {
    for (const { relativePath, source } of writeRouteSources) {
      assert.doesNotMatch(
        source,
        /withTransientRetry/,
        `${relativePath} must not retry writes`,
      );
      if (
        relativePath.endsWith("signup/route.ts") ||
        relativePath.endsWith("questions/route.ts") ||
        relativePath.endsWith("sponsor-inquiry/route.ts") ||
        relativePath.endsWith("submit-review.ts")
      ) {
        assert.doesNotMatch(
          source,
          /queryRead/,
          `${relativePath} writes must not go through queryRead`,
        );
      }
    }

    const answersRoute = writeRouteSources.find((entry) =>
      entry.relativePath.endsWith("answers/route.ts"),
    );
    assert.ok(answersRoute);
    assert.match(answersRoute.source, /queryRead/);
    assert.match(answersRoute.source, /INSERT INTO station_answers/);
    assert.match(
      answersRoute.source,
      /await getPool\(\)\?\.query\(\s*`INSERT INTO station_answers/,
    );
  });

  it("keeps a module-level Fluid pool and waits longer for Neon cold starts", () => {
    assert.match(dbSource, /attachDatabasePool\(pool\)/);
    assert.match(dbSource, /POOL_CONNECTION_TIMEOUT_MS = 20_000/);
    assert.match(dbSource, /POOL_IDLE_TIMEOUT_MS = 5_000/);
    assert.match(dbSource, /let pool: Pool \| null = null/);
  });

  it("caches the sponsor banner remotely and fails soft without caching errors", () => {
    assert.match(stationsSource, /"use cache: remote"/);
    assert.match(stationsSource, /cacheTag\(ACTIVE_SPONSOR_CACHE_TAG\)/);
    assert.match(stationsSource, /cacheLife\(\{ stale: 60, revalidate: 120, expire: 300 \}\)/);
    assert.match(stationsSource, /throw error/);
    assert.match(sponsorLoaderSource, /catch \(error\)/);
    assert.match(sponsorLoaderSource, /let sponsor: ActiveSponsor \| null = null/);
    assert.match(adminSponsorsSource, /revalidateTag\(ACTIVE_SPONSOR_CACHE_TAG, \{ expire: 0 \}\)/);
  });
});
