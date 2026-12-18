---
name: commit
description: "Create a git commit in notiq-viewer's `Type: Subject` style. Use when: (1) user asks to commit, (2) user runs /commit, (3) user wants a commit message written for staged or unstaged changes."
---

# Commit

Create git commit(s) for notiq-viewer. The repo has no commitlint, so this skill is the source of truth for the
message format. (Adapted from the DI-PDF-Remaster `commit` skill; this repo is one app, so there is no `(Area)`.)

## Steps

1. Run `git diff --cached --stat` to check what is staged.
2. **If nothing is staged**, run `git status --short` and `git diff`:
   - Do not commit `.env*`, secrets, `node_modules`, `build/` or `coverage/`
   - Group changes by logical concern: a dependency bump, a refactor and a feature are separate commits
   - Stage with `git add <files>` then commit
3. **If files are already staged**, commit only those.
4. Read the staged diffs and write the message from the change, not from filenames.
5. Before committing code, run `npm run lint`, `npm run typecheck` and `npm test` (CI runs the same).

## Format

```
Type: Subject

- Optional bullet 1
- Optional bullet 2
```

Examples:

```
Feat: Remember the last used email on the sign-in page
Fix: Keep the language prefix when redirecting after sign-in
Build: Move the viewer to Next.js and the dsys design system
Test: Add unit tests for validation utils
```

| Type | When |
|------|------|
| `Feat` | New capability |
| `Fix` | Bug fix |
| `Refactor` | No behavior change |
| `Chore` | Maintenance, deps, config, cleanup |
| `Build` | Tooling, bundler, lint config, new build deps |
| `Docs` | Documentation only |
| `Test` | Tests only |
| `Perf` | Performance |
| `Security` | Security fix |

## Rules

- Type is capitalized; subject starts with a capital letter, imperative mood, no trailing period
- Header max ~72 characters
- Never `--no-verify` unless the user asks
- Never amend unless the user asks and the commit is unpushed and authored in this session
- Never auto-stage untracked files that look like secrets
- Do not use conventional-commit lowercase (`feat(ui):`) or emoji prefixes

## Command

```bash
git commit -m "$(cat <<'MSG'
Fix: Return to the dashboard after closing the share dialog

- Optional bullet
MSG
)"
```

After committing, run `git status`.
