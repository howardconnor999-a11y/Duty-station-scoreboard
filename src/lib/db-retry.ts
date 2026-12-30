const TRANSIENT_MESSAGE_SNIPPETS = [
  "Client network socket disconnected before secure TLS connection was established",
  "Connection terminated unexpectedly",
  "Connection terminated due to connection timeout",
  "server closed the connection unexpectedly",
  "timeout exceeded when trying to connect",
  "server shutting down",
  "server is shutting down",
  "the database system is shutting down",
  "the database system is starting up",
  "the database system is in recovery mode",
  "the database system is not yet accepting connections",
  "terminating connection due to administrator command",
  "terminating connection because of crash of another server process",
  "Couldn't connect to compute node",
] as const;

const TRANSIENT_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EPIPE",
  "EAI_AGAIN",
  // Postgres operator-intervention / restart
  "57P01", // admin_shutdown
  "57P02", // crash_shutdown
  "57P03", // cannot_connect_now
  // Postgres connection exceptions that show up around a restart
  "08000", // connection_exception
  "08001", // sqlclient_unable_to_establish_sqlconnection
  "08003", // connection_does_not_exist
  "08006", // connection_failure
]);

const SHUTDOWN_RESTART_MESSAGE_SNIPPETS = [
  "server shutting down",
  "server is shutting down",
  "the database system is shutting down",
  "the database system is starting up",
  "the database system is in recovery mode",
  "the database system is not yet accepting connections",
  "terminating connection due to administrator command",
  "terminating connection because of crash of another server process",
  "Couldn't connect to compute node",
] as const;

const SHUTDOWN_RESTART_CODES = new Set(["57P01", "57P02", "57P03"]);

const CONNECT_TIMEOUT_MESSAGE_SNIPPETS = [
  "Connection terminated due to connection timeout",
  "timeout exceeded when trying to connect",
] as const;

export const READ_RETRY_BACKOFF_MS = 100;
/** Neon cold starts are typically a few hundred ms; wait longer than a dropped socket. */
export const SHUTDOWN_RETRY_BACKOFF_MS = 500;
/** A connect that already waited out the pool timeout needs a beat before Neon is ready. */
export const CONNECT_TIMEOUT_RETRY_BACKOFF_MS = 1_500;

type ErrorLike = {
  message?: unknown;
  code?: unknown;
  cause?: unknown;
};

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as ErrorLike).message;
    return typeof message === "string" ? message : String(error);
  }
  return String(error);
}

function errorCode(error: unknown): string | null {
  if (!error || typeof error !== "object" || !("code" in error)) return null;
  const code = (error as ErrorLike).code;
  return typeof code === "string" ? code : null;
}

function walkErrorChain(
  error: unknown,
  visit: (current: unknown) => boolean,
): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;

  while (current && !seen.has(current)) {
    seen.add(current);
    if (visit(current)) return true;
    current =
      current && typeof current === "object" && "cause" in current
        ? (current as ErrorLike).cause
        : null;
  }

  return false;
}

function messageMatches(message: string, snippets: readonly string[]): boolean {
  const normalized = message.toLowerCase();
  return snippets.some((snippet) => normalized.includes(snippet.toLowerCase()));
}

export function isShutdownRestartError(error: unknown): boolean {
  return walkErrorChain(error, (current) => {
    const code = errorCode(current);
    if (code && SHUTDOWN_RESTART_CODES.has(code)) return true;
    return messageMatches(errorMessage(current), SHUTDOWN_RESTART_MESSAGE_SNIPPETS);
  });
}

export function isConnectTimeoutError(error: unknown): boolean {
  return walkErrorChain(error, (current) =>
    messageMatches(errorMessage(current), CONNECT_TIMEOUT_MESSAGE_SNIPPETS),
  );
}

export function isTransientConnectionError(error: unknown): boolean {
  return walkErrorChain(error, (current) => {
    const code = errorCode(current);
    if (code && TRANSIENT_CODES.has(code)) return true;
    return messageMatches(errorMessage(current), TRANSIENT_MESSAGE_SNIPPETS);
  });
}

export function retryBackoffMs(error: unknown): number {
  if (isShutdownRestartError(error)) return SHUTDOWN_RETRY_BACKOFF_MS;
  if (isConnectTimeoutError(error)) return CONNECT_TIMEOUT_RETRY_BACKOFF_MS;
  return READ_RETRY_BACKOFF_MS;
}

export async function withTransientRetry<T>(
  operation: () => Promise<T>,
  options: {
    backoffMs?: number;
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!isTransientConnectionError(error)) throw error;
    const backoffMs = options.backoffMs ?? retryBackoffMs(error);
    const sleep =
      options.sleep ??
      ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
    await sleep(backoffMs);
    return await operation();
  }
}
