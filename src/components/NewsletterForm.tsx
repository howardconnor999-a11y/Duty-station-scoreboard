"use client";

import { FormEvent, useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not save that email.");
        return;
      }
      setStatus("ok");
      setMessage("You're on the Thursday brief list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@yourmail.com"
        className="min-h-12 flex-1 rounded-xl border border-sand bg-white px-4 text-base text-navy outline-none ring-navy focus:ring-2"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="min-h-12 rounded-xl bg-olive px-5 font-semibold text-white disabled:opacity-60"
      >
        {status === "saving" ? "Saving…" : "Get the brief"}
      </button>
      {message ? (
        <p
          className={`sm:basis-full ${status === "error" ? "text-red-800" : "text-olive"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
