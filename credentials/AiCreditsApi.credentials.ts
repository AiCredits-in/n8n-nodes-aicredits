import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

const defaultBaseUrl = 'https://api.aicredits.in/v1';
export const apiBaseUrl =
	'={{ ($credentials.baseUrl || "").trim().replace(/\\/+$/, "") || "' + defaultBaseUrl + '" }}';

export class AiCreditsApi implements ICredentialType {
	name = 'aiCreditsApi';
	displayName = 'AICredits API';
	icon = {
		light: 'file:../nodes/AiCredits/aicredits.svg',
		dark: 'file:../nodes/AiCredits/aicredits.dark.svg',
	} as const;
	documentationUrl = 'https://aicredits.in/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: defaultBaseUrl,
			description: 'The API root, including /v1',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '={{ "Bearer " + $credentials.apiKey.trim() }}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: apiBaseUrl,
			url: '/credits',
			method: 'GET',
		},
	};
}
