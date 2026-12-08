# Group sidebar workspaces by playbook status

## Status

Accepted.

## Context

Paseo's default sidebar derives workspace status from agent activity. A playbook can still be working or waiting for approval when its agents are idle. The plugin API supports providing an entire sidebar view, and workspace row badges cannot change the default grouping.

## Decision

Offer a selectable Playbooks sidebar view with workspaces as rows. Use a pending human approval first, then the latest active run, then the latest finished run that has not been archived. Workspaces without a run from the view's Playbooks host use the Paseo workspace indicator. A subscription invalidates the existing overview cache after persisted run changes.

## Consequences

The view uses Paseo workspace references for navigation and preserves existing workspace visibility. Its grouping tracks script and gate changes even when agent activity is unchanged. The view requires a client that supports sidebar contributions.
