export default {
  '*.{ts,tsx,js,mjs,astro}': ['oxlint --type-aware --fix', 'prettier --write'],
  '!(*.{ts,tsx,js,mjs,astro})': 'prettier --ignore-unknown --write',
}
