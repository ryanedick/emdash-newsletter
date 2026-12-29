# Changelog

## 0.3.0 (2026-12-29)

Security and delivery fixes, almost all by [@julian-hecker](https://github.com/julian-hecker) in [#1](https://github.com/ryanedick/emdash-newsletter/pull/1). Thank you!

**Before you upgrade**

- On 0.2.0 and earlier, a send to more than 100 readers got stuck on D1 (with sponsor ads and hide tags on, from about 100). Stuck issues go out once you upgrade, so first cancel any you no longer want sent, under **Newsletter → Campaigns**. An issue that was stuck for more than about half an hour has used up its automatic retries: if the provider turns a batch away on the first try, those readers are marked failed.
- `subscribe()` can return `suppressed`, which has no `subscriber`. If your own code handles its result, give that status the same answer as `pending`.
- The sign-up form's JSON `status` no longer says `active` for people already on the list when double opt-in is on.
- HTML issues in the web archive lose `<style>` blocks, forms, embeds, `id` attributes, `background` attributes and embedded (`cid:` or `data:`) images. Inline styles stay.
- If your SMTP server only offers `AUTH LOGIN` and a login ever failed, change that password: older versions could store it, encoded, in the error shown in the admin.
- Editors could see the webhook URL and its key before this version.

**Changes**

- Web archive: HTML issues are cleaned with an allowlist before they are shown on the site. Scripts, styles, forms and embeds are left out; the emails are unchanged.
- Markdown: text inside a link or image can no longer change the tag around it.
- Sign-up: addresses that complained or hard-bounced get no new confirmation email. `subscribe()` returns the new status `suppressed` for them, and CSV import counts them as skipped. Staff can still re-add an address that bounced.
- Sign-up: the form gives everyone the same answer. With double opt-in on, the JSON `status` is `pending` for people already on the list too.
- Confirmation and welcome emails: names typed into the form are shown as text, never as Markdown.
- SMTP: a failed login no longer puts credentials in the error message.
- Sending: results are saved after each provider batch, and Resend batches carry an idempotency key.
- Sending: a send to more than 100 readers no longer fails on D1's limit of 100 bound values per query.
- Merge tag fallbacks with characters like `&` or `'` are no longer escaped twice in emails and the web archive.
- The plugin reports its real version to EmDash (0.2.0 still said 0.1.1).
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
