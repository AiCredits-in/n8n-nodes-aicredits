import { NodeOperationError } from 'n8n-workflow';
import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';

import { modelParameter } from './models';

const createEmbedding = { show: { resource: ['embeddings'], operation: ['create'] } };

async function setBatchInput(
	this: IExecuteSingleFunctions,
	request: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body = request.body as IDataObject;
	let input: unknown = body.input;
	if (typeof input === 'string') {
		try {
			input = JSON.parse(input);
		} catch {
			throw new NodeOperationError(this.getNode(), 'Input must be a valid JSON array of strings');
		}
	}
	if (
		!Array.isArray(input) ||
		input.length === 0 ||
		!input.every((value) => typeof value === 'string' && value.trim() !== '')
	) {
		throw new NodeOperationError(
			this.getNode(),
			'Input must contain one or more non-empty strings',
		);
	}
	return { ...request, body: { ...body, input } };
}

export const embeddingProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['embeddings'] } },
		default: 'create',
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create embeddings',
				routing: { request: { method: 'POST', url: '/embeddings' } },
			},
		],
	},
	modelParameter(createEmbedding, 'embedding', '/v1/embeddings'),
	{
		displayName: 'Input Type',
		name: 'inputType',
		type: 'options',
		default: 'text',
		noDataExpression: true,
		displayOptions: createEmbedding,
		options: [
			{ name: 'Text', value: 'text' },
			{ name: 'Text Array', value: 'array' },
		],
	},
	{
		displayName: 'Input',
		name: 'input',
		type: 'string',
		default: '',
		required: true,
		typeOptions: { rows: 4 },
		displayOptions: { show: { ...createEmbedding.show, inputType: ['text'] } },
		routing: { send: { type: 'body', property: 'input' } },
	},
	{
		displayName: 'Input',
		name: 'batchInput',
		type: 'json',
		default: '[]',
		required: true,
		description: 'JSON array of strings to embed',
		displayOptions: { show: { ...createEmbedding.show, inputType: ['array'] } },
		routing: { send: { type: 'body', property: 'input', preSend: [setBatchInput] } },
	},
];
