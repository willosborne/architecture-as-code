import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspacePage } from './WorkspacePage.js';
import { WorkspaceService } from '../service/workspace-service.js';
import { MOCK_WORKSPACES } from '../service/workspace-mock-adapter.js';
import { WORKSPACE_ROUTE } from '../hub/routes.js';

vi.mock('../components/navbar/Navbar.js', () => ({ Navbar: () => <nav>Navbar</nav> }));
afterEach(() => vi.restoreAllMocks());

const renderAt = (path: string) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path={WORKSPACE_ROUTE} element={<WorkspacePage />} />
            </Routes>
        </MemoryRouter>
    );

describe('WorkspacePage', () => {
    it('loads the workspace named by the route', async () => {
        const fetch = vi.spyOn(WorkspaceService.prototype, 'fetchWorkspace').mockResolvedValue(MOCK_WORKSPACES[0]);
        renderAt('/namespace/finos/workspaces/payments-platform');

        expect(screen.getByRole('heading', { level: 1, name: 'payments-platform' })).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Loading workspace…');
        expect(await screen.findByRole('heading', { name: 'Documents' })).toBeInTheDocument();
        expect(fetch).toHaveBeenCalledWith('finos', 'payments-platform');
    });

    it('shows the summary, the documents and the linked repositories', async () => {
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspace').mockResolvedValue(MOCK_WORKSPACES[0]);
        renderAt('/namespace/finos/workspaces/payments-platform');

        await screen.findByRole('heading', { name: 'Documents' });
        expect(screen.getByText('8 owned · 3 referenced')).toBeInTheDocument();
        expect(screen.getByText('finos · shared-standards · security')).toBeInTheDocument();
        expect(screen.getByText('A newer version is in CALM Hub')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'trading-gateway' })).toHaveAttribute('href', 'https://github.com/example/trading-gateway');
        expect(screen.getByRole('link', { name: 'finos' })).toHaveAttribute('href', '/namespace/finos');
    });

    it('says when every reference is current', async () => {
        const current = { ...MOCK_WORKSPACES[0], documents: MOCK_WORKSPACES[0].documents.map((d) => ({ ...d, latestVersion: undefined })) };
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspace').mockResolvedValue(current);
        renderAt('/namespace/finos/workspaces/payments-platform');
        expect(await screen.findByText('All references are current')).toBeInTheDocument();
    });

    it('says when the workspace cannot be loaded', async () => {
        vi.spyOn(WorkspaceService.prototype, 'fetchWorkspace').mockRejectedValue(new Error('no'));
        renderAt('/namespace/finos/workspaces/none');
        expect(await screen.findByRole('alert')).toHaveTextContent('Workspace could not be loaded.');
    });
});
