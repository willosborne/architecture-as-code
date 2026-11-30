import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { NamespaceWorkspaces } from './NamespaceWorkspaces.js';
import { WorkspaceService } from '../service/workspace-service.js';
import type { WorkspaceSummary } from '../model/workspace.js';

const serviceWith = (fetchWorkspaces: () => Promise<WorkspaceSummary[]>) => {
    const service = new WorkspaceService();
    vi.spyOn(service, 'fetchWorkspaces').mockImplementation(fetchWorkspaces);
    return service;
};

const renderSection = (service: WorkspaceService) =>
    render(
        <MemoryRouter>
            <NamespaceWorkspaces namespace="finos" service={service} />
        </MemoryRouter>
    );

describe('NamespaceWorkspaces', () => {
    it('links to each workspace of the namespace', async () => {
        const service = serviceWith(() =>
            Promise.resolve([
                { namespace: 'finos', name: 'payments-platform', description: 'Payments', documentCount: 11, repositoryCount: 2, updated: new Date().toISOString() },
                { namespace: 'finos', name: 'trading-ops', documentCount: 3, repositoryCount: 1, updated: new Date().toISOString() },
            ])
        );
        renderSection(service);

        const link = await screen.findByRole('link', { name: /payments-platform/ });
        expect(service.fetchWorkspaces).toHaveBeenCalledWith('finos');
        expect(link).toHaveAttribute('href', '/namespace/finos/workspaces/payments-platform');
        expect(link).toHaveTextContent('11 documents · 2 repositories');
        expect(screen.getByRole('link', { name: /trading-ops/ })).toHaveTextContent('3 documents · 1 repository');
        expect(screen.getByRole('heading', { name: 'Workspaces' })).toBeInTheDocument();
    });

    it('renders nothing when the namespace has no workspaces', async () => {
        const service = serviceWith(() => Promise.resolve([]));
        const { container } = renderSection(service);
        await waitFor(() => expect(service.fetchWorkspaces).toHaveBeenCalled());
        expect(container).toBeEmptyDOMElement();
    });

    it('says when the workspaces cannot be loaded', async () => {
        renderSection(serviceWith(() => Promise.reject(new Error('no'))));
        expect(await screen.findByRole('alert')).toHaveTextContent('Workspaces could not be loaded.');
    });
});
