const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Workflow } = require('n8n-workflow');

const { AiCreditsApi } = require('../dist/credentials/AiCreditsApi.credentials.js');
const { AiCredits } = require('../dist/nodes/AiCredits/AiCredits.node.js');

const type = new AiCredits();
const node = {
	id: 'aicredits',
	name: 'AICredits',
	type: 'n8n-nodes-aicredits.aiCredits',
	typeVersion: 1,
	position: [0, 0],
	parameters: {},
};
const workflow = new Workflow({
	nodes: [node],
	connections: {},
	nodeTypes: { getByNameAndVersion: () => type },
});
const resolve = (value, data) =>
	workflow.expression.getParameterValue(value, null, 0, 0, node.name, [], 'manual', data);

const properties = type.description.properties;
const property = (name) => properties.find((entry) => entry.name === name);
const operation = (resource) =>
	properties.find(
		(entry) => entry.name === 'operation' && entry.displayOptions.show.resource.includes(resource),
	).options[0];

test('credential test uses the wallet route and bearer authentication', () => {
	const credential = new AiCreditsApi();
	const headers = credential.authenticate.properties.headers;
	const request = credential.test.request;
	const custom = { $credentials: { apiKey: ' test-key ', baseUrl: ' https://example.test/v1/ ' } };

	assert.equal(resolve(headers.Authorization, custom), 'Bearer test-key');
	assert.equal(resolve(request.baseURL, custom), 'https://example.test/v1');
	assert.equal(resolve(request.baseURL, { $credentials: {} }), 'https://api.aicredits.in/v1');
	assert.equal(type.description.requestDefaults.baseURL, request.baseURL);
	assert.equal(request.method + ' ' + request.url, 'GET /credits');
});

test('all four operations target the gateway routes', () => {
	for (const [resource, method, url] of [
		['chat', 'POST', '/chat/completions'],
		['embeddings', 'POST', '/embeddings'],
		['account', 'GET', '/credits'],
		['models', 'GET', '/models'],
	]) {
		assert.deepEqual(operation(resource).routing.request, { method, url });
	}
});

test('model options use IDs and filter for each endpoint', () => {
	const catalog = [
		{ id: 'openai/chat', mode: 'chat', is_active: true, endpoints: ['/v1/chat/completions'] },
		{ id: 'openai/retired', mode: 'chat', is_active: false, endpoints: ['/v1/chat/completions'] },
		{ id: 'openai/no-endpoint', mode: 'chat', endpoints: [] },
		{ id: 'openai/embedding', mode: 'embedding', endpoints: ['/v1/embeddings'] },
		{ id: 'openai/legacy-embedding', mode: 'embedding' },
		{ id: 'openai/image', mode: 'image' },
	];

	for (const [resource, ids] of [
		['chat', ['openai/chat']],
		['embeddings', ['openai/embedding', 'openai/legacy-embedding']],
	]) {
		const model = properties.find(
			(entry) => entry.name === 'model' && entry.displayOptions.show.resource.includes(resource),
		);
		const routing = model.typeOptions.loadOptions.routing;
		const [root, filter, set] = routing.output.postReceive;
		assert.equal(routing.request.url, '/models');
		assert.equal(root.properties.property, 'data');
		const selected = catalog
			.filter((item) => resolve(filter.properties.pass, { $responseItem: item }))
			.map((item) => resolve(set.properties.value, { $responseItem: item }));
		assert.deepEqual(selected, ids);
	}
});

test('chat uses message objects and simplifies to the first response text when enabled', () => {
	const messages = [{ role: 'user', content: 'Say hello' }];
	const request = property('messages').routing.send;
	assert.equal(request.property, 'messages');
	assert.deepEqual(resolve(request.value, { $value: { message: messages } }), messages);

	const [simplify] = property('simplify').routing.output.postReceive;
	const response = { id: 'chat-1', choices: [{ message: { content: 'Hello' } }] };
	assert.equal(resolve(simplify.enabled, { $value: true }), true);
	assert.equal(resolve(simplify.enabled, { $value: false }), false);
	assert.equal(resolve(simplify.properties.text, { $responseItem: response }), 'Hello');
	assert.equal(resolve(simplify.properties.text, { $responseItem: { choices: [] } }), null);
});

test('embedding batches accept JSON and expression arrays', async () => {
	const [buildRequest] = property('batchInput').routing.send.preSend;
	for (const input of ['["First", "Second"]', ['First', 'Second']]) {
		const mapped = await buildRequest.call(
			{},
			{
				method: 'POST',
				body: { model: 'openai/embedding', input },
			},
		);
		assert.deepEqual(mapped.body, { model: 'openai/embedding', input: ['First', 'Second'] });
	}
});

test('embedding batches reject invalid JSON, empty batches, and non-string values', async () => {
	const [buildRequest] = property('batchInput').routing.send.preSend;
	for (const input of ['[', '[]', '"text"', ['First', 5]]) {
		await assert.rejects(
			() => buildRequest.call({ getNode: () => node }, { method: 'POST', body: { input } }),
			/Input must/,
		);
	}
});
