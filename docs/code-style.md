# Code Style & Conventions

This document defines the coding standards enforced in this project.

## Tooling

| Tool         | Config File         | Purpose                    |
| ------------ | ------------------- | -------------------------- |
| ESLint       | `eslint.config.mjs` | Code quality & conventions |
| Prettier     | `.prettierrc.json`  | Code formatting            |
| Stylelint    | `.stylelintrc.json` | CSS linting                |
| TypeScript   | `tsconfig.json`     | Type checking              |
| EditorConfig | `.editorconfig`     | Editor settings            |
| Husky        | `.husky/pre-commit` | Git hooks                  |
| lint-staged  | `package.json`      | Staged file linting        |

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

## Commit Guidelines

- Pre-commit hooks run automatically via Husky
- All staged `.ts`/`.tsx` files are linted and formatted
- All staged `.css` files are stylelinted and formatted
- Commits will fail if lint errors are found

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
