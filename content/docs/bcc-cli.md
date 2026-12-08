---
title: BCC CLI
description: An interactive Node.js command line tool that scaffolds new RedM Lua resources and adds or removes common third-party resources in a server's resources folder.
version: 1.1.1
repo: https://github.com/BryceCanyonCounty/bcc-cli
---

BCC CLI is a small interactive command line tool for RedM script developers. Running `bcc` opens a menu with two programs:

- **Script Template**: creates a new resource folder with an `fxmanifest.lua`, starter client, server and config files, an optional locale system and an optional simple NUI.
- **Resource Manager**: downloads or removes a few commonly used resources (oxmysql, weathersync, interiors) inside your server's `resources` folder.

It is not a RedM resource; it runs on your development machine.

## Installation

Requires [Node.js](https://nodejs.org/) 16.7 or newer. The tool is not published to npm, so install it from the repository:

```bash
git clone https://github.com/BryceCanyonCounty/bcc-cli.git
cd bcc-cli
npm install -g
```

This installs the `bcc` command globally. To run it without a global install, use `npm install` followed by `npm run dev` (or `node index.js`) inside the `bcc-cli` folder.

## Commands

### bcc

Starts the CLI and asks which program to run: `Script Template` or `Resource Manager`.

Side: developer machine (Node.js)

```bash
cd path/to/where/the/resource/should/go
bcc
```

Use the arrow keys to choose a program and press Enter. Checkbox prompts use Space to select and Enter to confirm.

## Script Template

### Script Template

Creates a new resource in a subfolder of the current working directory.

Side: developer machine (Node.js)

```bash
cd my-server/resources/[dev]
bcc
# ? What program would you like to run? Script Template
# ? Enter a project name: My Cool Script
# ? Created By: YourName
# ? Enter a Project Version: 0.0.1
# ? Select what components you would like to use: server, client, language
# ? Select what plugins you would like to use: oxmysql
```

The CLI asks the following questions:

| Parameter | Type | Description |
| --- | --- | --- |
| Project Name | text | Display name. The folder name is the name in lowercase with spaces replaced by `-` (for example `my-cool-script`). Required |
| Created By | text | Written to `author` in the fxmanifest. Required |
| Project Version | text | Written to `version` in the fxmanifest. Default `0.0.1` |
| Project Components | checkbox | Any of `server`, `client`, `shared`, `language`, `nui (simple)`. Default `client`. At least one is required |
| Project Plugins | checkbox | Any of `oxmysql`, `dataview`. Optional |

What each choice generates:

| Choice | Files | fxmanifest entry |
| --- | --- | --- |
| `client` | `client/main.lua` with commented NUI, server event and VORP notification examples | `client_scripts` |
| `server` | `server/main.lua` with commented VORP core, inventory and database examples | `server_scripts` |
| `shared` | `shared/config.lua` | `shared_scripts` |
| `language` | `shared/config.lua` (with `Config.defaultLang = "en_lang"`), `shared/locale.lua`, `languages/en_lang.lua` | `shared_scripts` |
| `nui (simple)` | `ui/` with `index.html`, `app.js`, `style.css`, a bundled Vue build and RDR fonts | none, see below |
| `oxmysql` plugin | none | `'@oxmysql/lib/MySQL.lua'` added first in `server_scripts` |
| `dataview` plugin | `client/plugins/dataview.lua` (DataView helper for native memory buffers) | `client_scripts` |

Every project also gets a `README.md` and a `LICENSE`. The generated `fxmanifest.lua` looks like this (for `client`, `server`, `language` and the `oxmysql` plugin, with the template's comment lines trimmed):

```lua
fx_version 'adamant'
rdr3_warning 'I acknowledge that this is a prerelease build of RedM, and I am aware my resources *will* become incompatible once RedM ships.'

game 'rdr3'
lua54 'yes'
version '0.0.1'
author 'YourName'

client_scripts {
   'client/main.lua',
}

server_scripts {
   '@oxmysql/lib/MySQL.lua',
   'server/main.lua',
}

shared_scripts {
   'shared/locale.lua',
   'languages/en_lang.lua',
   'shared/config.lua',
}

dependencies {
    'vorp_core'
}

exports {}
```

The `language` component adds two translation helpers, used with keys from `languages/en_lang.lua`:

```lua
print(_('HelloWorld'))   -- "Hello World"
print(_U('HelloWorld'))  -- same text with the first letter in upper case
```

Notes on the generated files:

- The `dependencies` block always lists `vorp_core`, and an empty `exports {}` block is always added. Remove or edit them if your script does not need them.
- `nui (simple)` only copies the `ui/` folder. Add `ui_page 'ui/index.html'` and a `files` entry for the UI files to the fxmanifest yourself.
- If the target folder already exists, files with the same names are overwritten.

## Resource Manager

### Resource Manager

Adds or removes common third-party resources in `resources/[essentials]/`.

Side: developer machine (Node.js)

```bash
cd my-server/resources
bcc
# ? What program would you like to run? Resource Manager
# ? What would you like to do add
# ? Select which resource(s) oxmysql, weathersync
```

The command must be run from a folder named exactly `resources`; otherwise it stops with an error.

| Parameter | Type | Description |
| --- | --- | --- |
| Resource Action | list | `add` downloads and extracts the resource; `remove` deletes its folder |
| Resource Choice | checkbox | One or more of `oxmysql`, `weathersync`, `interiors` |

Available resources:

| Name | Source | Installed to |
| --- | --- | --- |
| `oxmysql` | `overextended/oxmysql`, branch `main` | `resources/[essentials]/oxmysql` |
| `weathersync` | `kibook/weathersync`, branch `master` | `resources/[essentials]/weathersync` |
| `interiors` | `MissBehavin/interiors`, branch `master` | `resources/[essentials]/interiors` |

`add` skips a resource whose folder already exists. Downloads are the branch source archives from GitHub, not release builds. oxmysql in particular must be built before use, so for that resource download a release from its GitHub releases page instead.
