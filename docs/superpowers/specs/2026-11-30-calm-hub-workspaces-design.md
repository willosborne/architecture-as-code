# CALM Hub Workspaces — Design Spec

**Date:** 2026-11-30
**Issue:** [#3856](https://github.com/finos/architecture-as-code/issues/3856)
**Branch:** feat/calm-hub-ui-workspace-view (UI mockup with mock data)
**Status:** Draft, for review

---

## Goal

Store CALM workspaces in CALM Hub. A workspace groups the documents of one project. It records which
linked repository owns each document, so that:

- CALM Hub can show a project view of a workspace, including documents in other namespaces.
- Several repositories can share one workspace. A bump in one repository does not cause an endless
  chain of bumps in another, because each repository bumps only the documents that it owns.
- The UI and the VS Code extension can move between the documents of a workspace.

A workspace is internal state that the CLI and CALM Hub manage. Users do not write it, and it needs
no change to the CALM schema.

---

## Scope

- **In scope:** the CALM Hub API, storage and service for workspaces; the change of the UI from mock
  data to the API.
- **Out of scope:** the CLI commands (`link`, `pull`, ownership-aware `bump`), the VS Code online
  mode, forks in personal namespaces. Each gets its own issue.

---

## Concepts

| Term | Meaning |
|---|---|
| Workspace | A named record in one namespace. Its documents can be in any namespace |
| Linked repository | A repository that pushes to the workspace. Identified by a name that is unique in the workspace |
| Owned document | A document that one linked repository owns. Only that repository bumps and pushes it |
| Referenced document | A document that an owned document refers to, but that no linked repository owns. CALM Hub derives this list; nobody writes it |
| Document key | `{namespace}/{type}/{id}`, where `id` is the custom (name-based) id that `workspace push` uses |

A document has one owner at most, in each workspace.

---

## API

All endpoints are under `/api/calm/namespaces/{namespace}/workspaces`. Each endpoint declares
`@Produces(MediaType.APPLICATION_JSON)` and sanitises any echoed input (see `calm-hub/AGENTS.md`).

| # | Method and path | Scope | Purpose |
|---|---|---|---|
| 1 | `GET /workspaces` | `READ` | List the workspace summaries of the namespace |
| 2 | `GET /workspaces/{name}` | `READ` | Get one workspace with its repositories and documents |
| 3 | `PUT /workspaces/{name}/repositories/{repo}` | `WRITE` | Link a repository and set the documents that it owns. Creates the workspace if it does not exist |
| 4 | `DELETE /workspaces/{name}/repositories/{repo}` | `WRITE` | Unlink a repository. Its documents stay in CALM Hub |
| 5 | `DELETE /workspaces/{name}` | `ADMIN` | Delete the workspace record. The documents stay in CALM Hub |
| 6 | `GET /api/calm/namespaces/{namespace}/{type}/{id}/workspaces` | `READ` | Optional. List the workspaces that hold a document |

### 1. List workspaces

```json
{ "values": [
  { "namespace": "finos", "name": "payments-platform", "description": "…",
    "documentCount": 11, "repositoryCount": 2, "updated": "2026-11-30T10:00:00Z" }
] }
```

Sorted by name. An empty namespace gives an empty list.

### 2. Get a workspace

```json
{
  "namespace": "finos",
  "name": "payments-platform",
  "description": "…",
  "updated": "2026-11-30T10:00:00Z",
  "repositories": [
    { "name": "payments-core", "url": "https://github.com/example/payments-core", "branch": "main",
      "lastPush": "2026-11-29T08:00:00Z" }
  ],
  "documents": [
    { "namespace": "finos", "type": "architectures", "id": "payment-service", "version": "2.3.0",
      "owner": "payments-core", "references": ["shared-standards/standards/api-naming"] },
    { "namespace": "shared-standards", "type": "standards", "id": "api-naming", "version": "1.1.0",
      "latestVersion": "1.2.0", "references": [] }
  ]
}
```

- `documents` holds the owned documents, then the referenced documents.
- `version` is the version that the workspace uses. For a referenced document, it is the version
  that the owned documents refer to.
- `latestVersion` is present only when CALM Hub has a newer release. CALM Hub derives it when the
  workspace is read. It is never stored.
- `owner` is absent for a referenced document.
- `status: "missing"` marks an owned document that is no longer in CALM Hub.
- `status: "restricted"` marks a document in a namespace that the caller cannot read. The row keeps
  its key and owner, and has no version or references.

### 3. Link a repository and set its documents

Request:

```json
{
  "url": "https://github.com/example/payments-core",
  "branch": "main",
  "description": "…",
  "documents": [
    { "namespace": "finos", "type": "architectures", "id": "payment-service", "version": "2.3.0",
      "references": [{ "namespace": "shared-standards", "type": "standards", "id": "api-naming", "version": "1.1.0" }] }
  ]
}
```

Rules:

- The request replaces the documents of this repository only. The other repositories do not change.
- An empty `documents` list links the repository without documents (`calm workspace link`).
- `description` is optional. When present, it replaces the workspace description.
- Each owned document must exist in CALM Hub at that version. `workspace push` publishes the
  documents first, then sends this request.
- The caller needs `WRITE` on the namespace of the workspace and on the namespace of each owned
  document.
- `references` comes from the CLI, which resolves the references in `bump`. CALM Hub does not parse
  documents to find them.
- Sets `lastPush` of the repository and `updated` of the workspace to the time of the request.

Responses:

| Status | When |
|---|---|
| `201` | The workspace did not exist and was created |
| `200` | The workspace exists and was updated |
| `400` | The body is not valid, or a name or key does not match the resource id rules |
| `403` | The caller cannot write to a namespace in the request |
| `404` | A document in `documents` does not exist at that version |
| `409` | A document in `documents` is owned by another repository. The body names the document and the owner |

### Errors common to all endpoints

`400` for a namespace, workspace or repository name that does not match the resource id rules.
`404` for an unknown namespace or workspace. `501` in GitHub mode for the write endpoints, as for
other resources.

---

## Storage

One record for each workspace. The record stores what the repositories send. CALM Hub derives
summaries, referenced documents and `latestVersion` when it reads.

```
Workspace { namespace, name, description, created, updated,
            repositories: [ { name, url, branch, lastPush,
                              documents: [ { namespace, type, id, version,
                                             references: [ { namespace, type, id, version } ] } ] } ] }
```

| Store | Work |
|---|---|
| `WorkspaceStore` interface | `list(namespace)`, `get(namespace, name)`, `putRepository(...)`, `deleteRepository(...)`, `delete(...)` |
| `MongoWorkspaceStore` | Collection `workspaces`, unique index on `(namespace, name)`. Add a migration step for the index |
| `NitriteWorkspaceStore` | Same shape. Standalone and read-only modes |
| GitHub mode | A stub: reads give no workspaces, writes give `501` |
| `WorkspaceStoreProducer` | Selects the store from `calm.database.mode`. It needs a `github` arm |

`putRepository` must be atomic for each workspace, so two repositories that push at the same time do
not lose each other's change. In Mongo, update the one repository entry with `arrayFilters`, or use a
version field and retry on conflict.

---

## Service

`WorkspaceService` builds the API replies from the stored record:

- **Summaries:** count the owned and referenced documents and the repositories.
- **Referenced documents:** the targets of all `references` that no repository owns. If two owned
  documents refer to different versions of one document, show the highest version.
- **`latestVersion`:** for each document, read the versions through the resource mapping store and
  compare releases. Ignore `-SNAPSHOT` versions. One lookup for each document is acceptable at first;
  batch it when a workspace is large.
- **Ownership conflicts:** refuse a `PUT` that claims a document that another repository owns.
- **Access:** mark the documents in namespaces that the caller cannot read as `restricted`.

---

## UI

The UI mockup on the branch uses this API shape already, served by `workspace-mock-adapter.ts`.

| Change | Work |
|---|---|
| Use the API | Change the default of `WorkspaceService` to `apiClient` and delete the mock adapter |
| Statuses | Show `missing` and `restricted` rows in the document table |
| Navigation between documents | Use `references` for "Refers to" and "Referred to by" on the document page, with `?workspace={namespace}/{name}` in the URL. A separate UI issue |

---

## Testing

- Resource tests for each endpoint: success, validation, access, `404` and `409`.
- Service tests: referenced documents, `latestVersion` with snapshots, restricted documents,
  conflicts.
- Store tests for Mongo and Nitrite, and a producer test for each mode.
- An integration test with two repositories that refer to each other: after repeated pushes, neither
  repository owns the other's documents, and no push needs a new version. This is the key test of
  #3856.

---

## Delivery

| PR | Content | Depends on |
|---|---|---|
| 1 | Store, service and read API (1, 2). The UI uses the API | — |
| 2 | Write API (3–5), audit log entries | 1 |
| 3 | Optional: document lookup (6), MCP tools `list_workspaces` and `get_workspace` | 1 |
| — | CLI: `link`, `pull`, ownership in `push` and `bump` | 2 |
| — | UI: navigation between documents | 1 |

Each PR updates the CALM Hub API docs (`docs/docs/calm-hub/`) and `calm-hub/AGENTS.md`.

---

## Decisions

| Decision | Proposal | Alternative |
|---|---|---|
| Where references come from | The CLI sends them in `PUT` | CALM Hub parses each document type |
| How a repository writes | It replaces only its own documents (`PUT …/repositories/{repo}`) | One `PUT` of the whole workspace, which loses concurrent pushes |
| Unreadable documents | Show a `restricted` row | Leave them out, which makes counts and dependencies wrong |
| A deleted owned document | Keep it with `status: "missing"`; the next push fixes it | Remove it from the workspace |
| Narrative documents (ADRs and other `documents` types) | Include them now | Add them later |

These open questions from #3856 do not change the API, so they stay with the CLI and VS Code issues:
whether `check` fails or warns on an out-of-date reference, how to handle a circular reference
between two workspaces, and whether a user can edit a referenced document.
