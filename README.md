<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
    <img src="docs/banner-light.svg" alt="semantic-release-notes: your commits say patch. Does your code agree?" width="100%">
  </picture>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-2b50d8?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/dependencies-0-218a56?style=flat-square" alt="No dependencies">
  <img src="https://img.shields.io/badge/node-20%2B-2b50d8?style=flat-square" alt="Node 20 or newer">
</p>

<p align="center"><a href="README.zh-CN.md">简体中文</a> · <a href="#use-it">Use it</a> · <a href="#how-well-does-it-work">How well does it work?</a> · <a href="#limits">Limits</a></p>

"fix: rounding", says the commit. It also added a required argument. `semantic-release-notes` writes your release notes, and compares the code with what the commits claim.

<p align="center"><img src="docs/demo.svg" alt="The commits say patch, but the code says major: total now needs 2 arguments and old is gone"></p>

## Use it

Needs Node 20 or newer, and a version tag to compare with.

```sh
npx github:mturacode/semantic-release-notes              # the notes, and the version they call for
npx github:mturacode/semantic-release-notes check        # only the verdict
npx github:mturacode/semantic-release-notes changelog    # put them into CHANGELOG.md
```

In CI, `check` ends with 1 when the commits hide a breaking change:

```yaml
- uses: actions/checkout@v4
  with: { fetch-depth: 0 }
- run: npx github:mturacode/semantic-release-notes check
```

What breaks people comes first in the notes, whether a commit admitted it or not. It never tags, pushes or publishes.

## What it compares

| | |
|---|---|
| JavaScript, TypeScript | what `package.json` lets others import, followed through `export ... from` and from `dist` back to `src` |
| Python | functions and classes of public modules |
| Go | exported functions, methods and types |
| All | names that are gone, and new required arguments |
| Packages | entries, commands, flags, a higher Node or Python version, peer dependencies |

Code that nobody outside can reach may change freely.

## How well does it work?

I ran it on the last releases of 15 known libraries, 187 in all, among them express, axios, zustand, requests, click and cobra.

| Released as | Releases | It called breaking |
|---|---|---|
| patch | 101 | 0 |
| minor | 71 | 3 |
| major | 15 | 11 |

The first run had false alarms, for example when requests moved its code into `src/`. Those are fixed, so expect a little worse on projects it has not seen. The majors it missed changed behaviour, not names.

## Limits

- It reads code as text, without a compiler. It does not see changed types, or changed behaviour under the same name.
- Commits in the `feat:` and `fix:` style give the best notes. Others land under "Other changes".
- Below version 1.0, a breaking change raises the middle number.

As a plugin, so you can ask "is this really a patch?":

```sh
# Claude Code, typed as messages
/plugin marketplace add mturacode/semantic-release-notes
/plugin install semantic-release-notes@semantic-release-notes

# Codex
codex plugin marketplace add mturacode/semantic-release-notes
codex plugin add semantic-release-notes@semantic-release-notes
```

MIT
