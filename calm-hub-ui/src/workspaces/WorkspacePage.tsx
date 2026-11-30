import { useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/navigation/AppLayout.js';
import { WorkspaceService } from '../service/workspace-service.js';
import { WORKSPACES_PATH } from '../hub/routes.js';
import { relativeTime } from './relative-time.js';
import { useWorkspaceRequest } from './useWorkspaceRequest.js';
import { WorkspaceSummaryTiles } from './WorkspaceSummaryTiles.js';
import { WorkspaceDocumentsTable } from './WorkspaceDocumentsTable.js';
import { LinkedRepositories } from './LinkedRepositories.js';

function WorkspaceBody() {
    const { namespace = '', workspace = '' } = useParams();
    const service = useMemo(() => new WorkspaceService(), []);
    const load = useCallback(() => service.fetchWorkspace(namespace, workspace), [service, namespace, workspace]);
    const request = useWorkspaceRequest(load);

    const heading = (
        <div className="flex flex-col gap-1">
            <nav aria-label="Breadcrumb" className="text-sm text-base-content/70">
                <Link to={WORKSPACES_PATH} className="link link-hover">
                    Workspaces
                </Link>{' '}
                / {namespace}
            </nav>
            <h1 className="text-2xl font-bold text-base-content">{workspace}</h1>
        </div>
    );

    if (request.status !== 'loaded') {
        return (
            <>
                {heading}
                {request.status === 'loading' ? <p role="status">Loading workspace…</p> : <p role="alert">Workspace could not be loaded.</p>}
            </>
        );
    }
    const ws = request.value;
    return (
        <>
            {heading}
            {ws.description && <p className="text-base-content/80 max-w-3xl">{ws.description}</p>}
            <p className="text-sm text-base-content/70">Updated {relativeTime(ws.updated)}</p>
            <WorkspaceSummaryTiles workspace={ws} />
            <div className="flex flex-wrap gap-6 items-start">
                <div className="flex-[999_1_640px] min-w-0">
                    <WorkspaceDocumentsTable documents={ws.documents} repositories={ws.repositories.map((r) => r.name)} />
                </div>
                <div className="flex-[1_1_300px] min-w-0">
                    <LinkedRepositories repositories={ws.repositories} />
                </div>
            </div>
        </>
    );
}

export function WorkspacePage() {
    return (
        <AppLayout>
            <main className="flex-1 overflow-auto p-6">
                <div className="max-w-7xl mx-auto flex flex-col gap-5">
                    <WorkspaceBody />
                </div>
            </main>
        </AppLayout>
    );
}
