const DISPOSABLE_DOMAINS = [
  "mailinator.com",
  "yopmail.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "10minutemail.com",
  "tempmail.com",
  "throwaway.email",
];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isBlockedSignupEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  const [local, domain] = normalized.split("@");
  if (!local || !domain) return true;
  if (local === "test" || local.startsWith("test+") || local.startsWith("test.")) {
    return true;
  }
  if (local === "fake" || local.startsWith("fake+") || local === "asdf") {
    return true;
  }
  if (
    domain === "example.com" ||
    domain === "example.org" ||
    domain === "test.com" ||
    domain.endsWith(".example.com")
  ) {
    return true;
  }
  if (DISPOSABLE_DOMAINS.includes(domain)) return true;
  if (
    domain.startsWith("guerrillamail.") ||
    domain.startsWith("10minutemail.") ||
    domain.startsWith("tempmail.") ||
    domain.startsWith("throwaway.")
  ) {
    return true;
  }
  return false;
}

export async function addResendAudienceContact(email: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!apiKey || !audienceId) return;

  const response = await fetch(
    `https://api.resend.com/audiences/${audienceId}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    },
  );

  if (!response.ok && response.status !== 409) {
    const body = await response.text();
    throw new Error(`Resend audience error ${response.status}: ${body}`);
  }
}

export async function sendOwnerEmail(options: {
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const owner = process.env.OWNER_EMAIL;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !owner || !from) return;

  const to = [owner];
  if (process.env.BOT_EMAIL) to.push(process.env.BOT_EMAIL);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": options.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend send error ${response.status}: ${body}`);
  }
}
