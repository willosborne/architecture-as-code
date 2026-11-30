import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { AppLayout } from '../components/navigation/AppLayout.js';
import { WorkspaceService } from '../service/workspace-service.js';
import { workspacePath } from '../hub/routes.js';
import { EmptyState } from '../hub/components/namespace-page/EmptyState.js';
import { relativeTime } from './relative-time.js';
import { useWorkspaceRequest } from './useWorkspaceRequest.js';

function WorkspaceList() {
    const service = useMemo(() => new WorkspaceService(), []);
    const load = useCallback(() => service.fetchWorkspaces(), [service]);
    const request = useWorkspaceRequest(load);

    if (request.status === 'loading') {
        return <p role="status">Loading workspaces…</p>;
    }
    if (request.status === 'failed') {
        return <p role="alert">Workspaces could not be loaded.</p>;
    }
    if (request.value.length === 0) {
        return <EmptyState message="No workspaces yet. A workspace is created the first time it is pushed." />;
    }
    return (
        <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
            {request.value.map((w) => (
                <li key={`${w.namespace}/${w.name}`}>
                    <Link
                        to={workspacePath(w.namespace, w.name)}
                        className="flex flex-col gap-2 h-full p-5 rounded-xl border border-base-300 bg-base-100 hover:border-[var(--color-interaction)]"
                    >
                        <span className="text-xs font-mono text-base-content/70">{w.namespace}</span>
                        <span className="font-semibold text-base-content">{w.name}</span>
                        {w.description && <span className="text-sm text-base-content/70">{w.description}</span>}
                        <span className="mt-auto pt-2 text-xs text-base-content/70">
                            {w.documentCount} documents · {w.repositoryCount} {w.repositoryCount === 1 ? 'repository' : 'repositories'} · updated{' '}
                            {relativeTime(w.updated)}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

export function WorkspacesPage() {
    return (
        <AppLayout>
            <main className="flex-1 overflow-auto p-6">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">
                    <h1 className="flex items-center gap-3 text-2xl font-bold text-base-content">
                        <LayoutGrid className="h-6 w-6" aria-hidden="true" />
                        Workspaces
                    </h1>
                    <WorkspaceList />
                </div>
            </main>
        </AppLayout>
    );
}
