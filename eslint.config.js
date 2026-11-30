// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      'dist/*',
      '.expo/*',
      // TODO(Task 0): Expo starter template code, replaced by src/shared and src/features.
      // Remove these three entries when the folders are deleted.
      'src/components/**',
      'src/constants/**',
      'src/hooks/**',
    ],
  },
  {
    // Rule 2 (docs/engineering-rules.md): feature boundaries.
    // - Shared code never imports from a feature.
    // - A feature never imports another feature's internal files; only its index.
    // `import/no-restricted-paths` is provided by the plugin that eslint-config-expo registers.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/shared',
              from: './src/features',
              message: 'Shared code must not import from a feature (docs/engineering-rules.md, Boundaries).',
            },
            // Add one zone per feature once it exists, for example:
            // {
            //   target: './src/features/home',
            //   from: './src/features',
            //   except: ['./home', './<other-feature>/index.ts'],
            // },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*', '@/features/*/**'],
              message:
                'Import another feature through its index only: "@/features/<name>". Inside a feature, use relative paths.',
            },
          ],
        },
      ],
    },
  },
  {
    // Rule 3 (docs/engineering-rules.md): no raw hex colors outside the token file.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/shared/theme/tokens.ts', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/#[0-9A-Fa-f]{3,8}\\b/]',
          message: 'No raw hex colors. Use a token from src/shared/theme/tokens.ts.',
        },
        {
          selector: 'TemplateElement[value.raw=/#[0-9A-Fa-f]{3,8}\\b/]',
          message: 'No raw hex colors. Use a token from src/shared/theme/tokens.ts.',
        },
      ],
    },
  },
]);
