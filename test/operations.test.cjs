'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { allOperations, run, bodyKeys, props } = require('./helpers.cjs');

// The API contract of every operation: method, path, and the query/body
// fields it must send (with the sample values from helpers.cjs).
// Adding an operation without a row here fails "every operation has a contract".
const CONTRACT = {
	'account:get': ['GET', '/api/me'],
	'account:platformLimits': ['GET', '/api/platform-limits'],
	'account:systemStatus': ['GET', '/api/status'],
	'account:xAllowance': ['GET', '/api/x-allowance'],
	'account:youtubeAllowance': ['GET', '/api/youtube-allowance'],
	'analytics:activity': ['GET', '/api/analytics/activity'],
	'analytics:live': ['GET', '/api/analytics/live/brand', { qs: { platforms: 'youtube' } }],
	'analytics:overview': ['GET', '/api/analytics/overview'],
	'analytics:platformPerformance': ['GET', '/api/analytics/platform-performance'],
	'analytics:post': ['GET', '/api/analytics/post/upl_p'],
	'analytics:profile': ['GET', '/api/analytics/profile/brand'],
	'analytics:topPosts': ['GET', '/api/analytics/top-posts'],
	'analytics:uploadCounts': ['GET', '/api/analytics/total-impressions/brand'],
	'analytics:views': ['GET', '/api/analytics/views'],
	'analytics:youtubeStats': ['GET', '/api/analytics/youtube-stats'],
	'platform:createPinterestBoard': ['POST', '/api/platforms/pinterest/boards', { body: ['profile', 'name'] }],
	'platform:facebookPages': ['GET', '/api/platforms/facebook/pages', { qs: { profile: 'brand' } }],
	'platform:googleBusinessLocations': ['GET', '/api/platforms/google-business/locations', { qs: { profile: 'brand' } }],
	'platform:linkedinPages': ['GET', '/api/platforms/linkedin/pages', { qs: { profile: 'brand' } }],
	'platform:metrics': ['GET', '/api/platforms/metrics'],
	'platform:pinterestBoards': ['GET', '/api/platforms/pinterest/boards', { qs: { profile: 'brand' } }],
	'platform:recentMedia': ['GET', '/api/platforms/media', { qs: { profile: 'brand' } }],
	'platform:redditPosts': ['GET', '/api/platforms/reddit/detailed-posts', { qs: { profile_username: 'brand' } }],
	'post:delete': ['DELETE', '/api/uploads/upl_1'],
	'post:get': ['GET', '/api/uploads/upl_1'],
	'post:history': ['GET', '/api/uploadposts/history', { qs: { limit: 50 } }],
	'post:retry': ['POST', '/api/uploads/upl_1/retry'],
	'post:status': ['GET', '/api/uploadposts/status', { qs: { request_id: 'upl_req' } }],
	'profile:connectBluesky': ['POST', '/api/profiles/brand/connect/bluesky/app-password', { body: ['identifier', 'app_password'] }],
	'profile:connectCredentials': ['POST', '/api/profiles/brand/connect/discord/credentials', { body: ['webhook_url'] }],
	'profile:connectLink': ['POST', '/api/profiles/brand/connect/instagram'],
	'profile:connectedAccounts': ['GET', '/api/profiles/brand/connected-accounts'],
	'profile:create': ['POST', '/api/profiles', { body: ['name'] }],
	'profile:createWhitelabelLink': ['POST', '/api/profiles/brand/whitelabel'],
	'profile:delete': ['DELETE', '/api/profiles/brand'],
	'profile:disconnect': ['DELETE', '/api/profiles/brand/disconnect/instagram'],
	'profile:get': ['GET', '/api/profiles/brand'],
	'profile:list': ['GET', '/api/profiles'],
	'profile:revokeWhitelabelLink': ['DELETE', '/api/profiles/brand/whitelabel'],
	'profile:syncConnections': ['POST', '/api/profiles/brand/sync-connections'],
	'profile:tiktokCreatorInfo': ['GET', '/api/profiles/brand/tiktok/creator-info'],
	'queue:getSettings': ['GET', '/api/queue/settings', { qs: { profile: 'brand' } }],
	'queue:markSlotFull': ['POST', '/api/queue/slot-full', { body: ['profile', 'slot_time'] }],
	'queue:nextSlot': ['GET', '/api/queue/next-slot', { qs: { profile: 'brand' } }],
	'queue:preview': ['GET', '/api/queue/preview', { qs: { profile: 'brand', count: 10 } }],
	'queue:unmarkSlotFull': ['DELETE', '/api/queue/slot-full', { body: ['profile', 'slot_time'] }],
	'queue:updateSettings': ['POST', '/api/queue/settings', { body: ['profile_username', 'timezone', 'slots', 'days_of_week', 'max_posts_per_slot', 'auto_slots'] }],
	'schedule:calendar': ['GET', '/api/calendar', { qs: { month: '2026-12' } }],
	'schedule:calendarStats': ['GET', '/api/calendar/stats'],
	'schedule:cancel': ['DELETE', '/api/schedule/job_1'],
	'schedule:edit': ['PATCH', '/api/schedule/job_1'],
	'schedule:list': ['GET', '/api/schedule'],
	'upload:photos': ['POST', '/api/upload_photos', { body: ['user', 'title', 'platform[]', 'async_upload', 'photo_urls[]'] }],
	'upload:text': ['POST', '/api/upload_text', { body: ['user', 'title', 'platform[]', 'async_upload'] }],
	'upload:video': ['POST', '/api/upload', { body: ['user', 'title', 'platform[]', 'async_upload', 'video_url'] }],
	'videoTool:convert': ['POST', '/api/ffmpeg/convert', { body: ['video', 'format'] }],
	'videoTool:download': ['GET', '/api/ffmpeg/download/ff_1'],
	'videoTool:getJob': ['GET', '/api/ffmpeg/jobs/ff_1'],
	'videoTool:listJobs': ['GET', '/api/ffmpeg/jobs'],
	'videoTool:resize': ['POST', '/api/ffmpeg/resize', { body: ['video', 'width', 'height'] }],
	'videoTool:runCommand': ['POST', '/api/ffmpeg/jobs/upload', { body: ['full_command', 'output_extension', 'files'] }],
	'videoTool:trim': ['POST', '/api/ffmpeg/trim', { body: ['video', 'start', 'duration'] }],
	'videoTool:usage': ['GET', '/api/ffmpeg/usage'],
	'videoTool:watermark': ['POST', '/api/ffmpeg/watermark', { body: ['video', 'text', 'position', 'fontSize'] }],
	'webhook:createSubscription': ['POST', '/api/webhooks/subscriptions', { body: ['url', 'events', 'source'] }],
	'webhook:deleteSubscription': ['DELETE', '/api/webhooks/subscriptions/whs_1'],
	'webhook:getConfig': ['GET', '/api/webhooks/config'],
	'webhook:getSubscription': ['GET', '/api/webhooks/subscriptions/whs_1'],
	'webhook:listDeliveries': ['GET', '/api/webhooks/deliveries'],
	'webhook:listSubscriptions': ['GET', '/api/webhooks/subscriptions'],
	'webhook:rotateSecret': ['POST', '/api/webhooks/rotate-secret'],
	'webhook:sendTest': ['POST', '/api/webhooks/test'],
	'webhook:testSubscription': ['POST', '/api/webhooks/subscriptions/whs_1/test'],
	'webhook:updateConfig': ['POST', '/api/webhooks/config', { body: ['channels', 'webhook_url'] }],
	'whitelabel:generateLink': ['POST', '/api/whitelabel/generate-jwt', { body: ['username'] }],
	'whitelabel:validateLink': ['POST', '/api/whitelabel/validate-jwt', { body: ['token'] }],
};

const operations = allOperations();

test('every operation has a contract, and every contract has an operation', () => {
	const offered = operations.map((o) => `${o.resource}:${o.operation}`).sort();
	assert.deepEqual(offered, Object.keys(CONTRACT).sort());
});

test('the node offers at least 76 actions', () => {
	assert.ok(operations.length >= 76, `only ${operations.length} operations`);
});

for (const { resource, operation, option } of operations) {
	const key = `${resource}:${operation}`;
	test(`${key} calls ${CONTRACT[key] ? CONTRACT[key].slice(0, 2).join(' ') : '(no contract)'}`, async () => {
		const [method, path, expect = {}] = CONTRACT[key];
		const { requests } = await run(resource, operation);
		assert.equal(requests.length, 1, 'one API call per item');
		const req = requests[0];
		assert.equal(req.credential, 'postUploadApi');
		assert.equal(req.method, method);
		assert.equal(req.url, `https://api.test${path}`, 'trailing slash of the base URL is trimmed and the path is exact');
		for (const [k, v] of Object.entries(expect.qs || {})) assert.deepEqual(req.qs && req.qs[k], v, `query ${k}`);
		const keys = bodyKeys(req.body);
		for (const k of expect.body || []) assert.ok(keys.includes(k), `body field ${k} (sent: ${keys.join(', ')})`);
		assert.ok(option.action && option.description, 'each operation has an action label and a description');
	});
}

test('path parameters are URL-encoded', async () => {
	const { requests } = await run('profile', 'get', { overrides: { profile: 'my brand/1' } });
	assert.equal(requests[0].url, 'https://api.test/api/profiles/my%20brand%2F1');
});

test('credential platforms send their own credential fields', async () => {
	const cases = {
		telegram: [{ botToken: 't', chatId: '-100' }, ['bot_token', 'chat_id']],
		mastodon: [{ instanceUrl: 'https://m.test', accessToken: 'a' }, ['instance_url', 'access_token']],
		wordpress: [{ siteUrl: 'https://w.test', wpUsername: 'u', wpAppPassword: 'p' }, ['site_url', 'username', 'app_password']],
		devto: [{ devtoApiKey: 'k' }, ['api_key']],
		hashnode: [{ hashnodeAccessToken: 't', hashnodePublicationId: 'pub' }, ['access_token', 'publication_id']],
		lemmy: [{ lemmyInstanceUrl: 'https://l.test', lemmyUsername: 'u', lemmyPassword: 'p', lemmyCommunity: 'tech' }, ['instance_url', 'username', 'password', 'community']],
		listmonk: [{ listmonkUrl: 'https://lm.test', listmonkApiUser: 'u', listmonkApiToken: 't', listmonkListIds: '1, 4' }, ['base_url', 'api_user', 'api_token', 'list_ids']],
		nostr: [{ nostrPrivateKey: 'nsec1x' }, ['nsec']],
		whop: [{ whopApiKey: 'k', whopExperienceId: 'exp_1' }, ['api_key', 'experience_id']],
	};
	for (const [platform, [values, fields]] of Object.entries(cases)) {
		const { requests } = await run('profile', 'connectCredentials', { overrides: { credentialPlatform: platform, ...values } });
		assert.equal(requests[0].url, `https://api.test/api/profiles/brand/connect/${platform}/credentials`);
		assert.deepEqual(Object.keys(requests[0].body).sort(), fields.sort());
	}
});

test('optional credential fields are sent only when set', async () => {
	const cases = {
		devto: [{ devtoApiKey: 'k', devtoOptions: { base_url: 'https://forem.test' } }, { api_key: 'k', base_url: 'https://forem.test' }],
		lemmy: [{ lemmyInstanceUrl: 'https://l.test', lemmyUsername: 'u', lemmyPassword: 'p', lemmyCommunity: 'tech', lemmyOptions: { totp: '123456' } }, { instance_url: 'https://l.test', username: 'u', password: 'p', community: 'tech', totp: '123456' }],
		nostr: [{ nostrPrivateKey: 'nsec1x', nostrOptions: { relays: 'wss://r.test' } }, { nsec: 'nsec1x', relays: 'wss://r.test' }],
		whop: [{ whopApiKey: 'k', whopDestination: 'chat', whopChannelId: 'chan_1' }, { api_key: 'k', channel_id: 'chan_1' }],
	};
	for (const [platform, [values, body]] of Object.entries(cases)) {
		const { requests } = await run('profile', 'connectCredentials', { overrides: { credentialPlatform: platform, ...values } });
		assert.deepEqual(requests[0].body, body, platform);
	}
});

test('platform pickers offer the 22 networks by content type', () => {
	const pick = (op) => props.find((p) => p.name === 'platforms' && p.displayOptions?.show?.operation?.includes(op) && p.displayOptions.show.resource?.includes('upload')).options.map((o) => o.value);
	const all = new Set([...pick('video'), ...pick('photos'), ...pick('text')]);
	assert.equal(all.size, 22);
	for (const p of ['devto', 'hashnode', 'lemmy', 'listmonk', 'nostr', 'whop']) assert.ok(pick('text').includes(p), `${p} accepts text`);
	for (const p of ['hashnode', 'lemmy', 'listmonk', 'nostr', 'whop']) assert.ok(pick('photos').includes(p), `${p} accepts photos`);
	assert.ok(pick('video').includes('whop') && !pick('video').includes('devto'));
	const credential = props.find((p) => p.name === 'credentialPlatform').options.map((o) => o.value);
	assert.equal(credential.length, 11);
});

test('uploads: binary sources are sent as files, options as form fields', async () => {
	const { requests } = await run('upload', 'video', {
		overrides: {
			videoSource: 'binary',
			binaryPropertyName: 'data',
			additionalOptions: { asyncUpload: false, schedule: '2026-12-01T09:00:00Z', firstComment: 'hi' },
			platformOptions: { option: [{ name: 'privacy_level', value: 'SELF_ONLY' }] },
		},
	});
	const form = requests[0].body;
	assert.ok(form.get('video') instanceof Blob);
	assert.equal(form.get('async_upload'), 'false');
	assert.equal(form.get('schedule'), '2026-12-01T09:00:00Z');
	assert.equal(form.get('first_comment'), 'hi');
	assert.equal(form.get('privacy_level'), 'SELF_ONLY');
});

test('uploads: an empty platform list is rejected before calling the API', async () => {
	await assert.rejects(run('upload', 'text', { overrides: { platforms: [] } }), /Select at least one platform/);
});

test('history: filters are sent only when set', async () => {
	const { requests } = await run('post', 'history', { overrides: { historyFilters: { status: 'failed', page: 2 } } });
	assert.deepEqual(requests[0].qs, { limit: 50, status: 'failed', page: 2 });
});

test('video tools wait long enough for server-side processing', async () => {
	const { requests } = await run('videoTool', 'resize');
	assert.ok(requests[0].timeout >= 10 * 60 * 1000);
});

test('download returns the file as binary data', async () => {
	const { output } = await run('videoTool', 'download');
	assert.equal(output[0].json.fileName, 'out.mp4');
	assert.equal(output[0].binary.data.mimeType, 'video/mp4');
});

test('X: reply settings on every upload; "everyone" (X default) sends nothing', async () => {
	for (const op of ['video', 'photos', 'text']) {
		const { requests } = await run('upload', op, { overrides: { platforms: ['x'], additionalOptions: { xReplySettings: 'mentionedUsers' } } });
		assert.equal(requests[0].body.get('reply_settings'), 'mentionedUsers', op);
	}
	const { requests } = await run('upload', 'text', { overrides: { platforms: ['x'], additionalOptions: { xReplySettings: 'everyone' } } });
	assert.equal(requests[0].body.has('reply_settings'), false);
});

test('X: reply settings values match the API enum', () => {
	const add = props.find((p) => p.name === 'additionalOptions' && p.displayOptions.show.resource.includes('upload'));
	const reply = add.options.find((o) => o.name === 'xReplySettings');
	assert.deepEqual(reply.options.map((o) => o.value).sort(), ['everyone', 'following', 'mentionedUsers', 'subscribers', 'verified']);
	for (const n of ['xPollOptions', 'xPollDuration']) {
		assert.deepEqual(add.options.find((o) => o.name === n).displayOptions.show['/operation'], ['text'], `${n} is text-only`);
	}
});

test('X poll: text posts send repeated poll_options[] and poll_duration', async () => {
	const { requests } = await run('upload', 'text', { overrides: { platforms: ['x'], additionalOptions: { xPollOptions: 'Yes\n No, thanks \n\nMaybe', xPollDuration: 60 } } });
	const form = requests[0].body;
	assert.deepEqual(form.getAll('poll_options[]'), ['Yes', 'No, thanks', 'Maybe']);
	assert.equal(form.get('poll_duration'), '60');
	const def = await run('upload', 'text', { overrides: { platforms: ['x'], additionalOptions: { xPollOptions: 'A\nB' } } });
	assert.equal(def.requests[0].body.get('poll_duration'), '1440', 'one day when no duration is set');
	const none = await run('upload', 'text', { overrides: { platforms: ['x'] } });
	assert.equal(none.requests[0].body.has('poll_options[]'), false);
	assert.equal(none.requests[0].body.has('poll_duration'), false);
});

test('X poll: never sent with media uploads', async () => {
	for (const op of ['video', 'photos']) {
		const { requests } = await run('upload', op, { overrides: { platforms: ['x'], additionalOptions: { xPollOptions: 'A\nB', xPollDuration: 60 } } });
		assert.equal(requests[0].body.has('poll_options[]'), false, op);
		assert.equal(requests[0].body.has('poll_duration'), false, op);
	}
});

test('request ID is sent as the request_id idempotency key', async () => {
	const { requests } = await run('upload', 'text', { overrides: { additionalOptions: { requestId: 'post-42' } } });
	assert.equal(requests[0].body.get('request_id'), 'post-42');
});

test('queue settings: fixed slots by default, automatic posting times keep the saved slots', async () => {
	let { requests } = await run('queue', 'updateSettings');
	assert.equal(requests[0].body.auto_slots, false);
	assert.deepEqual(requests[0].body.slots, ['09:00', '12:00', '17:00']);
	({ requests } = await run('queue', 'updateSettings', { overrides: { autoSlots: true } }));
	assert.equal(requests[0].body.auto_slots, true);
	assert.equal('slots' in requests[0].body, false, 'no slots sent, so the saved ones are kept');
	assert.equal(props.find((p) => p.name === 'slots').displayOptions.show.autoSlots[0], false, 'slot times hidden when automatic');
});

test('account webhook events: keep by default, or default / all / chosen', async () => {
	let { requests } = await run('webhook', 'updateConfig');
	assert.equal('events' in requests[0].body, false, 'omitted = keep the current list');
	({ requests } = await run('webhook', 'updateConfig', { overrides: { accountWebhookEventMode: 'default' } }));
	assert.equal(requests[0].body.events, null);
	({ requests } = await run('webhook', 'updateConfig', { overrides: { accountWebhookEventMode: 'all' } }));
	assert.deepEqual(requests[0].body.events, ['*']);
	({ requests } = await run('webhook', 'updateConfig', { overrides: { accountWebhookEventMode: 'custom', accountWebhookEvents: ['account.reauth_required', 'upload.failed'] } }));
	assert.deepEqual(requests[0].body.events, ['account.reauth_required', 'upload.failed']);
	await assert.rejects(run('webhook', 'updateConfig', { overrides: { accountWebhookEventMode: 'custom', accountWebhookEvents: [] } }), /at least one event/);
});

test('webhook deliveries: status and event filters', async () => {
	const { requests } = await run('webhook', 'listDeliveries', { overrides: { deliveryOptions: { status: 'failed', event: 'account.disconnected' } } });
	assert.deepEqual(requests[0].qs, { status: 'failed', event: 'account.disconnected' });
	const opts = props.find((p) => p.name === 'deliveryOptions').options;
	assert.deepEqual(opts.find((o) => o.name === 'status').options.map((o) => o.value).sort(), ['delivered', 'failed', 'pending']);
	assert.ok(opts.find((o) => o.name === 'event').options.some((o) => o.value === 'test'));
});

test('webhook events cover upload and account events', () => {
	const events = props.find((p) => p.name === 'subscriptionEvents').options.map((o) => o.value).sort();
	assert.deepEqual(events, ['account.connected', 'account.disconnected', 'account.reauth_required', 'scheduled_post_published', 'upload.completed', 'upload.failed', 'upload.partial']);
});

test('white-label connect links offer all 22 networks; the single connect link stays OAuth-only', async () => {
	const wl = props.find((p) => p.name === 'linkOptions').options.find((o) => o.name === 'platforms').options.map((o) => o.value);
	const profileWl = props.find((p) => p.name === 'whitelabelLinkOptions').options.find((o) => o.name === 'platforms').options.map((o) => o.value);
	assert.equal(wl.length, 22);
	assert.equal(profileWl.length, 22);
	for (const p of ['bluesky', 'discord', 'listmonk', 'nostr']) assert.ok(wl.includes(p), p);
	assert.equal(props.find((p) => p.name === 'oauthPlatform').options.length, 10);
	const { requests } = await run('whitelabel', 'generateLink', { overrides: { linkOptions: { platforms: ['discord', 'instagram'] } } });
	assert.deepEqual(requests[0].body.platforms, ['discord', 'instagram']);
});
