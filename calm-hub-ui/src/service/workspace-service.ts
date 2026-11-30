import axios, { AxiosInstance } from 'axios';
import { getAuthHeaders } from '../authService.js';
import type { Workspace, WorkspaceSummary } from '../model/workspace.js';
import { createWorkspaceMockAdapter } from './workspace-mock-adapter.js';

export class WorkspaceService {
    private readonly ax: AxiosInstance;

    constructor(axiosInstance?: AxiosInstance) {
        // The backend has no workspace endpoints yet (#3856). Use `apiClient` when it has.
        this.ax = axiosInstance ?? axios.create({ adapter: createWorkspaceMockAdapter() });
    }

    public async fetchWorkspaces(namespace: string): Promise<WorkspaceSummary[]> {
        const headers = await getAuthHeaders();
        return this.ax
            .get(`/api/calm/namespaces/${encodeURIComponent(namespace)}/workspaces`, { headers })
            .then((res) => {
                const values: WorkspaceSummary[] = Array.isArray(res.data?.values) ? res.data.values : [];
                return values.sort((a, b) => a.name.localeCompare(b.name));
            })
            .catch((error) => {
                const errorMessage = `Error fetching workspaces for namespace ${namespace}:`;
                console.error('%s', errorMessage, error);
                return Promise.reject(new Error(errorMessage));
            });
    }

    public async fetchWorkspace(namespace: string, name: string): Promise<Workspace> {
        const headers = await getAuthHeaders();
        return this.ax
            .get(`/api/calm/namespaces/${encodeURIComponent(namespace)}/workspaces/${encodeURIComponent(name)}`, { headers })
            .then((res) => res.data as Workspace)
            .catch((error) => {
                const errorMessage = `Error fetching workspace ${namespace}/${name}:`;
                console.error('%s', errorMessage, error);
                return Promise.reject(new Error(errorMessage));
            });
    }
}
