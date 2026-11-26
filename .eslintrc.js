process.env.NODE_ENV = 'production';

module.exports = {
  parser: '@babel/eslint-parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  extends: ['prettier', 'plugin:storybook/recommended', 'plugin:react/recommended'],
  plugins: ['react', 'react-hooks', 'import'],
  settings: {
    react: {
      version: 'detect',
    },
  },
  env: {
    node: true,
    browser: true,
    es6: true,
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      // The lint script uses TypeScript to check unused types and values.
      rules: { 'no-unused-vars': 'off' },
    },
    {
      // or whatever matches stories specified in .storybook/main.js
      files: ['*.stories.@(js|jsx|mjs|cjs)'],
      rules: {
        // example of overriding a rule
        //'storybook/hierarchy-separator': 'error',
        // example of disabling a rule
        'storybook/default-exports': 'off',
      },
    },
  ],
  rules: {
    'global-require': 'off',
    'react/prop-types': 'off', // Disabling for now to avoid many new errors
    'no-console': [
      'error',
      {
        allow: ['warn', 'error', 'info'],
      },
    ],
    'no-unused-vars': [
      'error',
      {
        vars: 'all',
        args: 'after-used',
        varsIgnorePattern: '^_',
        argsIgnorePattern: '^_',
      },
    ],
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
  },
}
