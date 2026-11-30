import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { WorkspaceDocumentsTable } from './WorkspaceDocumentsTable.js';
import type { WorkspaceDocument } from '../model/workspace.js';

const documents: WorkspaceDocument[] = [
    { namespace: 'finos', type: 'architectures', id: 'payment-service', version: '2.3.0', owner: 'payments-core' },
    { namespace: 'finos', type: 'flows', id: 'trade-capture', version: '0.9.0', owner: 'trading-gateway' },
    { namespace: 'shared', type: 'standards', id: 'api-naming', version: '1.1.0', latestVersion: '1.2.0' },
    { namespace: 'shared', type: 'patterns', id: 'secure-messaging', version: '1.0.0' },
];

const renderTable = () =>
    render(
        <MemoryRouter>
            <WorkspaceDocumentsTable documents={documents} repositories={['payments-core', 'trading-gateway']} />
        </MemoryRouter>
    );

const shownIds = () =>
    screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell')[0].textContent);

describe('WorkspaceDocumentsTable', () => {
    it('lists every document with a link to its version', () => {
        renderTable();
        expect(shownIds()).toEqual(['payment-service', 'trade-capture', 'api-naming', 'secure-messaging']);
        expect(screen.getByRole('link', { name: 'payment-service' })).toHaveAttribute('href', '/finos/architectures/payment-service/2.3.0');
    });

    it('marks an out-of-date reference', () => {
        renderTable();
        const row = screen.getByRole('link', { name: 'api-naming' }).closest('tr')!;
        expect(within(row).getByText('1.2.0 available')).toBeInTheDocument();
        expect(within(row).getByText('Referenced')).toBeInTheDocument();
    });

    it('filters by owning repository and by referenced documents', async () => {
        renderTable();
        await userEvent.click(screen.getByRole('button', { name: 'trading-gateway 1' }));
        expect(shownIds()).toEqual(['trade-capture']);
        expect(screen.getByRole('button', { name: 'trading-gateway 1' })).toHaveAttribute('aria-pressed', 'true');

        await userEvent.click(screen.getByRole('button', { name: 'Referenced 2' }));
        expect(shownIds()).toEqual(['api-naming', 'secure-messaging']);
    });

    it('shows only out-of-date documents, and says when none match', async () => {
        renderTable();
        await userEvent.click(screen.getByRole('checkbox', { name: 'Only out of date' }));
        expect(shownIds()).toEqual(['api-naming']);

        await userEvent.click(screen.getByRole('button', { name: 'payments-core 1' }));
        expect(screen.getByText('No documents match the filters.')).toBeInTheDocument();
    });
});
