# StepRoyal analytics

## Setup

All 93 indexable pages use one shared Google tag and consent implementation. The existing Google Ads tag `AW-18070619369` must have the GA4 web stream `G-M5RY77DGTE` as a linked destination. Check this in Google tag settings before publishing, then use Google Tag Assistant and GA4 Realtime/DebugView to confirm page views and events. Do not install a second Google tag or duplicate GA4 page-view configuration.

## Events

| Event | Meaning | Suggested Ads goal |
| --- | --- | --- |
| phone_click | User selects a phone link | Primary lead-intent event |
| telegram_click | User selects Telegram | Primary lead-intent event |
| whatsapp_click | User selects WhatsApp | Primary lead-intent event |
| viber_click | User selects Viber | Primary lead-intent event |
| email_click | User selects email | Secondary observation |
| calculator_used | Successful manual price calculation, not automatic initial render | Secondary observation |

Phone and messenger clicks only indicate contact intent, not completed calls, conversations or booked trips. Do not treat this implementation as call tracking. Do not use page views, calculator calculations or scrolls as primary bidding goals. For actual bookings consider offline conversion import with appropriate consent and deduplication.

All events include `site_language` and `route_slug`. Contact events add `contact_channel` and `link_location`; phone clicks also include `phone_country`. Calculator events include `distance_km`, `border_count`, `transport_type` and `currency`. No destination phone number, email address, messenger URL or free text is included in custom events. Register useful parameters as event-scoped custom dimensions if needed. Review enhanced measurement settings (especially outbound clicks and form interactions) separately to avoid unnecessary URL collection or duplicate conversion reporting.

## Consent

The shared script defaults to denied and loads the Google tag only after analytics or advertising measurement consent. Essential-only and analytics-only are offered equally; preferences persist in local storage and can be reopened on every page. Advertising personalization remains denied by design. Existing Vercel analytics is unchanged. Review the business privacy and cookie notice before production deployment and verify consent behavior in all relevant markets.

## Google Ads

1. Link the correct Ads account under GA4 Admin > Product links > Google Ads links. Enable Ads auto-tagging.
2. Test the six events on the deployed preview. Mark contact intent events as key events in Analytics and create/import conversion actions in Google Ads (Goals > Conversions).
3. Set the intended lead-intent actions to Primary and Count = One where appropriate. Keep calculator usage secondary. Do not count the same click using both direct Ads conversion tracking and GA4 import.
4. Check production Tag Assistant, Realtime and Ads conversion diagnostics before starting campaigns. GA4/Ads configuration is not performed by this repository.

## Local unit checks

`node scripts/analytics.test.cjs assets/js/analytics.js`

This test exercises consent, event payloads, and translations with browser API stubs; it does not replace live browser and destination validation.
