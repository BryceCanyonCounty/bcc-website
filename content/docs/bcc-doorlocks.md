---
title: BCC Doorlocks
description: Door lock system with a server API for reading and changing locked doors and client exports for creating and removing locks in game.
version: 1.3.2
repo: https://github.com/BryceCanyonCounty/bcc-doorlocks
---

BCC Doorlocks lets admins lock any door in the map. Each door can be opened by up to three jobs, a key item, a list of character IDs, or by picking the lock with bcc-minigames. Other resources can manage doors in two ways. A server export, `getDoorLocksAPI`, returns an API table for reading and changing saved doors. Client exports run the same aim-and-press-`G` door picker that the admin menu uses.

## Installation

1. Install the dependencies listed in `fxmanifest.lua`: `vorp_core`, `vorp_inventory`, `vorp_character`, `feather-menu`, `bcc-utils` and `bcc-minigames`. The server scripts also load `@oxmysql/lib/MySQL.lua`, so `oxmysql` is required too.
2. Place the [bcc-doorlocks](https://github.com/BryceCanyonCounty/bcc-doorlocks) folder in `resources` as `bcc-doorlocks`.
3. Add `ensure bcc-doorlocks` to `server.cfg` after its dependencies.
4. Set the admin groups and jobs, the lockpick item and the `/ManageDoorLocks` command name in `config.lua`.
5. Restart the server. The `doorlocks` table is created automatically.

## Door data

Doors come from the resource's `Doorhashes` list (`client/doorhashes.lua`). Each entry is a table:

```lua
-- { doorHash, modelHash, modelName, x, y, z }
{ 123675751, 603318791, "p_door_photo02x", 2735.529, -1115.709, 48.100 }
```

A double door is saved as a list of two of these entries. The `doorinfo` column holds this table as JSON, and the resource finds doors by comparing that JSON text. Pass door tables exactly as they appear in `Doorhashes`.

Database columns: `doorid`, `doorinfo` (JSON), `jobsallowedtoopen` (JSON array of job names), `keyitem` (item name or `none`), `locked` (`"true"` or `"false"`), `ids_allowed` (JSON array of character IDs).

## Server API

```lua
local DoorLocksAPI = exports['bcc-doorlocks']:getDoorLocksAPI()
```

All functions are defined with `:` and must be called with `:`. They use oxmysql's `await` helpers, so call them from a thread.

The API only writes to the database. Players see a change when their client next loads doors, which happens on character select.

### DoorLocksAPI:GetDoorById

Returns a door object for a door ID, or `false` if the door doesn't exist.

Side: server

```lua
local DoorLocksAPI = exports['bcc-doorlocks']:getDoorLocksAPI()

local door = DoorLocksAPI:GetDoorById(4)
if door then
    print(door.id, door:IsLocked(), door:GetKeyItem())
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `doorId` | number | The door's `doorid`. |

The door object has these fields, read when it was fetched: `id`, `info` (decoded door table), `jobs` (decoded job list), `keyItem`, `locked` (boolean) and `idsAllowed` (decoded ID list). Its methods are listed under [Door object](#door-object).

### DoorLocksAPI:GetAllDoors

Returns every saved door as a list of plain tables with the fields `id`, `info`, `jobs`, `keyItem`, `locked` and `idsAllowed`, or `false` if no doors exist. These tables have no methods. Use `GetDoorById` to change a door.

Side: server

```lua
local doors = DoorLocksAPI:GetAllDoors()
if doors then
    for _, door in ipairs(doors) do
        print(door.id, door.locked and 'locked' or 'unlocked')
    end
end
```

### DoorLocksAPI:AddDoor

Saves a new locked door. Returns nothing. Look the door up afterwards with `GetAllDoors` if you need its ID.

Side: server

```lua
local cellDoor = { 123675751, 603318791, "p_door_photo02x", 2735.5290527344, -1115.708984375, 48.100471496582 }

DoorLocksAPI:AddDoor(cellDoor, { 'police', 'marshal' }, 'cell_key', { 12, 87 }, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `doorInfo` | table | A door entry from `Doorhashes`, or a list of two entries for a double door. |
| `allowedJobs` | table | List of job names that can lock and unlock the door. |
| `keyItem` | string or nil | Item that opens the door. Defaults to `none`. |
| `allowedIds` | table | List of character IDs that can lock and unlock the door. |
| `lockStatus` | boolean | `true` to save the door locked. |

`AddDoor` doesn't check for an existing door with the same `doorinfo`, so check `GetAllDoors` first to avoid duplicates.

## Door object

Methods on the object returned by `GetDoorById`.

### door:GetDoorInfo

Returns the decoded door table (`info`).

Side: server

```lua
local info = door:GetDoorInfo()
```

### door:GetAllowedJobs

Returns the decoded list of allowed job names (`jobs`).

Side: server

```lua
for _, job in ipairs(door:GetAllowedJobs() or {}) do
    print(job)
end
```

### door:GetKeyItem

Returns the key item name, or `none`.

Side: server

```lua
local item = door:GetKeyItem()
```

### door:IsLocked

Returns `true` if the door is locked.

Side: server

```lua
if door:IsLocked() then
    print('Door is locked')
end
```

### door:GetAllowedIds

Returns the decoded list of allowed character IDs (`idsAllowed`).

Side: server

```lua
local ids = door:GetAllowedIds()
```

### door:UpdateLockStatus

Saves a new locked state and updates the object.

Side: server

```lua
door:UpdateLockStatus(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `lockStatus` | boolean | `true` to lock, `false` to unlock. |

### door:UpdateAllowedJobs

Replaces the allowed job list.

Side: server

```lua
door:UpdateAllowedJobs({ 'doctor', 'police' })
```

| Parameter | Type | Description |
| --- | --- | --- |
| `newJobs` | table | List of job names. Stored as JSON. |

### door:UpdateKeyItem

Replaces the key item.

Side: server

```lua
door:UpdateKeyItem('clinic_key')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `newKeyItem` | string | Item name, or `none` to remove the key. |

### door:UpdateAllowedIds

Replaces the allowed character ID list.

Side: server

```lua
local ids = door:GetAllowedIds() or {}
ids[#ids + 1] = 42
door:UpdateAllowedIds(ids)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `newIds` | table | List of character IDs. Stored as JSON. |

### door:DeleteDoor

Deletes the door from the database. Clients that already loaded it keep it locked until they reload.

Side: server

```lua
door:DeleteDoor()
```

## Client exports

These exports start the in-game door picker. The player either aims a weapon at a door and presses `G`, or presses `G` once and then stands next to a door and presses `G` again. Each export waits until a door is picked, so call it from a thread such as a command handler.

### createDoor

Opens the door creation menu for the picked door. Returns the saved `doorid` once the player confirms the menu.

Side: client

```lua
RegisterCommand('lockthisdoor', function()
    local doorId = exports['bcc-doorlocks']:createDoor()
    print('Door saved with id', doorId)
end, false)
```

The export returns a number (the door's database ID), not the door table. If the door already exists, the existing ID is returned. If the player closes the menu without confirming, the export keeps waiting and returns when the next door is created.

### deleteDoor

Deletes the door the player picks and unlocks it for everyone. Returns nothing.

Side: client

```lua
RegisterCommand('unlockthisdoor', function()
    exports['bcc-doorlocks']:deleteDoor()
end, false)
```

### deleteSpecificDoor

Deletes a door without the picker by matching its door hash against `Doorhashes`. Returns nothing.

Side: client

```lua
local door = { 123675751, 603318791, "p_door_photo02x", 2735.5290527344, -1115.708984375, 48.100471496582 }
exports['bcc-doorlocks']:deleteSpecificDoor(door)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `doorTable` | table | A single door entry. Only the first value (the door hash) is used for the match. |

Double doors (a list of two entries) are not matched by this export.

### addPlayerToDoor

Gives the calling player's active character access to the door they pick. If the door isn't saved yet, it is created locked with that character as its only allowed ID. Returns the `doorid`, or `false` on failure.

Side: client

```lua
RegisterCommand('claimdoor', function()
    local doorId = exports['bcc-doorlocks']:addPlayerToDoor(GetPlayerServerId(PlayerId()))
    if doorId then
        print('You now have access to door', doorId)
    end
end, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `playerId` | any | Must not be `nil`. The server ignores the value and always adds the character of the player who called the export. |

Doors created this way store `none` in `jobsallowedtoopen`, which is not a JSON array.

## Client RPCs

The resource registers two [bcc-utils](https://github.com/BryceCanyonCounty/bcc-utils) RPCs that a client script can call to read or change a single door field. The server doesn't check the caller's permissions. The examples assume your client script already has `BccUtils`:

```lua
local BccUtils = exports['bcc-utils'].initiate()
```

### bcc-doorlocks:GetDoorField

Returns one field of a door as a JSON string, or `nil` if the door or field is invalid.

Side: client

```lua
BccUtils.RPC:Call('bcc-doorlocks:GetDoorField', { doorId = 4, field = 'jobsallowedtoopen' }, function(result)
    if result then
        local jobs = json.decode(result)
        print('Allowed jobs:', table.concat(jobs or {}, ', '))
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `doorId` | number | The door's `doorid`. |
| `field` | string | `jobsallowedtoopen`, `ids_allowed` or `keyitem`. |

All values come back JSON-encoded, so `keyitem` returns a quoted string such as `"cell_key"`. Decode the result before using it.

### bcc-doorlocks:UpdateDoorlock

Updates one field of a door. The callback gets `true` on success, `false` otherwise.

Side: client

```lua
BccUtils.RPC:Call('bcc-doorlocks:UpdateDoorlock', {
    doorId = 4,
    field = 'jobsallowedtoopen',
    value = json.encode({ 'police', 'doctor' })
}, function(success)
    print(success and 'Jobs updated' or 'Update failed')
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `doorId` | number | The door's `doorid`. |
| `field` | string | `jobsallowedtoopen`, `ids_allowed` or `keyitem`. |
| `value` | string or table | For `jobsallowedtoopen` and `ids_allowed`, a table or a JSON string that decodes to a table. For `keyitem`, a string. |
