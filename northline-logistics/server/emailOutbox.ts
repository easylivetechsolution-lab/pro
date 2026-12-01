import { opsStore } from './opsStore.ts';
import { deliverNorthlineEmail, isEmailDeliveryConfigured } from './emailDelivery.ts';

export async function sendQueuedEmail(id: string): Promise<{
  email: ReturnType<typeof opsStore.getEmail>;
  delivered: boolean;
  error?: string;
}> {
  const email = opsStore.getEmail(id);
  if (!email) return { email: null, delivered: false, error: 'Email draft not found.' };
  if (email.status === 'Sent') return { email, delivered: true };
  if (!isEmailDeliveryConfigured()) {
    return {
      email,
      delivered: false,
      error: 'Email delivery is not configured. Add RESEND_API_KEY and NORTHLINE_EMAIL_FROM on the API host.',
    };
  }

  try {
    const result = await deliverNorthlineEmail(email);
    const sentEmail = opsStore.markEmailSent(id, result.providerMessageId);
    return { email: sentEmail, delivered: Boolean(sentEmail) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Email provider could not deliver this message.';
    const failedEmail = opsStore.markEmailDeliveryFailed(id, message);
    return { email: failedEmail, delivered: false, error: message };
  }
}
