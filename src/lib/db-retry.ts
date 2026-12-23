const TRANSIENT_MESSAGE_SNIPPETS = [
  "Client network socket disconnected before secure TLS connection was established",
  "Connection terminated unexpectedly",
  "Connection terminated due to connection timeout",
  "server closed the connection unexpectedly",
  "timeout exceeded when trying to connect",
] as const;

const TRANSIENT_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EPIPE",
  "EAI_AGAIN",
]);

export const READ_RETRY_BACKOFF_MS = 100;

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

export function isTransientConnectionError(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;

  while (current && !seen.has(current)) {
    seen.add(current);
    const code = errorCode(current);
    if (code && TRANSIENT_CODES.has(code)) return true;

    const message = errorMessage(current);
    if (TRANSIENT_MESSAGE_SNIPPETS.some((snippet) => message.includes(snippet))) {
      return true;
    }

    current =
      current && typeof current === "object" && "cause" in current
        ? (current as ErrorLike).cause
        : null;
  }

  return false;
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
    const backoffMs = options.backoffMs ?? READ_RETRY_BACKOFF_MS;
    const sleep =
      options.sleep ??
      ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
    await sleep(backoffMs);
    return await operation();
  }
}
