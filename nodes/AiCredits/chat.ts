import type { INodeProperties } from 'n8n-workflow';

import { modelParameter } from './models';

const chatCompletion = { show: { resource: ['chat'], operation: ['createCompletion'] } };

export const chatProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['chat'] } },
		default: 'createCompletion',
		options: [
			{
				name: 'Create Completion',
				value: 'createCompletion',
				action: 'Create a chat completion',
				routing: { request: { method: 'POST', url: '/chat/completions' } },
			},
		],
	},
	modelParameter(chatCompletion, 'chat', '/v1/chat/completions'),
	{
		displayName: 'Messages',
		name: 'messages',
		type: 'fixedCollection',
		placeholder: 'Add Message',
		default: { message: [{ role: 'user', content: '' }] },
		required: true,
		displayOptions: chatCompletion,
		typeOptions: { multipleValues: true },
		options: [
			{
				displayName: 'Message',
				name: 'message',
				values: [
					{
						displayName: 'Role',
						name: 'role',
						type: 'options',
						default: 'user',
						options: [
							{ name: 'Assistant', value: 'assistant' },
							{ name: 'System', value: 'system' },
							{ name: 'User', value: 'user' },
						],
					},
					{
						displayName: 'Content',
						name: 'content',
						type: 'string',
						default: '',
						required: true,
						typeOptions: { rows: 4 },
					},
				],
			},
		],
		routing: {
			send: { type: 'body', property: 'messages', value: '={{ $value.message || [] }}' },
		},
	},
	{
		displayName: 'Simplify Output',
		name: 'simplify',
		type: 'boolean',
		default: true,
		displayOptions: chatCompletion,
		description: 'Whether to return only the first reply in the text field',
		routing: {
			output: {
				postReceive: [
					{
						type: 'setKeyValue',
						enabled: '={{ $value }}',
						properties: { text: '={{ $responseItem.choices?.[0]?.message?.content ?? null }}' },
					},
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: chatCompletion,
		options: [
			{
				displayName: 'Maximum Tokens',
				name: 'maxTokens',
				type: 'number',
				default: 1024,
				typeOptions: { minValue: 1, numberPrecision: 0 },
				description: 'Maximum number of tokens to generate',
				routing: { send: { type: 'body', property: 'max_tokens' } },
			},
			{
				displayName: 'Response Format',
				name: 'responseFormat',
				type: 'options',
				default: 'text',
				options: [
					{ name: 'JSON Object', value: 'json_object' },
					{ name: 'Text', value: 'text' },
				],
				description: 'Format to request from the model. For JSON, also ask for JSON in a message.',
				routing: { send: { type: 'body', property: 'response_format.type' } },
			},
			{
				displayName: 'Temperature',
				name: 'temperature',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 },
				description: 'Sampling temperature. Lower values make replies more predictable.',
				routing: { send: { type: 'body', property: 'temperature' } },
			},
			{
				displayName: 'Top P',
				name: 'topP',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 0, maxValue: 1, numberPrecision: 2 },
				description: 'Cumulative probability threshold for sampling',
				routing: { send: { type: 'body', property: 'top_p' } },
			},
		],
	},
];
