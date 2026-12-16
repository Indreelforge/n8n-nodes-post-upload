# Changelog

## 1.6.2
- Fixes from the n8n verification review: the codex `node` value is now `n8n-nodes-post-upload.postUpload` / `n8n-nodes-post-upload.postUploadTrigger`.
- **Post-Upload Trigger:** **Profile Name** and **Verify Signature** moved into **Additional Options**. If you set either of them in an existing trigger, set it again under Additional Options. Verify Signature is still on by default.
- Includes 1.6.1 (new icons), which was not published on its own.

## 1.6.1
- New icon: the new Post-Upload logo (a "P" whose stem is an upload arrow, on the blue-to-violet tile) on the Post-Upload node, the Post-Upload Trigger and the credential. No other changes.

## 1.6.0
- **Post-Upload Trigger** can also start on account events: **Account Connected**, **Account Disconnected** and **Account Needs Reconnecting** (`account.connected`, `account.disconnected`, `account.reauth_required`). Their payload has `profile`, `platform`, `account`, `connected_via`, `reason` and `reconnected` instead of `upload_id`. The default selection is still the four upload events.
- **Webhook → Create Subscription** offers the account events too.
- **Webhook → Set Account Webhook** has a new **Events** choice: keep the current events (default), upload events only, all events, or a chosen list. **Get Account Webhook** returns `events` and `available_events`.
- **Webhook → List Deliveries** can filter by **Status** (delivered, pending, failed) and **Event** (including test events); each delivery has a `state`.
- **Queue → Update Settings** has **Choose Posting Times Automatically** (`auto_slots`). The API replaces the whole queue configuration, so fields left out are reset. **Get Settings**, **Preview Slots** and **Get Next Slot** return the new fields (`auto_slots`, `suggested_slots`, `configured`, `effective_slots`, `next_available`, and a `state` per slot).
- White-label connect links (**Whitelabel → Generate Connect Link** and **Profile → Create Whitelabel Link**) offer all 22 networks, not just the 10 OAuth ones. **Profile → Get Connect Link** stays OAuth-only.
- Uploads: new **X Reply Settings** on video, photo and text posts; new **X Poll Choices** and **X Poll Duration (Minutes)** on text posts (sent as `poll_options[]` and `poll_duration`).
- **Request ID** help now explains that it is an idempotency key: the same ID within 7 days returns the original upload instead of posting twice.
- Existing operations and parameters are unchanged, so current workflows keep working.

## 1.5.0
- Six new networks (16 → 22): **Dev.to**, **Hashnode**, **Lemmy**, **Nostr**, **Whop** and **Listmonk**, in every platform list (upload pickers filtered by content type, disconnect, analytics and platform filters).
- **Profile → Connect Webhook or Bot Platform** connects the six new networks with their own fields (API key, access token and publication ID, instance login and community, private key and relays, forum or chat ID, Listmonk API user and list IDs). Secrets are masked.
- Title, Description and Platform Options help now cover the new networks (Dev.to, Hashnode, Lemmy and Listmonk need a title; `devto_tags`, `devto_published`, `hashnode_subtitle`, `lemmy_url`, `lemmy_nsfw`, `listmonk_draft`, …).
- Existing operations and parameters are unchanged, so current workflows keep working.

## 1.4.0
- 76 actions (from 15): new Queue, Platform, Account, Webhook, Whitelabel and Video Tool resources; more Post, Schedule, Analytics and Profile operations (retry, calendar, live stats, top posts, connect links, credential and Bluesky connections, whitelabel links, …).
- New **Post-Upload Trigger** node: instant workflows on upload completed, partially failed, failed and scheduled post published, using a webhook subscription with its own signing secret (verified on every request).
- Existing operations and parameters are unchanged, so current workflows keep working.

## 1.3.3
- Package author contact is now n8n@post-upload.com. No code changes.

## 1.3.2
- With **On Error → Continue (using error output)**, API errors (for example a platform that isn't connected) now go to the error output instead of the success output, with the API's message in `error`. With **Continue (regular output)** the item also keeps `error_code` and `http_code`.

## 1.3.1
- Built and published with the n8n node CLI from GitHub Actions, with npm provenance.
- Light and dark icons; the node can be used as an AI agent tool.
- Resources and options listed alphabetically; Profile operations are named List, Get, Create and Delete.

## 1.3.0
- New **Description** field on every upload, and **New Description** when editing a scheduled post.
- API errors show the API's message and `error_code` instead of n8n's generic "Bad request - please check your parameters".
- The **Platforms** list is filtered to the networks that support the chosen content type.
- Removed **Upload a Document**: no network accepts documents through the API yet, so it always failed.
- New icon matching the Post-Upload logo, also shown on the credential.

## 1.2.0
- Photo URLs are sent as `photo_urls[]`.
- New **Platform Options** name/value list on every upload operation.
- **Async Upload** is a real on/off switch, default on.

## 1.1.0
- Initial public release.
