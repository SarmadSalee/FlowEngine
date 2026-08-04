name: Pull Request Template
description: Standard PR description for flowengine AI
title: ''
labels: []
assignees: []
body:
  - type: markdown
    attributes:
      value: |
        Thanks for contributing to flowengine AI! Please keep PRs focused and run `pnpm typecheck` and `pnpm test` before submitting.
  - type: textarea
    id: summary
    attributes:
      label: What does this PR do?
    validations:
      required: true
  - type: dropdown
    id: type
    attributes:
      label: Type of change
      options:
        - 🐛 Bug fix
        - ✨ New feature
        - 📦 New template
        - 📝 Documentation
        - ♻️ Refactor
        - 🧪 Tests
    validations:
      required: true
  - type: input
    id: issue
    attributes:
      label: Related issue
      description: e.g. Closes #123
  - type: checkboxes
    id: checks
    attributes:
      label: Checklist
      options:
        - label: Code follows the existing conventions
          required: true
        - label: Added/updated tests where appropriate
        - label: Ran `pnpm typecheck` successfully
        - label: Ran `pnpm test` successfully
