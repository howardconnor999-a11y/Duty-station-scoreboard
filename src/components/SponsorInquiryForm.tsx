"use client";

import { FormEvent, useState } from "react";

export function SponsorInquiryForm() {
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    website: "",
    notes: "",
  });
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    try {
      const response = await fetch("/api/sponsor-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not send inquiry.");
        return;
      }
      setStatus("ok");
      setMessage("Thanks. We will follow up by email.");
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {(
        [
          ["name", "Name"],
          ["company", "Company"],
          ["email", "Email"],
          ["website", "Website"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block text-sm font-medium text-navy">
          {label}
          <input
            required={key !== "website"}
            type={key === "email" ? "email" : "text"}
            value={form[key]}
            onChange={(event) =>
              setForm((current) => ({ ...current, [key]: event.target.value }))
            }
            className="mt-2 min-h-12 w-full rounded-xl border border-sand bg-white px-3"
          />
        </label>
      ))}
      <label className="block text-sm font-medium text-navy">
        Target week / notes
        <textarea
          value={form.notes}
          onChange={(event) =>
            setForm((current) => ({ ...current, notes: event.target.value }))
          }
          className="mt-2 min-h-24 w-full rounded-xl border border-sand bg-white px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={status === "saving"}
        className="min-h-12 w-full rounded-xl bg-navy font-semibold text-white disabled:opacity-50"
      >
        {status === "saving" ? "Sending…" : "Get in touch"}
      </button>
      {message ? (
        <p className={status === "error" ? "text-red-800" : "text-olive"} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
