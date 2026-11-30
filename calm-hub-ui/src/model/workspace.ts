/**
 * Workspace payloads (#3856). The backend does not serve them yet: `WorkspaceService` reads them from
 * `workspaceMockAdapter` until it does.
 *
 * - `GET /api/calm/workspaces`                                  → `{ values: WorkspaceSummary[] }`
 * - `GET /api/calm/namespaces/{namespace}/workspaces/{name}`    → `Workspace`
 */

export type WorkspaceDocumentType = 'architectures' | 'patterns' | 'flows' | 'standards' | 'interfaces';

export interface WorkspaceSummary {
    namespace: string;
    name: string;
    description?: string;
    documentCount: number;
    repositoryCount: number;
    /** ISO 8601 time of the last push to the workspace. */
    updated: string;
}

export interface LinkedRepository {
    name: string;
    url: string;
    branch: string;
    /** ISO 8601 time of the last push from this repository. */
    lastPush: string;
}

export interface WorkspaceDocument {
    namespace: string;
    type: WorkspaceDocumentType;
    id: string;
    /** The version that the workspace uses. */
    version: string;
    /** The newest version in CALM Hub, when it is newer than `version`. */
    latestVersion?: string;
    /** The name of the linked repository that owns the document. Absent for a referenced document. */
    owner?: string;
}

export interface Workspace extends Omit<WorkspaceSummary, 'documentCount' | 'repositoryCount'> {
    repositories: LinkedRepository[];
    documents: WorkspaceDocument[];
}
