---
name: vercel-composition-patterns
description:
  React composition patterns that scale. Use when refactoring notiq-viewer
  components with boolean prop proliferation, building flexible UI, or designing
  reusable APIs. Triggers on compound components, render props, context
  providers, or component architecture. This app is React 19, so the React 19 rules apply.
license: MIT
metadata:
  author: vercel
  version: '1.0.0'
---

# React Composition Patterns

This app is on **React 19**, so `rules/react19-no-forwardref.md` applies: no `forwardRef` (pass `ref` as a prop), `use()` over `useContext()`. Existing patterns: view + colocated hook (`views/SignIn/SignIn.tsx` + `views/SignIn/hooks/useSignIn.ts`), and shared frames composed from dsys parts (`components/AuthCard` takes the form as `children`). UI primitives come from `@vulh/dsys`; compose them rather than re-implementing, and propose a new dsys variant instead of repeating the same `className` override.

Composition patterns for building flexible, maintainable React components. Avoid
boolean prop proliferation by using compound components, lifting state, and
composing internals. These patterns make codebases easier for both humans and AI
agents to work with as they scale.

## When to Apply

Reference these guidelines when:

- Refactoring components with many boolean props
- Building reusable component libraries
- Designing flexible component APIs
- Reviewing component architecture
- Working with compound components or context providers

## Rule Categories by Priority

| Priority | Category                | Impact | Prefix          |
| -------- | ----------------------- | ------ | --------------- |
| 1        | Component Architecture  | HIGH   | `architecture-` |
| 2        | State Management        | MEDIUM | `state-`        |
| 3        | Implementation Patterns | MEDIUM | `patterns-`     |
| 4        | React 19 APIs           | MEDIUM | `react19-`      |

## Quick Reference

### 1. Component Architecture (HIGH)

- `architecture-avoid-boolean-props` - Don't add boolean props to customize
  behavior; use composition
- `architecture-compound-components` - Structure complex components with shared
  context

### 2. State Management (MEDIUM)

- `state-decouple-implementation` - Provider is the only place that knows how
  state is managed
- `state-context-interface` - Define generic interface with state, actions, meta
  for dependency injection
- `state-lift-state` - Move state into provider components for sibling access

### 3. Implementation Patterns (MEDIUM)

- `patterns-explicit-variants` - Create explicit variant components instead of
  boolean modes
- `patterns-children-over-render-props` - Use children for composition instead
  of renderX props

### 4. React 19 APIs (MEDIUM)

> **React 19+ only.** notiq-viewer is on React 19, so this applies.

- `react19-no-forwardref` - Don't use `forwardRef`; use `use()` instead of `useContext()`

## How to Use

Read individual rule files for detailed explanations and code examples:

```
rules/architecture-avoid-boolean-props.md
rules/state-context-interface.md
```

Each rule file contains:

- Brief explanation of why it matters
- Incorrect code example with explanation
- Correct code example with explanation
- Additional context and references

## Full Compiled Document

For the complete guide with all rules expanded: `AGENTS.md`
