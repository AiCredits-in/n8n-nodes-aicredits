import type { INodeProperties } from 'n8n-workflow';

export function modelParameter(
	displayOptions: INodeProperties['displayOptions'],
	mode: 'chat' | 'embedding',
	endpoint: string,
): INodeProperties {
	return {
		displayName: 'Model Name or ID',
		name: 'model',
		type: 'options',
		default: '',
		required: true,
		displayOptions,
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		typeOptions: {
			loadOptions: {
				routing: {
					request: { method: 'GET', url: '/models' },
					output: {
						postReceive: [
							{ type: 'rootProperty', properties: { property: 'data' } },
							{
								type: 'filter',
								properties: {
									pass:
										'={{ $responseItem.is_active !== false && ' +
										'($responseItem.endpoints?.includes("' +
										endpoint +
										'") ?? ' +
										'($responseItem.mode || "chat") === "' +
										mode +
										'") }}',
								},
							},
							{
								type: 'setKeyValue',
								properties: {
									name: '={{ $responseItem.id }}',
									value: '={{ $responseItem.id }}',
								},
							},
							{ type: 'sort', properties: { key: 'name' } },
						],
					},
				},
			},
		},
		routing: { send: { type: 'body', property: 'model' } },
	};
}
