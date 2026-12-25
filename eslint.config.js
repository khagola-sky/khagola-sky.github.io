import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules/', 'dist/', 'coverage/', 'public/'] },
  ...tseslint.configs.strict,
  {
    files: ['src/engine/**/*.ts'],
    rules: {
      // The engine is pure: it may import only its own files.
      'no-restricted-imports': ['error', { patterns: [{ regex: '^(?!\\./)', message: 'src/engine may import only its own files.' }] }],
    },
  },
);
