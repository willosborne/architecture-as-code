import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspacesPage } from './WorkspacesPage.js';
import { WorkspaceService } from '../service/workspace-service.js';

vi.mock('../components/navbar/Navbar.js', () => ({ Navbar: () => <nav>Navbar</nav> }));
afterEach(() => vi.restoreAllMocks());

const renderPage = () =>
    render(
        <MemoryRouter>
            <WorkspacesPage />
        </MemoryRouter>
    );

describe('WorkspacesPage', () => {
    it('links to each workspace', async () => {
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspaces').mockResolvedValue([
            { namespace: 'finos', name: 'payments-platform', description: 'Payments', documentCount: 11, repositoryCount: 2, updated: new Date().toISOString() },
            { namespace: 'finos', name: 'trading-ops', documentCount: 3, repositoryCount: 1, updated: new Date().toISOString() },
        ]);
        renderPage();

        expect(screen.getByRole('status')).toHaveTextContent('Loading workspaces…');
        const link = await screen.findByRole('link', { name: /payments-platform/ });
        expect(link).toHaveAttribute('href', '/workspaces/finos/payments-platform');
        expect(link).toHaveTextContent('11 documents · 2 repositories');
        expect(screen.getByRole('link', { name: /trading-ops/ })).toHaveTextContent('3 documents · 1 repository');
    });

    it('says when there are no workspaces', async () => {
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspaces').mockResolvedValue([]);
        renderPage();
        expect(await screen.findByText(/No workspaces yet/)).toBeInTheDocument();
    });

    it('says when the workspaces cannot be loaded', async () => {
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspaces').mockRejectedValue(new Error('no'));
        renderPage();
        expect(await screen.findByRole('alert')).toHaveTextContent('Workspaces could not be loaded.');
    });
});
