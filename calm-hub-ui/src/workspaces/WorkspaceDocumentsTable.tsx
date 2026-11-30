import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { WorkspaceDocument, WorkspaceDocumentType } from '../model/workspace.js';
import { resourcePath } from '../hub/routes.js';
import { TypeBadge } from '../hub/components/namespace-page/TypeBadge.js';
import type { CardResourceType } from '../hub/components/namespace-page/resource-type-meta.js';

const BADGE_TYPE: Record<WorkspaceDocumentType, CardResourceType> = {
    architectures: 'Architectures',
    patterns: 'Patterns',
    flows: 'Flows',
    standards: 'Standards',
    interfaces: 'Interfaces',
};

/** `ALL`, `REFERENCED`, or the name of a linked repository. */
type OwnerFilter = string;
const ALL = '\0all';
const REFERENCED = '\0referenced';

interface WorkspaceDocumentsTableProps {
    documents: WorkspaceDocument[];
    repositories: string[];
}

export function WorkspaceDocumentsTable({ documents, repositories }: WorkspaceDocumentsTableProps) {
    const [owner, setOwner] = useState<OwnerFilter>(ALL);
    const [outOfDateOnly, setOutOfDateOnly] = useState(false);

    const filters: { id: OwnerFilter; label: string; count: number }[] = [
        { id: ALL, label: 'All', count: documents.length },
        ...repositories.map((name) => ({ id: name, label: name, count: documents.filter((d) => d.owner === name).length })),
        { id: REFERENCED, label: 'Referenced', count: documents.filter((d) => !d.owner).length },
    ];
    const shown = documents.filter(
        (d) => (owner === ALL || (owner === REFERENCED ? !d.owner : d.owner === owner)) && (!outOfDateOnly || d.latestVersion)
    );

    return (
        <section aria-labelledby="workspace-documents" className="min-w-0 rounded-xl border border-base-300 bg-base-100 overflow-hidden">
            <h2 id="workspace-documents" className="px-4 pt-4 text-base font-semibold text-base-content">
                Documents
            </h2>
            <div className="flex flex-wrap items-center gap-2 p-4 border-b border-base-200">
                {filters.map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        aria-pressed={owner === f.id}
                        onClick={() => setOwner(f.id)}
                        className={`btn btn-sm rounded-full ${owner === f.id ? 'bg-[var(--calm-redesign-tint-bg)] text-[var(--calm-redesign-active-text)] border-[var(--color-interaction)]' : 'btn-ghost border-base-300'}`}
                    >
                        {f.label} <span className="opacity-70">{f.count}</span>
                    </button>
                ))}
                <label className="ml-auto flex items-center gap-2 text-sm text-base-content/70">
                    <input type="checkbox" className="checkbox checkbox-sm" checked={outOfDateOnly} onChange={(e) => setOutOfDateOnly(e.target.checked)} />
                    Only out of date
                </label>
            </div>
            <div className="overflow-x-auto">
                <table className="table">
                    <thead>
                        <tr>
                            <th scope="col">Document</th>
                            <th scope="col">Type</th>
                            <th scope="col">Namespace</th>
                            <th scope="col">Version</th>
                            <th scope="col">Owner</th>
                            <th scope="col">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((d) => (
                            <tr key={`${d.namespace}/${d.type}/${d.id}`}>
                                <td>
                                    <Link to={resourcePath(d)} className="link link-hover font-medium whitespace-nowrap">
                                        {d.id}
                                    </Link>
                                </td>
                                <td>
                                    <TypeBadge type={BADGE_TYPE[d.type]} />
                                </td>
                                <td className="font-mono text-sm">{d.namespace}</td>
                                <td className="font-mono text-sm">{d.version}</td>
                                <td>{d.owner ?? <span className="text-base-content/70">Referenced</span>}</td>
                                <td>
                                    {d.latestVersion ? (
                                        <span className="badge whitespace-nowrap border-[var(--calm-diff-mod-border)] bg-[var(--calm-diff-mod-bg)] text-[var(--calm-diff-mod-fg)]">{d.latestVersion} available</span>
                                    ) : (
                                        <span className="text-sm text-base-content/70">Up to date</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <p className="p-6 text-center text-sm text-base-content/70">No documents match the filters.</p>}
            </div>
        </section>
    );
}
