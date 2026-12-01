import { northlineApiFetch } from './northlineApi';

export type NorthlineAnalyticsAction =
  | 'Quote Started'
  | 'Quote Submitted'
  | 'Dock Slot Reserved'
  | 'Commercial Account Requested'
  | 'Shipment Document Analyzed';

/** Sends an anonymous event with only a fixed action and page/category labels. */
export function trackNorthlineEvent(action: NorthlineAnalyticsAction, interestTag: string): void {
  void northlineApiFetch('/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pageId: 'quote', action, topic: 'quote', interestTag }),
  }).catch(() => {
    // Analytics must never interrupt a quote, booking, or application.
  });
}
