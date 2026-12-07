# Miss Otukpo — Working Instructions

The source of truth is `README.md` and the `docs/` contract (`00-overview.md` through `10-roadmap.md`). Read the relevant documents before implementing anything.

- Follow the phase order and current status in `docs/10-roadmap.md`.
- Follow the import/layer rules in `docs/03-folder-structure.md`, the coding standards in `docs/09-coding-standards.md`, and the business rules in `docs/06-business-rules.md`.
- Do not invent routes, screens, or rules that are not in `docs/05-pages-and-user-flows.md` or the other contract docs.
- Update `README.md` and the affected docs whenever behavior or status changes.
- Current status: Phases 1–5 implemented and verified; Phase 6 (demo role switch, fake votes, failure injection, final polish) is in progress.
- Demo logins: `admin@example.com` / `Demo1234!`, `contestant@example.com` / `Demo1234!`. Demo controls are at the bottom-left.
- Verification before closing a phase:

```sh
npm run typecheck
npm run test:run
npm run lint
```
