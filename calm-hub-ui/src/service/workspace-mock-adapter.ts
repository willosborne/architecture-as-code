import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { Workspace, WorkspaceSummary } from '../model/workspace.js';

/**
 * Serves the proposed workspace endpoints (#3856) from fixed data, until CALM Hub has them. Remove it when the
 * backend lands: `WorkspaceService` then uses `apiClient`.
 */

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

export const MOCK_WORKSPACES: Workspace[] = [
    {
        namespace: 'finos',
        name: 'payments-platform',
        description: 'The payment and trading architectures, shared by two repositories.',
        updated: hoursAgo(2),
        repositories: [
            { name: 'payments-core', url: 'https://github.com/example/payments-core', branch: 'main', lastPush: hoursAgo(26) },
            { name: 'trading-gateway', url: 'https://github.com/example/trading-gateway', branch: 'main', lastPush: hoursAgo(2) },
        ],
        documents: [
            { namespace: 'finos', type: 'architectures', id: 'payment-service', version: '2.3.0', owner: 'payments-core' },
            { namespace: 'finos', type: 'architectures', id: 'settlement', version: '1.8.0', owner: 'payments-core' },
            { namespace: 'finos', type: 'flows', id: 'card-authorisation', version: '1.2.0', owner: 'payments-core' },
            { namespace: 'finos', type: 'interfaces', id: 'ledger-api', version: '3.0.1', owner: 'payments-core' },
            { namespace: 'finos', type: 'patterns', id: 'payment-gateway', version: '1.0.0', owner: 'payments-core' },
            { namespace: 'finos', type: 'architectures', id: 'order-routing', version: '1.4.0', owner: 'trading-gateway' },
            { namespace: 'finos', type: 'flows', id: 'trade-capture', version: '0.9.0', owner: 'trading-gateway' },
            { namespace: 'finos', type: 'interfaces', id: 'fix-session', version: '2.1.0', owner: 'trading-gateway' },
            { namespace: 'shared-standards', type: 'standards', id: 'api-naming', version: '1.1.0', latestVersion: '1.2.0' },
            { namespace: 'shared-standards', type: 'standards', id: 'data-classification', version: '2.0.0' },
            { namespace: 'security', type: 'patterns', id: 'secure-messaging', version: '1.0.2', latestVersion: '1.1.0' },
        ],
    },
    {
        namespace: 'finos',
        name: 'trading-ops',
        description: 'Operational runbooks and monitoring flows for the trading desk.',
        updated: hoursAgo(72),
        repositories: [{ name: 'trading-ops', url: 'https://github.com/example/trading-ops', branch: 'main', lastPush: hoursAgo(72) }],
        documents: [
            { namespace: 'finos', type: 'architectures', id: 'trade-monitoring', version: '1.0.0', owner: 'trading-ops' },
            { namespace: 'finos', type: 'flows', id: 'incident-escalation', version: '1.1.0', owner: 'trading-ops' },
            { namespace: 'finos', type: 'architectures', id: 'order-routing', version: '1.3.0', latestVersion: '1.4.0' },
        ],
    },
];

const summary = ({ repositories, documents, ...rest }: Workspace): WorkspaceSummary => ({
    ...rest,
    documentCount: documents.length,
    repositoryCount: repositories.length,
});

const WORKSPACE_PATH = /^\/api\/calm\/namespaces\/([^/]+)\/workspaces\/([^/]+)$/;

export function createWorkspaceMockAdapter(workspaces: Workspace[] = MOCK_WORKSPACES, delayMs = 150): AxiosAdapter {
    return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        const reply = (status: number, data: unknown): AxiosResponse => ({ status, statusText: '', data, headers: {}, config });
        const url = config.url ?? '';

        if (config.method === 'get' && url === '/api/calm/workspaces') {
            return reply(200, { values: workspaces.map(summary) });
        }
        const match = config.method === 'get' ? WORKSPACE_PATH.exec(url) : null;
        const found = match && workspaces.find((w) => w.namespace === decodeURIComponent(match[1]) && w.name === decodeURIComponent(match[2]));
        if (found) {
            return reply(200, found);
        }
        const response = reply(404, 'Not found');
        throw new AxiosError('Request failed with status code 404', AxiosError.ERR_BAD_REQUEST, config, undefined, response);
    };
}
