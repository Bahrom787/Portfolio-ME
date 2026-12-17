export interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactField = keyof ContactValues;

/** Same rules in the browser and in tests. Returns the fields that are not valid. */
export function validateContact(values: ContactValues): ContactField[] {
  const invalid: ContactField[] = [];
  if (values.name.trim().length < 2) invalid.push("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) invalid.push("email");
  if (values.subject.trim().length < 3) invalid.push("subject");
  if (values.message.trim().length < 10) invalid.push("message");
  return invalid;
}

/** A human needs a few seconds to fill in four fields; a script does not. */
export const MIN_FILL_TIME_MS = 3000;

export type SendResult = "sent" | "failed" | "network";

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

/**
 * Posts the message as JSON to the configured form service (Formspree,
 * Web3Forms or any endpoint with the same contract) and reports what really
 * happened.
 */
export async function sendContact(endpoint: string, accessKey: string, values: ContactValues, fetchImpl: FetchLike): Promise<SendResult> {
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        ...(accessKey ? { access_key: accessKey } : {}),
      }),
    });
    if (!response.ok) return "failed";
    const body = (await response.json().catch(() => null)) as { success?: boolean; ok?: boolean } | null;
    // Web3Forms answers 200 with { success: false } on some errors.
    if (body && (body.success === false || body.ok === false)) return "failed";
    return "sent";
  } catch {
    return "network";
  }
}
