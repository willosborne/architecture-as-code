import type { LinkedRepository } from '../model/workspace.js';
import { relativeTime } from './relative-time.js';

export function LinkedRepositories({ repositories }: { repositories: LinkedRepository[] }) {
    return (
        <section aria-labelledby="linked-repositories" className="flex flex-col gap-3 p-5 rounded-xl border border-base-300 bg-base-100">
            <h2 id="linked-repositories" className="text-base font-semibold text-base-content">
                Linked repositories
            </h2>
            <ul className="flex flex-col gap-3">
                {repositories.map((repo) => (
                    <li key={repo.name} className="flex flex-col gap-1 p-3 rounded-lg border border-base-200">
                        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="link link-hover font-semibold text-base-content">
                            {repo.name}
                        </a>
                        <span className="text-xs font-mono text-base-content/70 break-all">
                            {repo.url} · {repo.branch}
                        </span>
                        <span className="text-xs text-base-content/70">Last push {relativeTime(repo.lastPush)}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
