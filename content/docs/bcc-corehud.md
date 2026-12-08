---
title: BCC CoreHUD
description: A RedM HUD and metabolism resource with exports and events for driving needs, balances, mailbox, bleed and consumable effects from other resources.
version: 1.9.3
repo: https://github.com/BryceCanyonCounty/bcc-corehud
---

BCC CoreHUD renders player, horse, voice, temperature, cleanliness, economy and bleed cores in a Vue 3 NUI, and handles hunger, thirst and stress (with optional auto-decay). Other resources can read and change needs on the server, push values straight into the HUD on the client, and trigger the built-in consume animation and core buffs.

All need values (`hunger`, `thirst`, `stress`) and cleanliness (`clean_stats`) are percentages from `0` to `100`.

## Installation

1. Download `bcc-corehud.zip` from the [latest release](https://github.com/BryceCanyonCounty/bcc-corehud/releases/latest), or clone the repository and build the UI yourself:

```bash
cd resources/[BCC]/bcc-corehud/ui
yarn install
yarn build
```

2. Install the dependencies. The resource calls these at load time, so they must start first:

| Dependency | Used for |
| --- | --- |
| [oxmysql](https://github.com/overextended/oxmysql) | Layout, palette, needs and snapshot persistence |
| [vorp_core](https://github.com/VORPCORE/vorp-core) | Character lookup and money/gold/XP/token sync |
| [vorp_inventory](https://github.com/VORPCORE/vorp_inventory) | Registering need items as usable items |
| [bcc-utils](https://github.com/BryceCanyonCounty/bcc-utils) | RPC layer and helpers |
| [feather-menu](https://github.com/feather-framework/feather-menu) | Palette editor and notifications |

Optional: [bcc-mailbox](https://github.com/BryceCanyonCounty/bcc-mailbox) feeds the mailbox core (it reads the `bcc_mailboxes` and `bcc_mailbox_messages` tables), and [bcc-medical](https://github.com/BryceCanyonCounty/bcc-medical) feeds the bleed core.

3. Add the resources to `server.cfg` in this order:

```bash
ensure oxmysql
ensure vorp_core
ensure vorp_inventory
ensure feather-menu
ensure bcc-utils
ensure bcc-corehud
```

4. Restart the server. The database table is created automatically on first start.

If you use `vorp_core`, set `HideUi`, `HideGold`, `HideMoney`, `HideLevel`, `HideID` and `HideTokens` to `true` in its config so its HUD does not overlap with this one.

## Server Exports: Needs

The server keeps a per-character needs cache. It is loaded from the database when a character is selected and updated from the HUD snapshots that clients send (at most once per `Config.SaveInterval`). Every needs export accepts a `target` that is either:

- a **number**: a player server id (the character currently in use is resolved through VORP), or
- a **string**: a character identifier (`charIdentifier`), which also works for offline characters.

Pass a character id as a string (`tostring(charId)`). A number is always treated as a player server id.

Only `hunger`, `thirst` and `stress` are valid stats on the server. `clean_stats` is not supported here.

### GetPlayerNeeds

Returns all three needs for a player or character. Stats with no stored value come back as `Config.InitialNeedValue` (default `100`).

Side: server

```lua
local needs = exports['bcc-corehud']:GetPlayerNeeds(source)
if needs then
    print(needs.hunger, needs.thirst, needs.stress)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| target | number or string | Player server id, or character identifier as a string |

Returns a table `{ hunger = number, thirst = number, stress = number }`, or `nil` if a player id has no user or active character.

### GetPlayerNeed

Returns a single need value.

Side: server

```lua
local thirst = exports['bcc-corehud']:GetPlayerNeed(source, 'thirst')
```

| Parameter | Type | Description |
| --- | --- | --- |
| target | number or string | Player server id, or character identifier as a string |
| stat | string | `hunger`, `thirst` or `stress` (case-insensitive) |

Returns a number. If nothing is stored for the character, or `stat` is not a known need, it returns `Config.InitialNeedValue`. Returns `nil` if a player id cannot be resolved.

### SetPlayerNeed

Sets a need to an absolute value. The value is rounded to a whole number and clamped to `0`-`100`. If the character is online, the new value is pushed to their HUD straight away.

Side: server

```lua
-- Set the player's hunger to 50%
exports['bcc-corehud']:SetPlayerNeed(source, 'hunger', 50)

-- Set an offline character's stress by character id
exports['bcc-corehud']:SetPlayerNeed(tostring(charIdentifier), 'stress', 0)

-- Clear the stored value (the HUD will hide or reset that need)
exports['bcc-corehud']:SetPlayerNeed(source, 'thirst', nil)
```

| Parameter | Type | Description |
| --- | --- | --- |
| target | number or string | Player server id, or character identifier as a string |
| stat | string | `hunger`, `thirst` or `stress` (case-insensitive) |
| value | number or nil | New value from `0` to `100`, or `nil` to clear it |

Returns the stored value, or `nil` if the stat is invalid, the value was cleared, or the player cannot be resolved.

For offline characters the value is only held in memory. It is applied when the character next logs in, and is lost if the resource restarts first.

### AddPlayerNeed

Adds a delta to a need. Use a negative delta to subtract. The base is the cached value, or `Config.InitialNeedValue` if none is stored. The result is rounded, clamped to `0`-`100` and pushed to the HUD.

Side: server

```lua
-- Feed the player 25%
exports['bcc-corehud']:AddPlayerNeed(source, 'hunger', 25)

-- Raise stress by 10%
exports['bcc-corehud']:AddPlayerNeed(source, 'stress', 10)

-- Remove 15% thirst
exports['bcc-corehud']:AddPlayerNeed(source, 'thirst', -15)
```

| Parameter | Type | Description |
| --- | --- | --- |
| target | number or string | Player server id, or character identifier as a string |
| stat | string | `hunger`, `thirst` or `stress` (case-insensitive) |
| delta | number | Amount to add (negative to subtract) |

Returns the new value, or `nil` if the stat is invalid or the player cannot be resolved.

## Server Exports: Mailbox

### RefreshMailboxCore

Recounts unread messages for a character and pushes the count to their mailbox core. It counts rows in `bcc_mailbox_messages` with `is_read = 0` that are addressed to the character's mailbox id, postal code or character id. Does nothing when `Config.EnableMailboxCore` is off or the character is offline.

Side: server

```lua
-- After delivering a letter to a character
exports['bcc-corehud']:RefreshMailboxCore(charIdentifier)
```

| Parameter | Type | Description |
| --- | --- | --- |
| characterId | number or string | Character identifier of the recipient |

Returns nothing.

The same refresh can be triggered from server code with `TriggerEvent('bcc-corehud:server:refreshMailbox', characterId)`. That event ignores calls from clients.

## Client Exports: Needs

These exports change the values the local HUD shows. Hunger, thirst and stress are clamped to `0`-`100`. The server cache only picks them up with the client's next snapshot save. To change needs authoritatively, use the server exports.

### SetNeeds

Sets several needs at once. Keys that are left out are not changed. Passing `nil` clears all three.

Side: client

```lua
exports['bcc-corehud']:SetNeeds({ hunger = 75, thirst = 60, stress = 20 })

-- Clear all needs
exports['bcc-corehud']:SetNeeds(nil)
```

| Parameter | Type | Description |
| --- | --- | --- |
| payload | table or nil | Any of `hunger`, `thirst`, `stress` (numbers `0`-`100`), or `nil` to clear all |

### SetNeed

Sets one need to an absolute value.

Side: client

```lua
exports['bcc-corehud']:SetNeed('thirst', 40)
```

| Parameter | Type | Description |
| --- | --- | --- |
| stat | string | `hunger`, `thirst` or `stress` (case-insensitive). Other values are ignored |
| value | number or nil | New value from `0` to `100`, or `nil` to clear it |

To set cleanliness, use `SetCleanStats`.

### AddNeed

Adds a delta to a need or to cleanliness.

Side: client

```lua
exports['bcc-corehud']:AddNeed('hunger', 20)
exports['bcc-corehud']:AddNeed('stress', -10)
exports['bcc-corehud']:AddNeed('clean_stats', -5)
```

| Parameter | Type | Description |
| --- | --- | --- |
| stat | string | `hunger`, `thirst`, `stress` or `clean_stats` (case-insensitive) |
| delta | number | Amount to add (negative to subtract) |

If you add a positive amount to `hunger` when it is already at `100`, the value stays the same, the "overfed" state turns on and the player is notified. `clean_stats` needs `Config.EnableCleanStatsCore`. It is clamped to `0`-`100`, and the cleanliness penalties and fly effects are applied straight away.

### SetCleanStats

Sets the cleanliness percentage. Fly effects are updated to match.

Side: client

```lua
exports['bcc-corehud']:SetCleanStats(80)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Cleanliness from `0` to `100`, or `nil` to hide the core |

Ignored (and the core cleared) when `Config.EnableCleanStatsCore` is `false`.

## Client Exports: Cores and Display

### SetMailboxCount

Sets the unread count on the mailbox core.

Side: client

```lua
exports['bcc-corehud']:SetMailboxCount(3)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Unread count (rounded). `0`, a negative number or `nil` hides the badge |

Ignored when `Config.EnableMailboxCore` is `false`.

### SetMoney

Sets the money value shown. VORP state bag changes normally keep this in sync automatically.

Side: client

```lua
exports['bcc-corehud']:SetMoney(125.50)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Amount to display, or `nil` to clear |

Requires `Config.EnableMoneyCore`.

### SetGold

Sets the gold value shown.

Side: client

```lua
exports['bcc-corehud']:SetGold(4)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Amount to display, or `nil` to clear |

Requires `Config.EnableGoldCore`.

### SetExp

Sets the experience value shown. The level shown on the core is worked out from this value.

Side: client

```lua
exports['bcc-corehud']:SetExp(2350)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Total XP, or `nil` to clear |

Requires `Config.EnableExpCore`.

### SetTokens

Sets the token (VORP `rol`) value shown.

Side: client

```lua
exports['bcc-corehud']:SetTokens(10)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number or nil | Amount to display, or `nil` to clear |

Requires `Config.EnableTokensCore`.

### SetLogo

Changes the image in the logo slot.

Side: client

```lua
exports['bcc-corehud']:SetLogo('https://example.com/my-server-logo.png')
```

| Parameter | Type | Description |
| --- | --- | --- |
| path | string or nil | Image path or URL that the NUI can load. `nil` or an empty string reverts to `Config.LogoImage` |

Requires `Config.EnableLogoCore`.

### SetBleedStage

Sets the bleed core state. When the stage changes to `1`, the player is notified.

Side: client

```lua
exports['bcc-corehud']:SetBleedStage(1) -- bleeding
exports['bcc-corehud']:SetBleedStage(2) -- bandaged
exports['bcc-corehud']:SetBleedStage(0) -- healthy
```

| Parameter | Type | Description |
| --- | --- | --- |
| stage | number or nil | `0` healthy, `1` bleeding, `2` bandaged. Rounded and clamped to `0`-`2` |

Requires `Config.EnableBleedCore = true`. When `Config.BleedCore.UseBccMedical` is `true`, the HUD keeps polling bcc-medical and will overwrite values you set. Set it to `false` when another medical script drives the core. In that mode, `nil` is treated as `0`.

### ToggleUI

Toggles HUD visibility, the same as the `/togglehud` command. The HUD only shows once a character is selected and no menu is hiding it.

Side: client

```lua
exports['bcc-corehud']:ToggleUI()
```

This export takes no arguments. Each call flips the current state.

## Client Exports: Consumables

### PlayConsumeAnimation

Plays the built-in eat or drink animation with a prop in the right hand, or starts one of the smoking or stew interactions. The call blocks until the animation finishes, so run it in a thread if you need to keep going.

Side: client

```lua
-- Drink from a bottle for 3 seconds
exports['bcc-corehud']:PlayConsumeAnimation({
    animation = 'drink',
    prop = 'P_BOTTLE008X',
    duration = 3000
})

-- Short form: eat animation with a custom prop
exports['bcc-corehud']:PlayConsumeAnimation('P_BREAD05X')
```

| Parameter | Type | Description |
| --- | --- | --- |
| spec | table or string | A prop model name (uses the `eat` animation), or a table with the fields below |
| spec.animation | string | `eat` (default), `drink`, `stew`, `cigarette`/`cigaret`, `cigar`, `pipe`/`pipe_smoker`, or `chew`/`chewing`/`chewingtobacco`. `anim` is accepted as an alias. Unknown values fall back to `eat` |
| spec.prop | string | Prop model name. Defaults to `P_BREAD05X` for `eat` and `P_BOTTLE008X` for `drink` |
| spec.duration | number | Milliseconds to play. Defaults to `2000` for `eat` and `4000` for `drink` |

The smoking and chewing types hand off to the resource's own smoking interactions. `stew` plays a bowl-and-spoon interaction. For these types `prop` and `duration` are ignored.

## Client Events

Each client export has a matching net event. Other resources can fire these with `TriggerClientEvent` on the server, or `TriggerEvent` on the client. The parameters and rules are the same as for the export.

| Event | Arguments | Same as |
| --- | --- | --- |
| `bcc-corehud:setNeeds` | `payload` | `SetNeeds` |
| `bcc-corehud:setNeed` | `stat, value` | `SetNeed` (`hunger`, `thirst`, `stress` only) |
| `bcc-corehud:setCleanStats` | `value` | `SetCleanStats` |
| `bcc-corehud:setMailboxCount` | `value` | `SetMailboxCount` |
| `bcc-corehud:setMoney` | `value` | `SetMoney` |
| `bcc-corehud:setGold` | `value` | `SetGold` |
| `bcc-corehud:setExp` | `value` | `SetExp` |
| `bcc-corehud:setTokens` | `value` | `SetTokens` |
| `bcc-corehud:setLogo` | `path` | `SetLogo` |
| `bcc-corehud:setBleedStage` | `stage` | `SetBleedStage` |
| `bcc-corehud:playConsumeAnim` | `spec` | `PlayConsumeAnimation` |
| `hud:client:changeValue` | `stat, value` | `SetNeed` (compatibility alias) |

```lua
-- Server: mark a player as bleeding and show 2 unread letters
TriggerClientEvent('bcc-corehud:setBleedStage', source, 1)
TriggerClientEvent('bcc-corehud:setMailboxCount', source, 2)
```

### bcc-corehud:setHealthCore

Adds an amount to the player's health core (attribute 0), clamped to `0`-`100`. Zero or a non-number does nothing.

Side: client

```lua
TriggerClientEvent('bcc-corehud:setHealthCore', source, 25)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Amount added to the current health core value |

### bcc-corehud:setStaminaCore

Adds an amount to the player's stamina core (attribute 1), clamped to `0`-`100`. Zero or a non-number does nothing.

Side: client

```lua
TriggerClientEvent('bcc-corehud:setStaminaCore', source, 25)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Amount added to the current stamina core value |

### bcc-corehud:applyAttributeOverpower

Applies golden core overpower (`EnableAttributeOverpower`) for one or more attributes.

Side: client

```lua
TriggerClientEvent('bcc-corehud:applyAttributeOverpower', source, {
    { attribute = 0, amount = 50 },  -- health
    { attribute = 1, amount = 50 }   -- stamina
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| entries | table | Array of entries |
| entries[].attribute | number | Attribute index (`0` health, `1` stamina). `index` and `core` are accepted as aliases |
| entries[].amount | number | Overpower amount, clamped to `0`-`100`. `0` skips the entry. `value` is accepted as an alias |
| entries[].enable | boolean | Defaults to `true`. `enabled` is accepted as an alias |

### bcc-corehud:client:stopAllFx

Stops the HUD's active screen effects, flies and smoking props, removes any consume prop and clears the ped's tasks. Same as the `/clearfx` command.

Side: client

```lua
TriggerClientEvent('bcc-corehud:client:stopAllFx', source)
```

| Parameter | Type | Description |
| --- | --- | --- |
| reason | string | Optional label passed to the internal handler |

## RPCs

These are registered with the bcc-utils RPC layer.

### bcc-corehud:getBalances

Returns money, gold, tokens and XP for the caller's active character. To query another player, the caller needs the ACE `bcc-corehud.refresh.others`.

Side: server (called from the client)

```lua
local BccUtils = exports['bcc-utils'].initiate()

local res = BccUtils.RPC:CallAsync('bcc-corehud:getBalances', {})
if res and res.ok then
    print(res.data.money, res.data.gold, res.data.rol, res.data.xp)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| params.targetId | number | Optional player server id to query instead of the caller |

Returns `{ ok = true, data = { money, gold, rol, xp, target } }`, or `{ ok = false, message = string }`.

### bcc-corehud:bleed:request

Returns the caller's bleed stage as stored by bcc-medical. The HUD uses this automatically when `Config.BleedCore.UseBccMedical` is `true`.

Side: server (called from the client)

```lua
local res = BccUtils.RPC:CallAsync('bcc-corehud:bleed:request', {})
if res and res.ok then
    print('Bleed stage', res.stage)
end
```

Returns `{ ok = true, stage = number, bleed = number }`, or `{ ok = false, reason = 'disabled' | 'integration_disabled' | 'no_user' | 'no_character' }`.

The UI also uses some internal RPCs (`bcc-corehud:saveCores`, `bcc-corehud:layout:request`, `bcc-corehud:layout:save`, `bcc-corehud:layout:reset`, `bcc-corehud:palette:request`, `bcc-corehud:palette:save`). They are not meant to be called by other resources.

## Need Items

Consumables are set in `shared/config/needitems/*.lua`. Each file passes a list of entries to `AddNeedItems`. About one second after the resource starts, every entry is registered as a usable item with `vorp_inventory`. When a player uses one, the item is removed (unless `remove = false`) and any `give` reward is added. The hunger, thirst and stress changes are then applied through the server needs cache, the consume animation plays, and any health, stamina or golden-core buffs are applied.

`AddNeedItems` is a global inside bcc-corehud, not an export. Add new packs as files in `shared/config/needitems/` (the manifest loads them all).

```lua
-- shared/config/needitems/coffee.lua
AddNeedItems({
    {
        item = 'flatwhite',
        thirst = 12, hunger = 0, stress = -5,
        health = 0, stamina = 5,
        OuterCoreHealthGold = 0, InnerCoreHealthGold = 0,
        OuterCoreStaminaGold = 0, InnerCoreStaminaGold = 0,
        remove = true,
        give = { item = 'empty_mug', count = 1 },
        prop = 'P_MUGCOFFEE01X', animation = 'drink', duration = 3500
    }
})
```

| Field | Type | Description |
| --- | --- | --- |
| item | string | Inventory item name |
| hunger / thirst / stress | number | Amount added to each need |
| health / stamina | number | Amount added to the health or stamina core (`0` ignores, capped at `100`) |
| OuterCoreHealthGold / InnerCoreHealthGold | number | Golden health overpower amount (`0` ignores) |
| OuterCoreStaminaGold / InnerCoreStaminaGold | number | Golden stamina overpower amount (`0` ignores) |
| remove | boolean | Remove one item on use (default `true`) |
| give | table | Optional reward `{ item = string, count = number }` |
| prop / animation / duration | string / string / number | Passed to `PlayConsumeAnimation` |
