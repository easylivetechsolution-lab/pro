import twilio from 'twilio';
import type { SmsLogEntry } from '../src/data/aiOpsTypes.ts';

function getConfig(): { accountSid: string; authToken: string; from?: string; messagingServiceSid?: string } | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim();
  const publicUrl = process.env.NORTHLINE_PUBLIC_URL?.trim();
  if (!accountSid || !authToken || Boolean(from) === Boolean(messagingServiceSid) || !publicUrl?.startsWith('https://')) return null;
  if (from && !/^\+[1-9]\d{7,14}$/.test(from)) return null;
  if (messagingServiceSid && !/^MG[a-f\d]{32}$/i.test(messagingServiceSid)) return null;
  return { accountSid, authToken, from, messagingServiceSid };
}

export function isSmsDeliveryConfigured(): boolean {
  return getConfig() !== null;
}

export function validateTwilioWebhook(signature: string, url: string, params: Record<string, string>): boolean {
  const config = getConfig();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!config || !authToken || !signature) return false;
  return twilio.validateRequest(authToken, signature, url, params);
}

export async function deliverNorthlineSms(message: SmsLogEntry): Promise<{ providerMessageId: string }> {
  const config = getConfig();
  if (!config) throw new Error('SMS delivery is not configured. Set Twilio account credentials and a sender.');
  const client = twilio(config.accountSid, config.authToken);
  const result = await client.messages.create({
    to: message.toNumber,
    body: message.body,
    ...(process.env.NORTHLINE_PUBLIC_URL?.trim().startsWith('https://')
      ? { statusCallback: `${process.env.NORTHLINE_PUBLIC_URL.trim().replace(/\/$/, '')}/api/sms/status-callback` }
      : {}),
    ...(config.messagingServiceSid ? { messagingServiceSid: config.messagingServiceSid } : { from: config.from! }),
  });
  return { providerMessageId: result.sid };
}
