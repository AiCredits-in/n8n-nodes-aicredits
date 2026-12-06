import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

import { apiBaseUrl } from '../../credentials/AiCreditsApi.credentials';
import { chatProperties } from './chat';
import { embeddingProperties } from './embeddings';

export class AiCredits implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AICredits',
		name: 'aiCredits',
		icon: { light: 'file:aicredits.svg', dark: 'file:aicredits.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{ $parameter["operation"] + ": " + $parameter["resource"] }}',
		usableAsTool: true,
		description: 'Generate chat completions and embeddings, check your wallet, or list models',
		defaults: { name: 'AICredits' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'aiCreditsApi', required: true }],
		requestDefaults: {
			baseURL: apiBaseUrl,
			json: true,
			headers: { Accept: 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				default: 'chat',
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Chat', value: 'chat' },
					{ name: 'Embedding', value: 'embeddings' },
					{ name: 'Model', value: 'models' },
				],
			},
			...chatProperties,
			...embeddingProperties,
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				default: 'getBalance',
				options: [
					{
						name: 'Get Balance',
						value: 'getBalance',
						action: 'Get the wallet balance',
						routing: { request: { method: 'GET', url: '/credits' } },
					},
				],
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['models'] } },
				default: 'list',
				options: [
					{
						name: 'List',
						value: 'list',
						action: 'List available models',
						routing: { request: { method: 'GET', url: '/models' } },
					},
				],
			},
		],
	};
}
