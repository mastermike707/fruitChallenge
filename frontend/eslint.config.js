//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  ...tanstackConfig,
  {
    // Disable import sorting rules, which are often used to enforce alphabetical order
    rules: {
      'sort-imports': 'off', // ESLint built-in rule
      'import/order': 'off', // Common rule from eslint-plugin-import
    },
  },
]
