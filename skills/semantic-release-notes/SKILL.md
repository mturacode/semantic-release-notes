---
name: semantic-release-notes
description: Writes release notes and a version number from git history, and finds breaking changes that the commits do not mention. Use before a release, for a changelog, or when the user asks whether something is really a patch.
---

Run `node "<this skill's folder>/../../bin/semantic-release-notes.js"` in the project.

1. `check --json`. `silent: true` means the code breaks something the commits do not admit. Say that first.
2. Look at each entry of `breaks` in the code before you repeat it. `sure: false` means "worth a look".
3. Without a command it prints the notes. Improve the wording for users, but keep every line under "Before you upgrade", and add how to move over.
4. `changelog` writes CHANGELOG.md. Show the change.

Never tag, push or publish unless the user asks for it.
