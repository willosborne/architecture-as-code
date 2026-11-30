import type { Workspace } from '../model/workspace.js';

interface TileProps {
    label: string;
    value: number;
    detail: string;
    warning?: boolean;
}

function Tile({ label, value, detail, warning }: TileProps) {
    return (
        <div className={`flex flex-col gap-1 p-4 rounded-xl border bg-base-100 ${warning ? 'border-warning' : 'border-base-300'}`}>
            <dt className="text-sm text-base-content/70">{label}</dt>
            <dd className="text-3xl font-bold text-base-content">{value}</dd>
            <dd className="text-sm text-base-content/70">{detail}</dd>
        </div>
    );
}

export function WorkspaceSummaryTiles({ workspace }: { workspace: Workspace }) {
    const { documents, repositories } = workspace;
    const owned = documents.filter((d) => d.owner).length;
    const namespaces = [...new Set(documents.map((d) => d.namespace))];
    const outOfDate = documents.filter((d) => d.latestVersion).length;
    return (
        <dl className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
            <Tile label="Documents" value={documents.length} detail={`${owned} owned · ${documents.length - owned} referenced`} />
            <Tile label="Namespaces" value={namespaces.length} detail={namespaces.join(' · ')} />
            <Tile label="Linked repositories" value={repositories.length} detail={repositories.map((r) => r.name).join(' · ')} />
            <Tile
                label="Out-of-date references"
                value={outOfDate}
                detail={outOfDate ? 'A newer version is in CALM Hub' : 'All references are current'}
                warning={outOfDate > 0}
            />
        </dl>
    );
}
