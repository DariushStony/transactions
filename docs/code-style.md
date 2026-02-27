# Code Style & Conventions

This document defines the coding standards enforced in this project.

## Tooling

| Tool         | Config File          | Purpose                            |
| ------------ | -------------------- | ---------------------------------- |
| ESLint       | `eslint.config.mjs`  | Code quality & conventions         |
| Prettier     | `.prettierrc.json`   | Code formatting                    |
| Stylelint    | `.stylelintrc.json`  | CSS linting                        |
| TypeScript   | `tsconfig.json`      | Type checking                      |
| EditorConfig | `.editorconfig`      | Editor settings                    |
| commitlint   | `.commitlintrc.json` | Commit message linting             |
| Husky        | `.husky/`            | Git hooks (pre-commit, commit-msg) |
| lint-staged  | `package.json`       | Staged file linting                |

## Formatting Rules

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "endOfLine": "lf"
}
```

## Naming Conventions

### Files & Folders

- **All files and folders**: `kebab-case`
- **Interface files**: `i-<name>.ts` (e.g., `i-person-repository.ts`)
- **Use case files**: `<verb>-<entity>-use-case.ts` (e.g., `create-person-use-case.ts`)
- **Action files**: `<entity>-actions.ts` (e.g., `person-actions.ts`)

### Code

| Element          | Convention   | Example              |
| ---------------- | ------------ | -------------------- |
| Variables        | `camelCase`  | `accountBalance`     |
| Constants        | `UPPER_CASE` | `MAX_RETRY_COUNT`    |
| Functions        | `camelCase`  | `calculateBalance()` |
| React Components | `PascalCase` | `TransactionList`    |
| Classes          | `PascalCase` | `SettlementEngine`   |
| Interfaces       | `PascalCase` | `IPersonRepository`  |
| Type Aliases     | `PascalCase` | `AccountBalance`     |
| Enums            | `PascalCase` | `TransactionType`    |
| Parameters       | `camelCase`  | `fromAccountId`      |

### Import Conventions

- Use `import type { X }` for type-only imports
- Prefer barrel exports (`index.ts`) for module boundaries
- Use `@/` path alias for absolute imports from `src/`

## ESLint Rules (Key)

- `no-unused-imports`: Error — remove unused imports
- `no-console`: Warning — use sparingly, refactor to proper logging
- `eqeqeq`: Always use `===` and `!==`
- `curly`: Always use braces for control structures
- `consistent-type-imports`: Enforce `import type` for type-only imports
- `self-closing-comp`: React components with no children must self-close

## Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/), enforced by **commitlint** via a Husky `commit-msg` hook.

### Format

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

### Allowed Types

| Type       | Description                                             |
| ---------- | ------------------------------------------------------- |
| `feat`     | A new feature                                           |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only changes                              |
| `style`    | Formatting, missing semicolons, etc. (no code change)   |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf`     | Performance improvement                                 |
| `test`     | Adding or correcting tests                              |
| `build`    | Changes to build system or dependencies                 |
| `ci`       | CI/CD configuration changes                             |
| `chore`    | Other changes that don't modify src or test files       |
| `revert`   | Reverts a previous commit                               |

### Examples

```bash
git commit -m "feat(accounts): add multi-currency support"
git commit -m "fix: resolve settlement calculation rounding"
git commit -m "docs: update onboarding guide"
git commit -m "refactor(domain): extract money arithmetic to value object"
```

### Rules

- Subject must not be in start-case, pascal-case, or upper-case
- Subject max length: 100 characters
- Body line max length: 200 characters (warning)

## Git Hooks

- **`pre-commit`**: lint-staged runs ESLint + Prettier on staged files
- **`commit-msg`**: commitlint validates the commit message format
- Commits will be rejected if lint errors are found or commit message is invalid

## Editor Setup

**Recommended VS Code Extensions:**

- ESLint (`dbaeumer.vscode-eslint`)
- Prettier (`esbenp.prettier-vscode`)
- Stylelint (`stylelint.vscode-stylelint`)
- EditorConfig (`editorconfig.editorconfig`)
- Tailwind CSS IntelliSense (`bradlc.vscode-tailwindcss`)
- Prisma (`prisma.prisma`)

**Recommended VS Code Settings:**

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```
