import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { colors } from '../theme/colors.js';
import { WorkspaceService } from '../service/workspace-service.js';
import { workspacePath } from '../hub/routes.js';
import { relativeTime } from './relative-time.js';
import { useWorkspaceRequest } from './useWorkspaceRequest.js';

interface NamespaceWorkspacesProps {
    namespace: string;
    service?: WorkspaceService;
}

/** The namespace's workspaces. Renders nothing while they load or when the namespace has none. */
export function NamespaceWorkspaces({ namespace, service }: NamespaceWorkspacesProps) {
    const workspaces = useMemo(() => service ?? new WorkspaceService(), [service]);
    const load = useCallback(() => workspaces.fetchWorkspaces(namespace), [workspaces, namespace]);
    const request = useWorkspaceRequest(load);

    if (request.status === 'loading' || (request.status === 'loaded' && request.value.length === 0)) {
        return null;
    }

    return (
        <section className="mt-10" aria-labelledby="namespace-workspaces-heading" data-testid="namespace-workspaces">
            <h2 id="namespace-workspaces-heading" className="text-[17px] font-bold" style={{ color: colors.redesign.ink }}>
                Workspaces
            </h2>
            {request.status === 'failed' ? (
                <p role="alert" className="mt-2 text-[13px]" style={{ color: colors.redesign.muted }}>
                    Workspaces could not be loaded.
                </p>
            ) : (
                <ul className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {request.value.map((w) => (
                        <li key={w.name}>
                            <Link
                                to={workspacePath(namespace, w.name)}
                                className="flex flex-col gap-2 h-full p-5 rounded-[10px] border hover:border-[var(--color-interaction)]"
                                style={{ borderColor: colors.redesign.border }}
                            >
                                <span className="text-[14px] font-semibold" style={{ color: colors.redesign.ink }}>
                                    {w.name}
                                </span>
                                {w.description && (
                                    <span className="text-[13px]" style={{ color: colors.redesign.muted }}>
                                        {w.description}
                                    </span>
                                )}
                                <span className="mt-auto pt-1 text-[12px]" style={{ color: colors.redesign.muted }}>
                                    {w.documentCount} documents · {w.repositoryCount} {w.repositoryCount === 1 ? 'repository' : 'repositories'} ·
                                    updated {relativeTime(w.updated)}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
