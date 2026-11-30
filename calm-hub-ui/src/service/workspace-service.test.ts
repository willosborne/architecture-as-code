import { afterEach, describe, expect, it, vi } from 'vitest';
import AxiosMockAdapter from 'axios-mock-adapter';
import axios from 'axios';
import { WorkspaceService } from './workspace-service.js';
import { MOCK_WORKSPACES } from './workspace-mock-adapter.js';

const ax = axios.create();
const mock = new AxiosMockAdapter(ax as never);
const service = new WorkspaceService(ax);

const summary = (namespace: string, name: string) => ({ namespace, name, documentCount: 1, repositoryCount: 1, updated: '2026-01-01T00:00:00Z' });

afterEach(() => {
    mock.reset();
    vi.restoreAllMocks();
});

describe('fetchWorkspaces', () => {
    it('returns the workspaces of the namespace sorted by name', async () => {
        mock.onGet('/api/calm/namespaces/a%2Fb/workspaces').reply(200, { values: [summary('a/b', 'z'), summary('a/b', 'c')] });
        const result = await service.fetchWorkspaces('a/b');
        expect(result.map((w) => w.name)).toEqual(['c', 'z']);
    });

    it('returns no workspaces when the reply has no list', async () => {
        mock.onGet('/api/calm/namespaces/finos/workspaces').reply(200, {});
        expect(await service.fetchWorkspaces('finos')).toEqual([]);
    });

    it('rejects on an error', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mock.onGet('/api/calm/namespaces/finos/workspaces').reply(500);
        await expect(service.fetchWorkspaces('finos')).rejects.toThrow('Error fetching workspaces for namespace finos:');
    });
});

describe('fetchWorkspace', () => {
    it('encodes the path segments and returns the workspace', async () => {
        mock.onGet('/api/calm/namespaces/a%2Fb/workspaces/c%20d').reply(200, MOCK_WORKSPACES[0]);
        expect(await service.fetchWorkspace('a/b', 'c d')).toEqual(MOCK_WORKSPACES[0]);
    });

    it('rejects on an error', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mock.onGet('/api/calm/namespaces/finos/workspaces/none').reply(404);
        await expect(service.fetchWorkspace('finos', 'none')).rejects.toThrow('Error fetching workspace finos/none:');
    });
});

describe('default instance', () => {
    it('reads the mock workspaces until the backend has them', async () => {
        const result = await new WorkspaceService().fetchWorkspaces('finos');
        expect(result.map((w) => w.name)).toEqual(['payments-platform', 'trading-ops']);
    });
});
