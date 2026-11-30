import { useEffect, useState } from 'react';

export type WorkspaceRequest<T> = { status: 'loading' } | { status: 'failed' } | { status: 'loaded'; value: T };

/** Loads again when `load` changes. A reply counts only for the `load` that sent it. */
export function useWorkspaceRequest<T>(load: () => Promise<T>): WorkspaceRequest<T> {
    const [settled, setSettled] = useState<{ load: () => Promise<T>; request: WorkspaceRequest<T> }>();
    useEffect(() => {
        let current = true;
        load().then(
            (value) => current && setSettled({ load, request: { status: 'loaded', value } }),
            () => current && setSettled({ load, request: { status: 'failed' } })
        );
        return () => {
            current = false;
        };
    }, [load]);
    return settled?.load === load ? settled.request : { status: 'loading' };
}
