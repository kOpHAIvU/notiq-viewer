// ESLint 9 flat config, same base as DI-PDF-Remaster's viewer: typescript-eslint (type-checked), React, hooks, a11y,
// import order, SonarJS, Next.js rules, and Prettier as a rule so editor formatting and lint never disagree.
import eslint from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'node_modules/**',
      'dsys/**',
      'public/**',
      'coverage/**',
      '.claude/**',
      'next-env.d.ts',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  jsxA11y.flatConfigs.recommended,
  importPlugin.flatConfigs.recommended,
  importPlugin.flatConfigs.typescript,
  sonarjs.configs.recommended,
  reactHooks.configs.flat.recommended,
  eslintPluginPrettierRecommended,
  {
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.vitest,
      },
    },
    plugins: {
      'unused-imports': unusedImports,
    },
    settings: {
      react: { version: 'detect' },
      'import/ignore': ['node_modules'],
      'import/external-module-folders': ['node_modules'],
      // @vulh/dsys is the ./dsys git submodule, aliased (tsconfig paths + next.config.ts), not an npm dependency.
      'import/core-modules': ['@vulh/dsys'],
      'import/resolver': {
        typescript: { project: './tsconfig.json', alwaysTryTypes: true },
        node: true,
      },
    },
    rules: {
      // --- General ---
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
      'array-callback-return': 'error',
      'consistent-return': 'error',
      'no-return-assign': 'error',
      'no-void': ['error', { allowAsStatement: true }],
      camelcase: ['error', { properties: 'never', ignoreDestructuring: true }],
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],

      // --- React ---
      'react/prop-types': 'off',
      'react/require-default-props': 'off',
      'react/no-unescaped-entities': 'off',
      'react/no-unknown-property': 'error',

      // --- Accessibility ---
      'jsx-a11y/label-has-associated-control': 'off',

      // --- SonarJS ---
      'sonarjs/todo-tag': 'off',
      'sonarjs/function-return-type': 'off',
      'sonarjs/prefer-read-only-props': 'off',
      'sonarjs/unused-import': 'off', // covered by unused-imports/no-unused-imports
      'sonarjs/no-unused-vars': 'off', // covered by unused-imports/no-unused-vars
      'sonarjs/void-use': 'off', // `void promise` marks intentionally un-awaited calls

      // --- Unused imports / vars ---
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_' },
      ],

      // --- Imports ---
      'import/no-unresolved': 'error',
      'import/no-self-import': 'error',
      'import/no-cycle': ['error', { maxDepth: 10, ignoreExternal: true }],
      'import/namespace': 'off',
      'import/no-extraneous-dependencies': ['error', { devDependencies: true }],
      'import/order': [
        'error',
        {
          groups: [['external', 'builtin'], 'internal', ['parent', 'sibling'], 'index'],
          // External packages → `~/…` app aliases → relative imports, alphabetized, blank line between groups.
          pathGroups: [{ pattern: '~/**', group: 'internal' }],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: ['**/*.{js,cjs,mjs}'],
    ...tseslint.configs.disableTypeChecked,
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    // Tests mock modules and poke at internals; the type-aware "unsafe" rules only add noise there.
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      '@typescript-eslint/unbound-method': 'off',
      'sonarjs/no-hardcoded-passwords': 'off',
    },
  },
);
