# Claude Code skills for notiq-viewer

Claude Code loads these automatically when working in this repo; each can also be invoked as `/<name>`.

| Skill | What it's for | Source |
|---|---|---|
| `commit`, `commit-push` | `Type: Subject` commits, branch + push flow | Adapted from DI-PDF-Remaster |
| `lint-and-format` | ESLint, Prettier, tsc, Vitest rules for this app | Written for this repo (based on DI-PDF-Remaster) |
| `i18n` | English + Vietnamese translation workflow | Adapted from DI-PDF-Remaster |
| `react-best-practices` | React performance rules (Vercel), with a Vite + React 18 adaptation | DI-PDF-Remaster ← vercel-labs/agent-skills (MIT) |
| `composition-patterns` | Component API patterns (Vercel) | DI-PDF-Remaster ← vercel-labs/agent-skills (MIT) |
| `frontend-design` | Visual direction and copy for new UI | DI-PDF-Remaster ← anthropics/skills (Apache-2.0) |
| `unslop` | Remove the "AI-generated" look from a screen | DI-PDF-Remaster ← heydamir/unslop (CC BY 4.0) |
| `web-design-guidelines` | Code-level UI / accessibility review | DI-PDF-Remaster ← vercel-labs/agent-skills (MIT) |
| `design-critique` | Structured feedback on a screen or mockup | DI-PDF-Remaster ← anthropics/knowledge-work-plugins (Apache-2.0) |
| `write-spec` | Feature spec / PRD from an idea | DI-PDF-Remaster |
| `humanizer-vi` | Make Vietnamese text read naturally | [longhang2004/vietnamese-humanizer](https://github.com/longhang2004/vietnamese-humanizer) @ 1e01e71 (MIT) |

Vendored skills keep their upstream text and LICENSE; repo-specific guidance is in a "Notiq notes" section at the
end, or in the adaptation section near the top of `react-best-practices` and `composition-patterns`.

Not copied from DI-PDF-Remaster, because they describe that project only: `nestjs-backend`, `pdf-viewer`,
`ui-ux-design` and `product-review` (built on the `@vulh/dsys` design system), and `no-inline-definitions`
(enforced by an ESLint rule this repo doesn't have).
