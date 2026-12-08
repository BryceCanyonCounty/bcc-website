---
title: BCC Versioner
description: A standalone server-side API that checks a resource's fxmanifest version against its GitHub release tag or a version file and prints the result to the server console.
version: "1.0"
repo: https://github.com/BryceCanyonCounty/bcc-versioner
---

BCC Versioner is a standalone RedM resource that lets your own scripts check whether they are up to date. It reads the `version` field from your resource's `fxmanifest.lua`, compares it with the latest version published on GitHub, and prints an up to date, outdated or unsupported message (with a link and changelog) to the server console. It has no dependencies.

Two kinds of checks are available:

- **Release check**: compares against the tag of the latest GitHub release.
- **Version file check**: compares against a `version` file in the root of the repository.

## Installation

1. Download the [repository](https://github.com/BryceCanyonCounty/bcc-versioner).
2. Place it in your resources as `resources/bcc-versioner`. The folder must be named `bcc-versioner`, because other resources call `exports['bcc-versioner']`.
3. Add `ensure bcc-versioner` to your `server.cfg`, above every resource that uses it.
4. Restart your server.

In a resource that uses it, you can declare the dependency so it always starts first:

```lua
-- fxmanifest.lua of your resource
version '1.2.0'

dependency 'bcc-versioner'
```

## Getting the API

### initiate

Returns the versioner table with the functions `checkRelease` and `checkFile`.

Side: server

```lua
local versioner = exports['bcc-versioner'].initiate()
```

Call the returned functions with a dot (`versioner.checkRelease(...)`), not a colon.

## Version Checks

Both checks run asynchronously, return nothing and only print to the server console:

| Outcome | Condition | Console output |
| --- | --- | --- |
| Up to Date | Local version equals the latest version | Resource name and current version |
| Outdated | Local version is lower than the latest version | Current and new version, a link, and the changelog |
| Unsupported | Local version is higher than the latest version | Current version and the latest published version with a link |

### checkRelease

Compares the resource's fxmanifest version with the tag of the repository's latest GitHub release.

Side: server

```lua
local versioner = exports['bcc-versioner'].initiate()

versioner.checkRelease(GetCurrentResourceName(), 'https://github.com/YourName/your-resource')
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource whose fxmanifest `version` is checked, usually `GetCurrentResourceName()` |
| repo | string | GitHub repository as `https://github.com/owner/repo` or `owner/repo`, without a trailing slash or `.git` |

The latest release is read from `https://api.github.com/repos/<owner>/<repo>/releases/latest`. The release tag must be written exactly like the fxmanifest version: tag `1.2.0`, not `v1.2.0`. When the resource is outdated, the release notes are printed as the changelog.

The repository must be public and must have at least one published release. Requests are unauthenticated, so they count toward GitHub's anonymous rate limit for the server's IP address.

### checkFile

Compares the resource's fxmanifest version with the newest entry in a `version` file on the repository's `main` branch.

Side: server

```lua
local versioner = exports['bcc-versioner'].initiate()

versioner.checkFile(GetCurrentResourceName(), 'https://github.com/YourName/your-resource')
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource whose fxmanifest `version` is checked, usually `GetCurrentResourceName()` |
| repo | string | GitHub repository as `https://github.com/owner/repo` or `owner/repo`, without a trailing slash or `.git`. Also printed as the update link |

Create a file named `version` (no extension) in the root of the repository's `main` branch. Write each release as a `<version>` line followed by its notes, newest first:

```bash
<1.3>
- More awesome updates
<1.1>
- Some awesome updates
<1.0>
- My first update
```

The file is read from `https://raw.githubusercontent.com/<owner>/<repo>/main/version`. The first `<...>` entry in the file is taken as the latest version; each part of the version may have one or two digits, with two or three parts (`1.3`, `1.10.2`). When the resource is outdated, everything above the entry that matches the local version is printed as the changelog.

## Notes

- Versions are compared as plain strings, not numerically. Keep the same format and number of digits in the fxmanifest and on GitHub; for example `1.10` is treated as lower than `1.9`.
- The checks do not handle errors. A missing `version` in the fxmanifest, a repository without releases, a missing or malformed `version` file, or a failed HTTP request raises a Lua error in the console instead of a version message.
- `checkFile` only reads the `main` branch.
