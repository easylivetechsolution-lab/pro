import { opsStore } from './opsStore.ts';
import { deliverNorthlineSms, isSmsDeliveryConfigured } from './smsDelivery.ts';
import type { SmsLogEntry } from '../src/data/aiOpsTypes.ts';

export function queueTransactionalSms(input: {
  crmLeadId: string;
  body: string;
  category: SmsLogEntry['category'];
}): SmsLogEntry | null {
  const snapshot = opsStore.getSnapshot();
  const lead = snapshot.crmRecords.find((record) => record.id === input.crmLeadId);
  if (!lead || !opsStore.isSmsDestinationAuthorized(lead.id, lead.contactPhone ?? '') || !/^\+[1-9]\d{7,14}$/.test(lead.contactPhone ?? '')) return null;
  const message = opsStore.logSms({
    crmLeadId: lead.id,
    toNumber: lead.contactPhone!,
    body: `${input.body} Reply STOP to opt out.`,
    category: input.category,
  });
  if (isSmsDeliveryConfigured()) void sendQueuedSms(message.id);
  return message;
}

export async function sendQueuedSms(id: string): Promise<{
  message: SmsLogEntry | null;
  delivered: boolean;
  error?: string;
}> {
  const message = opsStore.getSms(id);
  if (!message) return { message: null, delivered: false, error: 'SMS message was not found.' };
  if (message.status === 'Accepted' || message.status === 'Delivered') return { message, delivered: true };
  if (message.status !== 'Queued') return { message, delivered: false, error: `SMS is ${message.status.toLowerCase()} and will not be retried automatically.` };
  if (!isSmsDeliveryConfigured()) return { message, delivered: false, error: 'Twilio SMS is not configured.' };
  if (!opsStore.isSmsDestinationAuthorized(message.crmLeadId, message.toNumber)) {
    const blocked = opsStore.updateSms(id, { status: 'Blocked', deliveryError: 'Customer SMS consent is absent or withdrawn.' });
    return { message: blocked, delivered: false, error: 'Customer SMS consent is absent or withdrawn.' };
  }

  // Persist the in-flight state before the provider call; ambiguous sends are never retried automatically.
  opsStore.updateSms(id, { status: 'Sending' });
  try {
    await opsStore.flush();
    const result = await deliverNorthlineSms(message);
    const sent = opsStore.updateSms(id, { status: 'Accepted', providerMessageId: result.providerMessageId });
    await opsStore.flush();
    return { message: sent, delivered: Boolean(sent) };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'SMS provider could not deliver the message.';
    const providerCode = typeof error === 'object' && error !== null && 'code' in error ? Number((error as { code?: unknown }).code) : NaN;
    if (providerCode === 21610) opsStore.setSmsConsentByPhone(message.toNumber, false);
    const failed = opsStore.updateSms(id, {
      status: providerCode === 21610 ? 'Blocked' : 'Failed',
      deliveryError: providerCode === 21610 ? 'Carrier reports that this recipient opted out.' : detail.slice(0, 300),
    });
    await opsStore.flush().catch(() => undefined);
    return { message: failed, delivered: false, error: detail };
  }
}
