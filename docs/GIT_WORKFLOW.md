# Git Workflow

Pocket Passport follows a feature-branch and Pull Request workflow to maintain clean, incremental Git history—as required by the IN3210 assignment rubric (single bulk commits will lose marks).

---

## 1. Branch Naming Conventions

Always branch off an up-to-date `main` branch. Never commit or push directly to `main`.

| Prefix | Usage | Example |
|---|---|---|
| `docs/` | Documentation and planning updates | `docs/issue-1-project-guidance` |
| `chore/` | Project setup, tooling, dependencies | `chore/issue-2-expo-setup` |
| `feat/` | New application features | `feat/issue-6-secure-token-storage` |
| `fix/` | Bug fixes | `fix/country-missing-capital` |
| `test/` | Additional automated tests | `test/issue-15-core-flows` |

---

## 2. Commit Conventions

Use **Conventional Commits** with concise, descriptive messages focused on a single task or feature:

- `docs: add Pocket Passport project guidance`
- `chore: initialize Expo TypeScript project`
- `feat: configure Redux Toolkit store and RTK Query base API`
- `feat: implement DummyJSON auth with SecureStore`
- `feat: add debounced Smart Search and region chips`
- `test: add Jest tests for validation, search, and favourites`

---

## 3. Pull Request & Main Branch Protection Expectations

1. **One Issue per Branch/PR:** Implement one GitHub issue independently per branch and link the issue in the PR description.
2. **Pre-PR Verification:** Before pushing or opening a PR:
   - Inspect `git status` and `git diff`.
   - Confirm no secrets, `.env` files, keystores, or build artefacts are staged.
   - Run applicable lint, typecheck, and automated test commands.
   - Update [../TASKS.md](../TASKS.md), [PROGRESS.md](PROGRESS.md), and [DECISIONS.md](DECISIONS.md) where relevant.
3. **`main` Branch Protection Expectations:**
   - Require Pull Requests before merging into `main`.
   - Require passing CI status checks (`CI Pipeline` and `Security & Secret Scanning`) before merging.
   - Restrict direct pushes and force pushes to `main`.
   - Review changes thoroughly before merging; never merge failing PRs.
