import { needsReview } from "../shared/gates";
import { isActive, type RunSummary } from "../shared/types";
import { runBadge } from "../shared/workspace-badges";

export const workspaceSections = ["needs_input", "failed", "running", "attention", "done"] as const;
export type WorkspaceSection = (typeof workspaceSections)[number];

export function playbookWorkspaceSections(runs: readonly RunSummary[]): Map<string, WorkspaceSection> {
  const selected = new Map<string, { run: RunSummary; priority: number }>();
  for (const run of runs) {
    const priority = isActive(run) ? (run.gates.some(needsReview) ? 2 : 1) : 0;
    const current = selected.get(run.workspaceId);
    if (!current || priority > current.priority ||
      (priority === current.priority && run.updatedAt > current.run.updatedAt)) {
      selected.set(run.workspaceId, { run, priority });
    }
  }

  const sections = new Map<string, WorkspaceSection>();
  for (const [workspaceId, { run, priority }] of selected) {
    const { state } = runBadge(run);
    const section = priority === 2 ? "needs_input"
      : state === "failed" || state === "canceled" ? "failed"
      : state === "running" ? "running"
      : state === "done" ? "done"
      : "attention";
    sections.set(workspaceId, section);
  }
  return sections;
}
