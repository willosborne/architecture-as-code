import { describe, expect, it } from 'vitest';
import axios from 'axios';
import { createWorkspaceMockAdapter, MOCK_WORKSPACES } from './workspace-mock-adapter.js';

const ax = axios.create({ adapter: createWorkspaceMockAdapter(MOCK_WORKSPACES, 0) });

describe('createWorkspaceMockAdapter', () => {
    it('lists a summary of each workspace in the namespace', async () => {
        const { data } = await ax.get('/api/calm/namespaces/finos/workspaces');
        expect(data.values).toHaveLength(2);
        expect(data.values[0]).toEqual(
            expect.objectContaining({ namespace: 'finos', name: 'payments-platform', documentCount: 11, repositoryCount: 2 })
        );
        expect(data.values[0]).not.toHaveProperty('documents');
    });

    it('lists no workspaces for a namespace that has none', async () => {
        const { data } = await ax.get('/api/calm/namespaces/other/workspaces');
        expect(data.values).toEqual([]);
    });

    it('returns one workspace', async () => {
        const { data } = await ax.get('/api/calm/namespaces/finos/workspaces/trading-ops');
        expect(data).toBe(MOCK_WORKSPACES[1]);
    });

    it('decodes the path segments', async () => {
        const adapter = createWorkspaceMockAdapter([{ ...MOCK_WORKSPACES[1], namespace: 'a b' }], 0);
        const { data } = await axios.create({ adapter }).get('/api/calm/namespaces/a%20b/workspaces/trading-ops');
        expect(data.namespace).toBe('a b');
    });

    it('replies 404 for an unknown workspace or path', async () => {
        await expect(ax.get('/api/calm/namespaces/finos/workspaces/none')).rejects.toMatchObject({ response: { status: 404 } });
        await expect(ax.get('/api/calm/other')).rejects.toMatchObject({ response: { status: 404 } });
        await expect(ax.post('/api/calm/namespaces/finos/workspaces')).rejects.toMatchObject({ response: { status: 404 } });
    });
});
