import type { IDataObject, INodeProperties } from 'n8n-workflow';
import type { ResourceModule } from '../GenericFunctions';
import { apiRequest, showFor } from '../GenericFunctions';

const operations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['queue'] } },
		options: [
			{ name: 'Get Next Slot', value: 'nextSlot', description: 'Get the next free posting slot of a profile and whether it comes from automatic posting times', action: 'Get the next queue slot' },
			{ name: 'Get Settings', value: 'getSettings', description: 'Get the queue timezone, slot times, posting days, automatic posting times and the suggested times', action: 'Get queue settings' },
			{ name: 'Mark Slot Full', value: 'markSlotFull', description: 'Block a queue slot so nothing new is queued into it', action: 'Mark a queue slot full' },
			{ name: 'Preview Slots', value: 'preview', description: 'List the upcoming queue slots, whether each is available, full or blocked, and the next available slot', action: 'Preview queue slots' },
			{ name: 'Unmark Slot Full', value: 'unmarkSlotFull', description: 'Free a queue slot again', action: 'Unmark a queue slot' },
			{ name: 'Update Settings', value: 'updateSettings', description: 'Replace the whole queue configuration; fields left out are reset to their defaults', action: 'Update queue settings' },
		],
		default: 'nextSlot',
	},
];

const fields: INodeProperties[] = [
	{
		displayName: 'Profile Name',
		name: 'queueProfile',
		type: 'string',
		default: '',
		required: true,
		displayOptions: showFor('queue', ['nextSlot', 'getSettings', 'markSlotFull', 'preview', 'unmarkSlotFull', 'updateSettings']),
	},
	{
		displayName: 'Count',
		name: 'count',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 50 },
		default: 10,
		description: 'How many upcoming slots to list',
		displayOptions: showFor('queue', ['preview']),
	},
	{
		displayName: 'Slot Time',
		name: 'slotTime',
		type: 'dateTime',
		default: '',
		required: true,
		description: 'The slot’s date and time, as returned by Preview Slots',
		displayOptions: showFor('queue', ['markSlotFull', 'unmarkSlotFull']),
	},
	{
		displayName: 'Timezone',
		name: 'queueTimezone',
		type: 'string',
		default: 'UTC',
		required: true,
		placeholder: 'Asia/Kolkata',
		description: 'IANA timezone the slot times are in',
		displayOptions: showFor('queue', ['updateSettings']),
	},
	{
		displayName: 'Choose Posting Times Automatically',
		name: 'autoSlots',
		type: 'boolean',
		default: false,
		description: 'Whether to use suggested posting times based on the profile’s connected networks instead of fixed slot times. Your saved slot times are kept for when you turn this off. Settings are replaced on every update, so leaving this off turns automatic times off.',
		displayOptions: showFor('queue', ['updateSettings']),
	},
	{
		displayName: 'Slot Times',
		name: 'slots',
		type: 'string',
		default: '09:00, 12:00, 17:00',
		required: true,
		description: 'Comma-separated times of day (HH:MM), up to 24',
		displayOptions: { show: { resource: ['queue'], operation: ['updateSettings'], autoSlots: [false] } },
	},
	{
		displayName: 'Posting Days',
		name: 'daysOfWeek',
		type: 'multiOptions',
		options: [
			{ name: 'Friday', value: 5 },
			{ name: 'Monday', value: 1 },
			{ name: 'Saturday', value: 6 },
			{ name: 'Sunday', value: 0 },
			{ name: 'Thursday', value: 4 },
			{ name: 'Tuesday', value: 2 },
			{ name: 'Wednesday', value: 3 },
		],
		default: [1, 2, 3, 4, 5],
		required: true,
		displayOptions: showFor('queue', ['updateSettings']),
	},
	{
		displayName: 'Max Posts per Slot',
		name: 'maxPostsPerSlot',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 10 },
		default: 1,
		displayOptions: showFor('queue', ['updateSettings']),
	},
];

export const queue: ResourceModule = {
	operations,
	fields,
	handlers: {
		async nextSlot(i, base) {
			return apiRequest.call(this, i, { method: 'GET', url: `${base}/api/queue/next-slot`, qs: { profile: this.getNodeParameter('queueProfile', i) } });
		},
		async getSettings(i, base) {
			return apiRequest.call(this, i, { method: 'GET', url: `${base}/api/queue/settings`, qs: { profile: this.getNodeParameter('queueProfile', i) } });
		},
		async preview(i, base) {
			return apiRequest.call(this, i, { method: 'GET', url: `${base}/api/queue/preview`, qs: { profile: this.getNodeParameter('queueProfile', i), count: this.getNodeParameter('count', i) } });
		},
		async updateSettings(i, base) {
			// The API replaces the whole configuration. With automatic times on and no
			// slots sent, the saved fixed slots are kept for when it is turned off.
			const autoSlots = this.getNodeParameter('autoSlots', i, false) as boolean;
			const body: IDataObject = {
				profile_username: this.getNodeParameter('queueProfile', i),
				timezone: this.getNodeParameter('queueTimezone', i),
				days_of_week: this.getNodeParameter('daysOfWeek', i),
				max_posts_per_slot: this.getNodeParameter('maxPostsPerSlot', i),
				auto_slots: autoSlots,
			};
			if (!autoSlots) body.slots = (this.getNodeParameter('slots', i) as string).split(',').map((s) => s.trim()).filter(Boolean);
			return apiRequest.call(this, i, { method: 'POST', url: `${base}/api/queue/settings`, body });
		},
		async markSlotFull(i, base) {
			return apiRequest.call(this, i, { method: 'POST', url: `${base}/api/queue/slot-full`, body: { profile: this.getNodeParameter('queueProfile', i), slot_time: this.getNodeParameter('slotTime', i) } });
		},
		async unmarkSlotFull(i, base) {
			return apiRequest.call(this, i, { method: 'DELETE', url: `${base}/api/queue/slot-full`, body: { profile: this.getNodeParameter('queueProfile', i), slot_time: this.getNodeParameter('slotTime', i) } });
		},
	},
};
