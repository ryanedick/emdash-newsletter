# Changelog

## Unreleased

- Web archive: HTML issues are cleaned with an allowlist before they are shown on the site. Scripts, styles, forms and embeds are left out; the emails are unchanged.
- Markdown: text inside a link or image can no longer change the tag around it.
- Sign-up: addresses that complained or hard-bounced get no new confirmation email. `subscribe()` returns the new status `suppressed` for them, and CSV import counts them as skipped. Staff can still re-add an address that bounced.
- Sign-up: the form gives everyone the same answer. With double opt-in on, the JSON `status` is `pending` for people already on the list too.
- Confirmation and welcome emails: names typed into the form are shown as text, never as Markdown.
- SMTP: a failed login no longer puts credentials in the error message.
- Sending: results are saved after each provider batch, and Resend batches carry an idempotency key.
- Sending: a send to more than 100 readers no longer fails on D1's limit of 100 bound values per query.
- Redirects refuse paths that point to another host.
- Settings: only administrators see the webhook URL. Test sends skip suppressed addresses.

## 0.2.0 (2026-11-11)

- `createNewsletterHandler({ afterConfirm })`: runs when a confirmation link is opened and can send the reader on (return a same-origin URL or a `Response`), e.g. to sign them in to a member account. It's told whether this open did the confirming and when the link was sent. Errors and cross-origin URLs fall back to the built-in page.
- `nl.subscribers.confirmToken(token)`: like `confirmByToken`, plus `firstConfirmation` and `sentAt`.

## 0.1.1 (2026-11-09)

- README: add a no-warranty disclaimer and a note on email and privacy law compliance.

## 0.1.0 (2026-11-09)

First public release.

- `newsletter()` Astro integration: returns the EmDash plugin (`nl.plugin`) and mounts the public routes under `/newsletter`.
- `<SubscribeForm>` component with no-JS fallback, honeypot and optional Turnstile.
- Subscribers with double opt-in, topics, tags, custom fields, preference center, one-click unsubscribe, CSV import and export, GDPR erase.
- Campaigns in Markdown, HTML or Portable Text with merge tags, scheduling, test sends and A/B subject lines.
- Segments, drip automations with exit tags, referrals with milestone rewards, sponsor slots.
- Publish → email for any EmDash collection.
- Open and click tracking, provider delivery events, suppression list, retries and per-minute send cap.
- Providers: Bird, any SMTP server, SparkPost, Mailgun, Postmark, Resend, SendGrid, Amazon SES.
- EmDash admin pages, dashboard widget and MCP tools.
- Publication name and site URL default to the EmDash site settings.
