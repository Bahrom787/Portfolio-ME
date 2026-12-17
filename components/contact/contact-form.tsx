"use client";

import { useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { MIN_FILL_TIME_MS, sendContact, validateContact, type ContactField, type ContactValues } from "@/lib/contact";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Phase = "idle" | "sending" | "sent" | "failed" | "network";

const empty: ContactValues = { name: "", email: "", subject: "", message: "" };

/**
 * A working contact form. It is rendered only when a form service is
 * configured (NEXT_PUBLIC_CONTACT_ENDPOINT); otherwise the page shows links.
 * Spam protection: a hidden honeypot field and a minimum fill time.
 */
export function ContactForm({ endpoint, accessKey, labels }: { endpoint: string; accessKey: string; labels: Dictionary["contact"] }) {
  const [values, setValues] = useState<ContactValues>(empty);
  const [invalid, setInvalid] = useState<ContactField[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const honeypot = useRef<HTMLInputElement>(null);
  const [mountedAt] = useState(() => Date.now());

  const messages: Record<ContactField, string> = {
    name: labels.invalidName,
    email: labels.invalidEmail,
    subject: labels.invalidSubject,
    message: labels.invalidMessage,
  };

  const set = (field: ContactField) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (invalid.includes(field)) setInvalid((current) => current.filter((f) => f !== field));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase === "sending") return;
    const errors = validateContact(values);
    setInvalid(errors);
    if (errors.length) {
      setPhase("idle");
      document.getElementById(`contact-${errors[0]}`)?.focus();
      return;
    }
    // Bots fill hidden fields and submit instantly; such a message is not sent.
    if (honeypot.current?.value || Date.now() - mountedAt < MIN_FILL_TIME_MS) {
      setPhase("failed");
      return;
    }
    setPhase("sending");
    const result = await sendContact(endpoint, accessKey, values, (url, init) => fetch(url, init));
    if (result === "sent") {
      setValues(empty);
      setPhase("sent");
    } else {
      setPhase(result);
    }
  };

  const field = (name: ContactField, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const bad = invalid.includes(name);
    return (
      <div>
        <label htmlFor={`contact-${name}`} className="mb-2 block text-sm">
          {label}
        </label>
        <input
          id={`contact-${name}`}
          name={name}
          value={values[name]}
          onChange={set(name)}
          required
          aria-invalid={bad || undefined}
          aria-describedby={bad ? `contact-${name}-error` : undefined}
          className={cn(
            "h-12 w-full rounded-control border bg-surface px-4 text-base outline-none transition-colors focus-visible:border-accent",
            bad ? "border-red-500" : "border-line",
          )}
          {...props}
        />
        {bad ? (
          <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-red-500">
            {messages[name]}
          </p>
        ) : null}
      </div>
    );
  };

  const messageBad = invalid.includes("message");

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5" aria-labelledby="contact-form-title">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", labels.name, { type: "text", autoComplete: "name", maxLength: 100 })}
        {field("email", labels.email, { type: "email", autoComplete: "email", inputMode: "email", maxLength: 200 })}
      </div>
      {field("subject", labels.subject, { type: "text", maxLength: 150 })}
      <div>
        <label htmlFor="contact-message" className="mb-2 block text-sm">
          {labels.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={set("message")}
          required
          maxLength={5000}
          aria-invalid={messageBad || undefined}
          aria-describedby={messageBad ? "contact-message-error" : undefined}
          className={cn(
            "w-full resize-y rounded-control border bg-surface px-4 py-3 text-base outline-none transition-colors focus-visible:border-accent",
            messageBad ? "border-red-500" : "border-line",
          )}
        />
        {messageBad ? (
          <p id="contact-message-error" className="mt-1.5 text-sm text-red-500">
            {messages.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people and from assistive technology. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Company
          <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={phase === "sending"} className={buttonClass({ size: "lg" })}>
          {phase === "sending" ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
          {phase === "sending" ? labels.sending : labels.send}
        </button>
        <p role="status" aria-live="polite" className="min-h-6 text-[0.9375rem]">
          {phase === "sent" ? (
            <span className="inline-flex items-center gap-2 text-emerald-500">
              <CircleCheck aria-hidden className="size-4" />
              {labels.success}
            </span>
          ) : phase === "failed" || phase === "network" ? (
            <span className="inline-flex items-center gap-2 text-red-500">
              <CircleAlert aria-hidden className="size-4" />
              {phase === "network" ? labels.errorNetwork : labels.error}
            </span>
          ) : null}
        </p>
      </div>
    </form>
  );
}
