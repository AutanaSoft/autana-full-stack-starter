export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['api', 'web', 'app', 'ui', 'schemas', 'repo', 'deps']],
    'scope-empty': [2, 'never'],
  },
}
