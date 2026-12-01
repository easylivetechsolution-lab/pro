import type { EmailLogEntry } from '../src/data/aiOpsTypes.ts';

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.NORTHLINE_EMAIL_FROM?.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function deliverNorthlineEmail(email: EmailLogEntry): Promise<{ providerMessageId: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.NORTHLINE_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    throw new Error('Email delivery is not configured. Add RESEND_API_KEY and NORTHLINE_EMAIL_FROM on the API host.');
  }
  if (email.status === 'Sent') {
    return { providerMessageId: email.providerMessageId ?? email.id };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `northline-email/${email.id}`,
      },
      body: JSON.stringify({
        from,
        to: [email.toEmail],
        subject: email.subject,
        text: email.body,
        html: `<p>${escapeHtml(email.body).replace(/\r?\n/g, '<br>')}</p>`,
      }),
      signal: controller.signal,
    });
    const responseBody = await response.json().catch(() => ({})) as {
      id?: string;
      message?: string;
      name?: string;
    };
    if (!response.ok || !responseBody.id) {
      throw new Error(responseBody.message || responseBody.name || `Email provider returned HTTP ${response.status}.`);
    }
    return { providerMessageId: responseBody.id };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Email provider timed out. Retry the queued message; the idempotency key protects against duplicate delivery.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
