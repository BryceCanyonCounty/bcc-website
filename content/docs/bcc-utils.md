---
title: BCC Utils
description: A standalone RedM developer API that wraps common natives and adds shared helpers for blips, prompts, peds, objects, RPC, compression, hashing and more.
version: 1.4.1
repo: https://github.com/BryceCanyonCounty/bcc-utils
---

BCC Utils is a standalone RedM development API. It wraps many RDR3 natives in small object-style helpers (blips, prompts, peds, horses, objects, doors, pickups and more) and adds shared tooling such as an RPC layer, compressed net events, a game event listener, pretty printing, compression, hashing and Discord webhooks. Each module below lists the side it runs on: **client**, **server** or **shared** (both).

## Installation

1. Download the latest release from the [GitHub repository](https://github.com/BryceCanyonCounty/bcc-utils).
2. Copy the `bcc-utils` folder to your `resources` directory.
3. Make sure [oxmysql](https://github.com/overextended/oxmysql) is installed and started. It is a declared dependency.
4. Add `ensure bcc-utils` to your `server.cfg`, **above** any resource that uses it.

The start order in `server.cfg` should be `ensure oxmysql`, then `ensure bcc-utils`, then the resources that depend on it.

`config.lua` holds a single option:

```lua
Config = {
    DevMode = false -- enables listener logs and DebugLog output inside bcc-utils
}
```

## Getting the API

Request the API table from the resource export. The table you get depends on the side you call it from: client and server each get their own modules plus the shared modules.

```lua
local BccUtils = exports['bcc-utils'].initiate()
```

You can also use the local event, which returns the same table:

```lua
local BccUtils = {}
TriggerEvent('bcc:getUtils', function(utils)
    BccUtils = utils
end)
```

The server additionally exposes single-module exports:

```lua
local Versioner = exports['bcc-utils']:versioner()
local Database  = exports['bcc-utils']:database()
local Files     = exports['bcc-utils']:file()
local Instance  = exports['bcc-utils']:instance()
```

### Available modules

| Key | Side | Module |
| --- | --- | --- |
| `Blip`, `Blips` | client | Map blips |
| `Prompt`, `Prompts` | client | Prompt groups and prompts |
| `Ped` | client | Ped spawning and control |
| `Horse` | client | Horse spawning and control |
| `Object`, `Objects` | client | Object spawning and control |
| `Door` | client | Door system |
| `Pickup` | client | Pickups |
| `Rayfire` | client | Rayfire map objects |
| `Destruct` | client | Rayfire destruction (legacy helper) |
| `Render` | client | Screen and world drawing |
| `Button` | client | Button press, hold and multi-press handling |
| `Map` | client | Minimap and GPS |
| `Misc` | client | Miscellaneous helpers |
| `Clip` | client | Clipboard |
| `UI` | client | Rank bar UI |
| `YtAudioPlayer` | client | YouTube audio player |
| `Events` | client | Game event listener |
| `Keys` | shared | Control hash lookup table |
| `Print` | shared | Pretty print |
| `Debug` | shared | Prefixed debug logger |
| `Helpers` | shared | Small helper functions |
| `General` | shared | Class helper |
| `Math` | shared | Math helpers |
| `DataView` | shared | Binary buffer helper |
| `RPC` | shared | Remote procedure calls |
| `NetEvents` | shared | Compressed net events |
| `Command` | shared | Command registration |
| `Compression` | shared | LibDeflate compression |
| `Crypt` | shared | Base64, RC4 and SHA/BLAKE hashing |
| `UUID` | shared | UUID v4 generator |
| `Discord` | shared (server use) | Discord webhooks |
| `Database` | server | Guarded oxmysql query |
| `file` | server | Resource file helper |
| `instance` | server | Routing bucket instances |
| `Versioner` | server | GitHub version checks |

## Blips

Create and manage map blips. **Side:** client

### Blips:SetBlip

Creates a blip at a position and returns a blip object.

**Side:** client

```lua
local blip = BccUtils.Blips:SetBlip(name, sprite, scale, x, y, z, blipVector)

-- Example
local blip = BccUtils.Blips:SetBlip('Gift', 'blip_special_series_1', 0.2, x, y, z)
-- or with a vector3
local blip = BccUtils.Blips:SetBlip('Gift', 'blip_special_series_1', 0.2, nil, nil, nil, vector3(x, y, z))
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Text shown for the blip on the map. |
| sprite | string or number | Blip sprite name or hash ([list](https://github.com/femga/rdr3_discoveries/blob/master/useful_info_from_rpfs/textures/blips_mp/README.md)). Strings are hashed for you. |
| scale | number | Blip scale. |
| x, y, z | number | World coordinates. Ignored when `blipVector` is given. |
| blipVector | vector3 | Optional. Position as a vector3 instead of `x, y, z`. |

Returns a blip object with the fields `rawblip` and either `x`, `y`, `z` or `vector3`.

### blip:Get

Returns the raw blip handle so you can use it with any native.

**Side:** client

```lua
local rawblip = blip:Get() -- same as blip.rawblip
```

### blip:Remove

Removes the blip from the map.

**Side:** client

```lua
blip:Remove()
```

### Blips:AddBlipModifier

Creates a modifier object for a blip created with `SetBlip`. Call `ApplyModifier` to apply it.

**Side:** client

```lua
local modifier = BccUtils.Blips:AddBlipModifier(blip, 'BLIP_MODIFIER_MP_COLOR_8')
modifier:ApplyModifier()
```

| Parameter | Type | Description |
| --- | --- | --- |
| blip | table | A blip object returned by `Blips:SetBlip` (its `Get` method is used). |
| modifier | string or number | Modifier name or hash. Strings are hashed for you. |

### Blips:SetRadius

Creates a radius (area) blip at a position and returns a radius object with `Get` and `Remove`.

**Side:** client

```lua
local radius = BccUtils.Blips:SetRadius(hash, radius, x, y, z)

-- Example
local area = BccUtils.Blips:SetRadius(nil, 64.0, x, y, z)
local raw = area:Get()   -- same as area.rawrad
area:Remove()
```

| Parameter | Type | Description |
| --- | --- | --- |
| hash | number | Optional blip sprite hash applied to the radius blip. Pass `nil` to keep the default area style. |
| radius | number | Radius as a float. |
| x, y, z | number | World coordinates. |

### Blips:RemoveBlip

Removes a blip by its raw handle.

**Side:** client

```lua
BccUtils.Blips:RemoveBlip(blip.rawblip)
```

| Parameter | Type | Description |
| --- | --- | --- |
| blip | number | Raw blip handle. |

## Prompts

Create prompt groups and register prompts inside them. A group must be shown every frame for its prompts to appear. **Side:** client

### Prompts:SetupPromptGroup

Creates a prompt group object. Required before registering prompts.

**Side:** client

```lua
local group = BccUtils.Prompts:SetupPromptGroup(groupId)
```

| Parameter | Type | Description |
| --- | --- | --- |
| groupId | number | Optional. Group id to use. Defaults to a random id. |

The group id is stored in `group.PromptGroup`.

### group:RegisterPrompt

Registers a prompt inside the group and returns a prompt object.

**Side:** client

```lua
local prompt = group:RegisterPrompt(title, button, enabled, visible, pulsing, mode, options)

-- Example
local prompt = group:RegisterPrompt('Press Me', 0x4CC0E2FE, 1, 1, true, 'hold', { timedeventhash = 'MEDIUM_TIMED_EVENT' })
```

| Parameter | Type | Description |
| --- | --- | --- |
| title | string | Text next to the button. Default `'Title'`. |
| button | number | Control hash. Default `0x4CC0E2FE` (B). |
| enabled | boolean or number | Whether the prompt can be used. Default `1`. |
| visible | boolean or number | Whether the prompt is visible. Default `1`. |
| pulsing | boolean | Urgent pulsing. Default `true`. |
| mode | string | `'click'`, `'hold'`, `'customhold'`, `'mash'` or `'timed'`. |
| options | table | Optional. Mode options (see below) and `tabIndex`. |

Mode options:

| Mode | Option key | Default | Description |
| --- | --- | --- | --- |
| click | none | | Standard press. |
| hold | `timedeventhash` | `'MEDIUM_TIMED_EVENT'` | One of `SHORT_TIMED_EVENT_MP`, `SHORT_TIMED_EVENT`, `MEDIUM_TIMED_EVENT`, `LONG_TIMED_EVENT`, `RUSTLING_CALM_TIMING`, `PLAYER_FOCUS_TIMING`, `PLAYER_REACTION_TIMING`. |
| customhold | `holdtime` | `3000` | Hold time in milliseconds. |
| mash | `mashamount` | `20` | Number of presses. |
| timed | `depletiontime` | `10000` | Depletion time in milliseconds. |
| any | `tabIndex` | `0` | Group tab (page) the prompt belongs to. |

### group:ShowGroup

Shows the group this frame. Call it every frame inside a loop.

**Side:** client

```lua
group:ShowGroup(text, tabAmount, tabDefaultIndex, p4, prompt)

-- Example
CreateThread(function()
    local group = BccUtils.Prompts:SetupPromptGroup()
    local prompt = group:RegisterPrompt('Press Me', 0x4CC0E2FE, 1, 1, true, 'click')

    while true do
        Wait(0)
        group:ShowGroup('My first prompt group')

        if prompt:HasCompleted() then
            print('Prompt completed!')
        end
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| text | string | Text shown under the prompts. Default `'Prompt Info'`. |
| tabAmount | number | Number of tabs (pages). Default `1`. |
| tabDefaultIndex | number | Starting tab index. Default `0`. |
| p4 | number | Native parameter. Default `0`. |
| prompt | number | Native parameter. Default `0`. |

### group:SetAmbientGroupThisFrame

Wraps `UiPromptSetAmbientGroupThisFrame` for this frame.

**Side:** client

```lua
group:SetAmbientGroupThisFrame(entity, p1, p2, p3, controlAction, name, p6)
```

| Parameter | Type | Description |
| --- | --- | --- |
| entity | number | Target entity. |
| p1, p2, p3 | any | Native parameters. |
| controlAction | number | Control hash. |
| name | string | Group label. |
| p6 | any | Native parameter. |

### prompt:HasCompleted

Returns `true` when the prompt has completed for its mode.

**Side:** client

```lua
if prompt:HasCompleted() then
    print('Completed')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| hideoncomplete | boolean | Only used by `timed` prompts. Hides the prompt on completion. Default `true`. |

For `hold`, `customhold` and `mash` prompts this function waits 500 ms after a successful result so it only fires once. Call it from a thread you can block.

### prompt:HasFailed

Returns `true` when a `mash` or `timed` prompt has failed. Always returns `false` for `click`, `hold` and `customhold`.

**Side:** client

```lua
if prompt:HasFailed() then
    print('Failed')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| hideoncomplete | boolean | Only used by `timed` prompts. Hides the prompt on failure. Default `true`. A failed `mash` prompt is always hidden. |

### prompt:TogglePrompt

Shows or hides the prompt.

**Side:** client

```lua
prompt:TogglePrompt(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | `true` visible, `false` hidden. |

### prompt:EnabledPrompt

Enables or disables the prompt.

**Side:** client

```lua
prompt:EnabledPrompt(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | `true` enabled, `false` disabled. |

### prompt:SetGroup

Moves the prompt to another group and tab.

**Side:** client

```lua
prompt:SetGroup(groupId, tabIndex)
```

| Parameter | Type | Description |
| --- | --- | --- |
| groupId | number | Group id. Default `0`. |
| tabIndex | number | Tab index. Default `0`. |

### prompt:DeletePrompt

Deletes the prompt.

**Side:** client

```lua
prompt:DeletePrompt()
```

### prompt state getters

Return the current state of the prompt. Each takes no arguments.

**Side:** client

```lua
prompt:IsActive()
prompt:IsEnabled()
prompt:IsPressed()
prompt:IsJustPressed()
prompt:IsJustReleased()
prompt:IsReleased()
prompt:IsValid()
prompt:GetProgress()      -- hold progress
prompt:GetMashProgress()  -- mash progress
```

### prompt:SetUrgentPulsing

Turns urgent pulsing on or off.

**Side:** client

```lua
prompt:SetUrgentPulsing(toggle)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Pulsing state. |

### prompt:SetPriority

Sets the prompt priority.

**Side:** client

```lua
prompt:SetPriority(priority)
```

| Parameter | Type | Description |
| --- | --- | --- |
| priority | number | Priority value. |

### prompt:SetTransportMode

Sets the transport mode in which the prompt is shown.

**Side:** client

```lua
prompt:SetTransportMode(mode)
```

| Parameter | Type | Description |
| --- | --- | --- |
| mode | number | Transport mode. |

### prompt:SetType

Sets the prompt type.

**Side:** client

```lua
prompt:SetType(type)
```

| Parameter | Type | Description |
| --- | --- | --- |
| type | number | Prompt type. |

### prompt:SetAttribute

Sets a prompt attribute.

**Side:** client

```lua
prompt:SetAttribute(attribute, enabled)
```

| Parameter | Type | Description |
| --- | --- | --- |
| attribute | number | Attribute id. |
| enabled | boolean | Attribute state. |

### prompt:SetBeatMode

Turns beat mode on or off.

**Side:** client

```lua
prompt:SetBeatMode(toggle)
prompt:SetBeatModeGrayedOut(p1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Beat mode state. |
| p1 | any | Native parameter for `SetBeatModeGrayedOut`. |

### prompt:SetRotateMode

Puts the prompt in rotate mode.

**Side:** client

```lua
prompt:SetRotateMode(speed, counterclockwise)
```

| Parameter | Type | Description |
| --- | --- | --- |
| speed | number | Rotation speed. |
| counterclockwise | boolean | Rotation direction. |

### prompt:SetTargetMode

Target mode helpers.

**Side:** client

```lua
prompt:SetTargetMode(p1, p2, p3)
prompt:SetTargetModeProgress(progress)
prompt:SetTargetModeTarget(p1, p2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| p1, p2, p3 | any | Native parameters. |
| progress | number | Target mode progress. |

### prompt:SetSpinnerPosition

Spinner helpers.

**Side:** client

```lua
prompt:SetSpinnerPosition(val)
prompt:SetSpinnerSpeed(val)
```

| Parameter | Type | Description |
| --- | --- | --- |
| val | number | Spinner position or speed. |

### prompt:SetContextPoint

Context helpers that limit the prompt to a point, radius or volume in the world.

**Side:** client

```lua
prompt:SetContextPoint(x, y, z)
prompt:SetContextRadius(radius)
prompt:SetContextVolume(volume)
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | World coordinates. |
| radius | number | Context radius. |
| volume | number | Volume handle. |

### prompt:SetHoldAutoFill

Extra hold mode setters.

**Side:** client

```lua
prompt:SetHoldAutoFill(autoFillTimeMs, holdTimeMs)
prompt:SetHoldAutoFillWithDecay(autoFillTimeMs, holdTimeMs)
prompt:SetHoldIndefinitely()
```

| Parameter | Type | Description |
| --- | --- | --- |
| autoFillTimeMs | number | Auto fill time in milliseconds. |
| holdTimeMs | number | Hold time in milliseconds. |

### prompt:SetMashAutoFill

Extra mash mode setters.

**Side:** client

```lua
prompt:SetMashAutoFill(autoFillTimeMs, mashes)
prompt:SetMashIndefinitely()
prompt:SetMashManual(p1, p2, p3, p4)
prompt:SetMashManualCanFail(p1, p2, p3, p4)
prompt:SetMashManualDecaySpeed(speed)
prompt:SetMashManualIncreasePerPress(rate)
prompt:SetMashManualPressedGrowthSpeed(speed)
prompt:SetMashWithResistance(mashes, p2, p3)
prompt:SetMashWithResistanceCanFail(mashes, decreaseSpeed, startProgress)
```

| Parameter | Type | Description |
| --- | --- | --- |
| autoFillTimeMs | number | Auto fill time in milliseconds. |
| mashes | number | Number of presses. |
| speed | number | Decay or growth speed. |
| rate | number | Increase per press. |
| decreaseSpeed | number | Resistance decrease speed. |
| startProgress | number | Starting progress. |
| p1 to p4 | any | Native parameters. |

### prompt:SetTag

Sets a tag on the prompt.

**Side:** client

```lua
prompt:SetTag(tag)
```

| Parameter | Type | Description |
| --- | --- | --- |
| tag | any | Tag value. |

### prompt:SetManualResolved

Sets the manual resolved flag.

**Side:** client

```lua
prompt:SetManualResolved(val)
```

| Parameter | Type | Description |
| --- | --- | --- |
| val | any | Resolved value. |

### prompt:RestartModes

Restarts all modes on the prompt.

**Side:** client

```lua
prompt:RestartModes()
```

### Prompts frame helpers

Disable or filter prompts for the current frame.

**Side:** client

```lua
BccUtils.Prompts:DisablePromptsThisFrame()
BccUtils.Prompts:DisablePromptTypeThisFrame(promptType)
BccUtils.Prompts:EnablePromptTypeThisFrame(promptType)
BccUtils.Prompts:FilterClear()
local active = BccUtils.Prompts:IsControlActionActive(controlAction)
```

| Parameter | Type | Description |
| --- | --- | --- |
| promptType | number | Prompt type. |
| controlAction | number | Control hash. |

### Prompts group helpers

Low level helpers for groups that are not created with `SetupPromptGroup`.

**Side:** client

```lua
BccUtils.Prompts:DoesAmbientGroupExist(hash)
BccUtils.Prompts:GetGroupActivePage(hash)
BccUtils.Prompts:GetGroupIdForScenarioPoint(scenPoint, p1)
BccUtils.Prompts:GetGroupIdForTargetEntity(entity)
BccUtils.Prompts:SetActiveGroupThisFrame(hash, text, tabAmount, tabDefaultIndex, p4, prompt)
BccUtils.Prompts:AddGroupLink(p0, prompt, p2)
BccUtils.Prompts:AddGroupReturnLink(p0, prompt)
BccUtils.Prompts:RemoveGroup(prompt, p1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| hash | number | Group id or hash. |
| scenPoint | number | Scenario point handle. |
| entity | number | Target entity. |
| text | string | Group label for `SetActiveGroupThisFrame`. Default `''`. |
| tabAmount, tabDefaultIndex, p4 | number | Default `0`. |
| prompt | number | Raw prompt handle (`prompt.Prompt`). |
| p0, p1, p2 | any | Native parameters. |

### Prompts priority and orientation helpers

Priority preference and horizontal orientation helpers.

**Side:** client

```lua
BccUtils.Prompts:SetPromptPriorityPreference(ped)
BccUtils.Prompts:ClearPromptPriorityPreference()
local id = BccUtils.Prompts:SetRegisterHorizontalOrientation()
BccUtils.Prompts:ClearHorizontalOrientation(id)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ped | number | Ped to prefer. |
| id | number | Value returned by `SetRegisterHorizontalOrientation`. |

## Peds

Spawn and control peds. `Ped:Create` returns a ped object; the remaining functions at the end of this section work on raw ped handles. **Side:** client

### Ped:Create

Spawns a ped in the world, in a vehicle or on a mount and returns a ped object.

**Side:** client

```lua
local ped = BccUtils.Ped:Create(modelhash, x, y, z, heading, location, safeground, options, outfit, networked, vector4)

-- Example
local ped = BccUtils.Ped:Create('u_f_m_tumgeneralstoreowner_01', -279.46, 802.53, 118.38, 0.0, 'world', false, nil, nil, true)

-- Using a vector4 instead of x, y, z, heading
local ped = BccUtils.Ped:Create('s_m_m_valdeputy_01', nil, nil, nil, nil, 'world', false, nil, nil, true, vector4(-279.46, 802.53, 118.38, 0.0))
```

| Parameter | Type | Description |
| --- | --- | --- |
| modelhash | string or number | Ped model name or hash ([list](https://github.com/femga/rdr3_discoveries/blob/master/peds/peds_list.lua)). |
| x, y, z | number | World coordinates. |
| heading | number | Heading. Default `0`. |
| location | string | `'world'` (default), `'vehicle'` or `'mount'`. |
| safeground | boolean | Default `true`. Finds the ground height at `x, y` and ignores `z`. Set `false` to use your exact `z`. |
| options | table | Location options (see below). |
| outfit | number | Optional metaped outfit hash. A random outfit variation is used when omitted. |
| networked | boolean | Network the ped. For `'world'` pass `true` to network it (nil is treated as not networked). Vehicle and mount peds are always networked. |
| vector4 | vector4 | Used only when `x`, `y`, `z` and `heading` are all `nil`. |

Location options:

| Location | Key | Value |
| --- | --- | --- |
| world | none | |
| vehicle | `vehicle` | Vehicle entity (required). |
| vehicle | `seat` | `VS_ANY_PASSENGER` (default), `VS_DRIVER`, `VS_FRONT_RIGHT`, `VS_BACK_LEFT`, `VS_BACK_RIGHT`, `VS_EXTRA_LEFT_1`, `VS_EXTRA_RIGHT_1`, `VS_EXTRA_LEFT_2`, `VS_EXTRA_RIGHT_2`, `VS_EXTRA_LEFT_3`, `VS_EXTRA_RIGHT_3`, `VS_NUM_SEATS` |
| mount | `mount` | Mount entity (required). |

If the model is not valid, `Create` prints `Invalid model` and returns `nil`.

### ped:GetPed

Returns the raw ped handle for use with any native.

**Side:** client

```lua
local rawped = ped:GetPed() -- same as ped.Ped
```

### ped:GetCoords

Returns the ped's current coordinates.

**Side:** client

```lua
local coords = ped:GetCoords()
```

### ped:Freeze

Freezes or unfreezes the ped in place.

**Side:** client

```lua
ped:Freeze(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### ped:Invincible

Makes the ped invincible.

**Side:** client

```lua
ped:Invincible(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### ped:CanBeDamaged

Sets whether the ped can be damaged.

**Side:** client

```lua
ped:CanBeDamaged(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### ped:SetBlockingOfNonTemporaryEvents

Stops the ped reacting to ambient events.

**Side:** client

```lua
ped:SetBlockingOfNonTemporaryEvents(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `false`. |

### ped:SetHeading

Sets the direction the ped is facing.

**Side:** client

```lua
ped:SetHeading(90.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| head | number | Heading. Default `0`. |

### ped:SeeingRange

Sets how far the ped can see.

**Side:** client

```lua
ped:SeeingRange(70.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| range | number | Range. Default `70.0`. |

### ped:HearingRange

Sets how far the ped can hear.

**Side:** client

```lua
ped:HearingRange(80.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| range | number | Range. Default `80.0`. |

### ped:CanBeMounted

Sets whether the ped can be mounted.

**Side:** client

```lua
ped:CanBeMounted(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### ped:SetBlip

Attaches a blip to the ped that follows it.

**Side:** client

```lua
ped:SetBlip(bliphash, title)

-- Example
ped:SetBlip(953018525, 'Person')
```

| Parameter | Type | Description |
| --- | --- | --- |
| bliphash | number | Optional blip sprite hash ([list](https://github.com/femga/rdr3_discoveries/blob/master/useful_info_from_rpfs/textures/blips_mp/README.md)). |
| title | string | Blip name. Default `'Ped'`. |

### ped:GiveWeapon

Gives the ped a weapon. Peds only use it when they are hostile.

**Side:** client

```lua
ped:GiveWeapon(weaponhash, ammocount, forceinhand, forceinholster, attachpoint, allowmultiplecopies, ignoreunlocks, permanentdegredation)

-- Example
ped:GiveWeapon(0x64356159, 500, true, false, 3, false, false, 0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| weaponhash | number | Weapon hash ([list](https://github.com/femga/rdr3_discoveries/blob/master/weapons/weapons.lua)). Default `0x64356159`. |
| ammocount | number | Ammo. Default `500`. |
| forceinhand | boolean | Force the weapon into the ped's hand. Default `true`. |
| forceinholster | boolean | Force the weapon into the holster. Default `false`. |
| attachpoint | number | Attach point. Default `3`. |
| allowmultiplecopies | boolean | Allow more than one of this weapon. Default `false`. |
| ignoreunlocks | boolean | Ignore unlocks. Default `false`. |
| permanentdegredation | number | Permanent degradation. Default `0`. |

### ped:FleeAtribute

Sets a flee attribute on the ped. The method name is spelled `FleeAtribute` in the source.

**Side:** client

```lua
ped:FleeAtribute('DISABLE_ENTER_VEHICLES', true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| flag | string | `DISABLE_ENTER_VEHICLES`, `DISABLE_MOUNT_USAGE`, `FORCE_EXIT_VEHICLE` or `FLEE_ALL` ([reference](https://github.com/femga/rdr3_discoveries/tree/master/AI/FLEE_ATTRIBUTES)). |
| enabled | boolean | Attribute state. Default `0`. |

### ped:SetPedCombatAttributes

Sets combat attributes, range, ability and movement.

**Side:** client

```lua
ped:SetPedCombatAttributes(attributes, attackrange, abilitylevel, movement)

-- Example
ped:SetPedCombatAttributes({
    { flag = 0, enabled = false },
    { flag = 46, enabled = true }
}, 1, 0, 2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| attributes | table | List of `{ flag = number, enabled = boolean }` ([attributes](https://github.com/femga/rdr3_discoveries/tree/master/AI/COMBAT_ATTRIBUTES)). |
| attackrange | number | Combat range. Default `1`. |
| abilitylevel | number | Combat ability. Default `0`. |
| movement | number | `0` stationary, `1` defensive, `2` offensive, `3` suicidal offensive. Default `0`. |

### ped:SetCombatStyle

Applies a combat style to the ped.

**Side:** client

```lua
ped:SetCombatStyle('SituationAllStop', 240.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| combathash | string | Combat style name ([list](https://github.com/femga/rdr3_discoveries/tree/master/AI/COMBAT_STYLES)). Default `'SituationAllStop'`. |
| duration | number | Duration. Default `240.0`. |

### ped:ClearCombatStyle

Clears the combat style applied to the ped.

**Side:** client

```lua
ped:ClearCombatStyle()
```

### ped:AttackTarget

Makes the ped attack a target.

**Side:** client

```lua
ped:AttackTarget(PlayerPedId(), 'LAW')
```

| Parameter | Type | Description |
| --- | --- | --- |
| target | number | Ped to attack. Default `PlayerPedId()`. |
| style | string | Combat attribute set: `GUARD`, `COMBAT_ANIMAL`, `LAW` or `LAW_SHERIFF`. Default `'LAW'`. |

### ped:AddPedToGroup

Adds the ped to a group and returns the raw ped handle.

**Side:** client

```lua
ped:AddPedToGroup(GetPedGroupIndex(PlayerPedId()))
```

| Parameter | Type | Description |
| --- | --- | --- |
| group | number | Group index. Default is the player's group. |

### ped:FollowToOffsetOfEntity

Makes the ped follow an entity at an offset and returns the raw ped handle.

**Side:** client

```lua
ped:FollowToOffsetOfEntity(entity, offsetX, offsetY, offsetZ, movementSpeed, timeout, stoppingRange, persistFollowing, p9, walkOnly)

-- Example
ped:FollowToOffsetOfEntity(PlayerPedId(), 0.0, -1.5, 0.0, 1.0, -1, 10.0, true, false, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| entity | number | Entity to follow. Default `PlayerPedId()`. |
| offsetX, offsetY, offsetZ | number | Offset from the entity. |
| movementSpeed | number | Movement speed. |
| timeout | number | Timeout, `-1` for none. |
| stoppingRange | number | Stopping range. |
| persistFollowing | boolean | Keep following. |
| p9 | any | Native parameter. |
| walkOnly | boolean | Walk only. |

### ped:SetRelationshipWithGroup

Sets the relationship between the ped's relationship group and another group.

**Side:** client

```lua
ped:SetRelationshipWithGroup(relationship, group)
```

| Parameter | Type | Description |
| --- | --- | --- |
| relationship | number | Relationship level. |
| group | number | Other relationship group hash. |

### ped:SetAttributePoints

Attribute helpers for ped attributes (health, stamina and so on).

**Side:** client

```lua
ped:SetAttributePoints(attribute, value)
ped:AddAttributePoints(attribute, value)
ped:SetAttributeBaseRank(attribute, value)
ped:SetAttributeBonousRank(attribute, value)
ped:SetAttributeOverpower(attribute, value, makesound)
```

| Parameter | Type | Description |
| --- | --- | --- |
| attribute | number | Attribute index. |
| value | number | Value to set or add. |
| makesound | boolean | Play the overpower sound (`SetAttributeOverpower` only). |

### ped:GetTaskStatus

Returns the status of a script task on the ped.

**Side:** client

```lua
while ped:GetTaskStatus(0x4924437d) ~= 8 do
    Wait(1000)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| task | number | Task hash. |

### ped:ClearTasks

Clears the ped's tasks.

**Side:** client

```lua
ped:ClearTasks()
```

### ped:IsDead

Calls `IsEntityDead` on the ped. In 1.4.1 it does not return the result, so use `IsEntityDead(ped:GetPed())` when you need the value.

**Side:** client

```lua
ped:IsDead()
```

### ped:ChangeOutfit

Equips a metaped outfit by hash.

**Side:** client

```lua
ped:ChangeOutfit(0xDC567AF8)
```

| Parameter | Type | Description |
| --- | --- | --- |
| outfit | number | Metaped outfit hash. |

### ped:ChangeOutfitPreset

Equips an outfit preset by index.

**Side:** client

```lua
ped:ChangeOutfitPreset(2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| outfitPreset | number | Outfit preset index. |

### ped:Remove

Deletes the ped.

**Side:** client

```lua
ped:Remove()
```

### Ped.CreatePed

Creates a ped and returns the raw handle. Use dot syntax. The model must be a hash; strings are not converted.

**Side:** client

```lua
local handle = BccUtils.Ped.CreatePed(model, x, y, z, h, networked, scripthostped, staticped)

-- Example
local handle = BccUtils.Ped.CreatePed(joaat('s_m_m_valdeputy_01'), x, y, z, 0.0, true, true, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| model | number | Model hash. |
| x, y, z | number | World coordinates. |
| h | number | Heading. |
| networked | boolean | Network the ped. |
| scripthostped | boolean | Script host ped. |
| staticped | boolean | When `true`, calls `Ped.SetStatic` on the new ped. |

### Ped.SetStatic

Makes a ped a frozen, invincible mission entity that ignores ambient events.

**Side:** client

```lua
BccUtils.Ped.SetStatic(handle)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ped | number | Raw ped handle. |

### Ped.ScenarioInPlace

Plays a scenario in place for a time, then clears tasks and unfreezes the ped. This call waits for `time` milliseconds.

**Side:** client

```lua
BccUtils.Ped.ScenarioInPlace(handle, 'WORLD_HUMAN_SMOKE', 5000)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ped | number | Raw ped handle. |
| hash | string | Scenario name (hashed for you). |
| time | number | Duration in milliseconds. |

### Ped.FreezePed

Freezes or unfreezes a raw ped handle.

**Side:** client

```lua
BccUtils.Ped.FreezePed(handle)
BccUtils.Ped.UnfreezePed(handle)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ped | number | Raw ped handle. |

### Ped.SetPedHealth

Sets a ped's health.

**Side:** client

```lua
BccUtils.Ped.SetPedHealth(handle, 200)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ped | number | Raw ped handle. |
| healthamount | number | Health value. |

## Horses

Spawn and manage horses. **Side:** client

### Horse:Create

Spawns a horse and returns a horse object.

**Side:** client

```lua
local horse = BccUtils.Horse:Create(modelHash, x, y, z, heading, gender, safeground, networked, vector4)

-- Example
local horse = BccUtils.Horse:Create('a_c_horse_arabian_white', x, y, z, 90.0, 'female', true, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| modelHash | string | Horse model name. Pass the name as a string; the hash is computed and the model is checked to be a horse. |
| x, y, z | number | World coordinates. |
| heading | number | Heading. Default is the player's heading. |
| gender | string | `'female'` applies the female body; anything else keeps the default. |
| safeground | boolean | Default `true`. Finds the ground height at `x, y` and ignores `z`. |
| networked | boolean | Default `true`. |
| vector4 | vector4 | Used only when `x`, `y`, `z` and `heading` are all `nil`. |

Raises an error if the model is not in the game files or is not a horse.

### horse:GetHorse

Returns the raw horse ped handle.

**Side:** client

```lua
local handle = horse:GetHorse() -- same as horse.Ped
```

### horse:Freeze

Freezes or unfreezes the horse.

**Side:** client

```lua
horse:Freeze(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### horse:Invincible

Makes the horse invincible.

**Side:** client

```lua
horse:Invincible(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### horse:CanBeDamaged

Sets whether the horse can be damaged.

**Side:** client

```lua
horse:CanBeDamaged(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### horse:SetBlockingOfNonTemporaryEvents

Stops the horse reacting to ambient events.

**Side:** client

```lua
horse:SetBlockingOfNonTemporaryEvents(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `false`. |

### horse:SetHeading

Sets the horse heading.

**Side:** client

```lua
horse:SetHeading(180.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| head | number | Heading. Default `0`. |

### horse:CanBeMounted

Sets whether the horse can be mounted.

**Side:** client

```lua
horse:CanBeMounted(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### horse:SetBlip

Attaches a blip to the horse. Note the argument order differs from `ped:SetBlip`.

**Side:** client

```lua
horse:SetBlip('My Horse', -1230993421)
```

| Parameter | Type | Description |
| --- | --- | --- |
| title | string | Blip name. Default `'MyHorse'`. |
| blipHash | number | Blip style hash. Default `-1230993421`. |

### horse:SetPromptName

Sets the name shown in the horse's prompts.

**Side:** client

```lua
horse:SetPromptName('Buttercup')
```

| Parameter | Type | Description |
| --- | --- | --- |
| title | string | Name. Default `'MyHorse'`. |

### horse:SetTag

Creates a player-horse name tag above the horse.

**Side:** client

```lua
horse:SetTag('Buttercup')
```

| Parameter | Type | Description |
| --- | --- | --- |
| title | string | Tag text. Default `'MyHorse'`. |

`SetTag` does not return the tag handle, so `SetTagVisibility` and `IsTagActive` need a tag handle you obtained yourself.

### horse:SetTagVisibility

Sets the visibility of a gamer tag.

**Side:** client

```lua
horse:SetTagVisibility(tag, 2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| tag | number | Gamer tag handle. |
| state | number | Visibility state. Default `2`. |

### horse:IsTagActive

Calls the native that checks whether a gamer tag is active for the horse. In 1.4.1 it does not return the result.

**Side:** client

```lua
horse:IsTagActive(tag)
```

| Parameter | Type | Description |
| --- | --- | --- |
| tag | number | Gamer tag handle. |

### horse:UpdatePedVariation

Refreshes the horse's appearance after component changes.

**Side:** client

```lua
horse:UpdatePedVariation()
```

### horse:EquipMetaPedOutfit

Equips a metaped outfit on the horse.

**Side:** client

```lua
horse:EquipMetaPedOutfit(outfitHash)
```

| Parameter | Type | Description |
| --- | --- | --- |
| outfitHash | number or string | Outfit value. It is passed through `joaat(tonumber(outfitHash))` before use. |

### horse:SetComponentEnabled

Applies a component (saddle, blanket and so on) to the horse.

**Side:** client

```lua
horse:SetComponentEnabled(componentHash, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| component | number | Component hash (required). |
| now | boolean | Apply immediately. Default `true`. |

### horse:RemoveComponent

Removes a component from the horse.

**Side:** client

```lua
horse:RemoveComponent(componentHash)
```

| Parameter | Type | Description |
| --- | --- | --- |
| component | number | Component hash (required). |

### horse:IsMountSeatFree

Returns whether a mount seat is free.

**Side:** client

```lua
local free = horse:IsMountSeatFree(-1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| seat | number | Seat index. Default `-1`. |

### horse:SetPlayerOwnsMount

Marks a player ped as the owner of the horse.

**Side:** client

```lua
horse:SetPlayerOwnsMount(PlayerPedId())
```

| Parameter | Type | Description |
| --- | --- | --- |
| playerPed | number | Player ped. Default `PlayerPedId()`. |

### horse:GetOwner

Returns the owner of the horse.

**Side:** client

```lua
local owner = horse:GetOwner()
```

### horse:DisableShockingEvents

Config flag helpers. Each sets a ped config flag on the horse: `DisableShockingEvents` (113), `ForceLockOn` (297) and `DisableFleeFromGunshot` (312).

**Side:** client

```lua
horse:DisableShockingEvents(true)
horse:ForceLockOn(true)
horse:DisableFleeFromGunshot(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | boolean | Default `true`. |

### horse:SetPedConfigFlag

Sets any ped config flag on the horse.

**Side:** client

```lua
horse:SetPedConfigFlag(207, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| flag | number | Config flag. Default `207`. |
| active | boolean | Default `1`. |

### horse:IsWild

Returns whether the horse is wild.

**Side:** client

```lua
local wild = horse:IsWild()
```

### horse:SetWild

Sets whether the horse is wild.

**Side:** client

```lua
horse:SetWild(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | boolean | Default `true`. |

### horse:SetBondingLevel

Sets the bonding level. Negative values are clamped to `0`.

**Side:** client

```lua
horse:SetBondingLevel(4)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Bonding level (required). |

### horse:GetHorseTamingState

Returns the taming state of the horse.

**Side:** client

```lua
local state = horse:GetHorseTamingState()
```

### horse:Clean

Cleaning helpers: `Clean` removes dirt, `ClearDamage` clears damage, `ClearBloodDamage` clears blood.

**Side:** client

```lua
horse:Clean()
horse:ClearDamage()
horse:ClearBloodDamage()
```

### horse:SetPeltForHorse

Pelt helpers for pelts carried on the horse.

**Side:** client

```lua
horse:SetPeltForHorse(peltId)
local pelt = horse:GetPeltFromHorse(index)
horse:ClearPeltFromHorse(peltId)
```

| Parameter | Type | Description |
| --- | --- | --- |
| peltId | number | Pelt id (required). |
| index | number | Pelt index (required). |

### horse:AgitateHorse

Agitates the horse.

**Side:** client

```lua
horse:AgitateHorse(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| throwRider | boolean | Throw the rider. Default `false`. |

### horse:HorseAction

Plays a horse action.

**Side:** client

```lua
horse:HorseAction(1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| action | number | Action id. Default `1`. |

### horse:SetAvoidanceLevel

Sets or resets the horse's avoidance level.

**Side:** client

```lua
horse:SetAvoidanceLevel(-1)
horse:ResetAvoidanceLevel()
```

| Parameter | Type | Description |
| --- | --- | --- |
| level | number | Avoidance level. Default `-1`. |

### horse:GetStamina

Stamina getters.

**Side:** client

```lua
local stamina = horse:GetStamina()
local max = horse:GetMaxStamina()
local depletion = horse:GetStaminaDepletionMultiplier()
local recharge = horse:GetStaminaRechargeMultiplier()
```

### horse:RestoreStamina

Restores stamina. Negative values are clamped to `0`.

**Side:** client

```lua
horse:RestoreStamina(100.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Amount (required). |

### horse:ChangeStamina

Calls the change-stamina native with a value. In 1.4.1 the horse handle is not passed to the native.

**Side:** client

```lua
horse:ChangeStamina(value)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Amount. Default `0`. |

### horse:SetStaminaDepletionMultiplier

Stamina multiplier setters. Negative values are clamped to `0`.

**Side:** client

```lua
horse:SetStaminaDepletionMultiplier(0.5)
horse:SetStaminaRechargeMultiplier(2.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Multiplier (required). |

### horse:GetHealth

Health getters.

**Side:** client

```lua
local health = horse:GetHealth()
local max = horse:GetMaxHealth()
local recharge = horse:GetHealthRechargeMultiplier()
```

### horse:SetMaxHealth

Sets max health. Negative values are clamped to `0`.

**Side:** client

```lua
horse:SetMaxHealth(500)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Max health (required). |

### horse:ChangeHealth

Calls the change-health native with a value. In 1.4.1 the horse handle is not passed to the native.

**Side:** client

```lua
horse:ChangeHealth(value)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Amount (required). |

### horse:SetHealthRechargeMultiplier

Sets the health recharge multiplier. Negative values are clamped to `0`.

**Side:** client

```lua
horse:SetHealthRechargeMultiplier(1.5)
```

| Parameter | Type | Description |
| --- | --- | --- |
| value | number | Multiplier (required). |

### horse:GetCoreValue

Returns an attribute core value (0 health, 1 stamina, 2 dead eye).

**Side:** client

```lua
local core = horse:GetCoreValue(0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| type | number | Core index. |

### horse:SetCoreValue

Sets an attribute core value, clamped between `0` and `100`.

**Side:** client

```lua
horse:SetCoreValue(1, 100)
```

| Parameter | Type | Description |
| --- | --- | --- |
| type | number | Core index. Default `0`. |
| value | number | Value 0-100 (required). |

### horse:PlayAnimation

Plays an interaction animation between a player and the horse (brushing, feeding and so on).

**Side:** client

```lua
horse:PlayAnimation(PlayerPedId(), animationName, itemName, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| playerPed | number | Player ped. Default `PlayerPedId()`. |
| animationHash | string | Animation name (required, hashed for you). |
| itemName | string | Item name (required, hashed for you). |
| skip | boolean | Default `true`. |

### horse:StartScenario

Starts a scenario on the horse.

**Side:** client

```lua
horse:StartScenario(scenarioName)
```

| Parameter | Type | Description |
| --- | --- | --- |
| scenarioHash | string | Scenario name (required, hashed for you). |

### horse:ClearTasks

Clears the horse's tasks.

**Side:** client

```lua
horse:ClearTasks()
```

### horse:Remove

Deletes the horse.

**Side:** client

```lua
horse:Remove()
```

## Objects

Spawn and manipulate objects. **Side:** client

### Objects:Create

Spawns an object and returns an object wrapper, or `nil` if the object could not be created.

**Side:** client

```lua
local obj = BccUtils.Objects:Create(modelhash, x, y, z, heading, networked, method)

-- Example
local obj = BccUtils.Objects:Create('p_package09', x, y, z, 0.0, true, 'standard')
```

| Parameter | Type | Description |
| --- | --- | --- |
| modelhash | string | Model name. Default `'p_package09'`. Pass the name as a string; it is hashed with `GetHashKey`. |
| x, y, z | number | World coordinates. |
| heading | number | Optional heading. |
| networked | boolean | Default `true`. |
| method | string | `'standard'` (default) places the object on the ground and freezes it. `'no_offset'` uses `CreateObjectNoOffset` with no placement. Any other value (for example `'custom'`) creates the object without placement or freezing. |

### obj:GetObj

Returns the raw object handle.

**Side:** client

```lua
local handle = obj:GetObj() -- same as obj.Obj
```

### obj:Remove

Deletes the object.

**Side:** client

```lua
obj:Remove()
```

### obj:PickupLight

Turns the pickup light on the object on or off.

**Side:** client

```lua
obj:PickupLight(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:Freeze

Freezes or unfreezes the object.

**Side:** client

```lua
obj:Freeze(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:SetHeading

Sets the object heading.

**Side:** client

```lua
obj:SetHeading(90.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| head | number | Heading. Default `0.0`. |

### obj:PlaceOnGround

Places the object on the ground properly.

**Side:** client

```lua
obj:PlaceOnGround(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:SetAsMission

Marks the object as a mission entity so the engine keeps it.

**Side:** client

```lua
obj:SetAsMission(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:SetAsNoLongerNeeded

Calls `SetModelAsNoLongerNeeded` with the object handle. To release the entity itself, use `SetEntityAsNoLongerNeeded(obj:GetObj())`.

**Side:** client

```lua
obj:SetAsNoLongerNeeded()
```

### obj:Invincible

Makes the object invincible.

**Side:** client

```lua
obj:Invincible(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:SetNotHorseJumpable

Marks the object as not jumpable by horses. `obj:SetNotJumpableByHorse(state)` does the same.

**Side:** client

```lua
obj:SetNotHorseJumpable(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:SetAutoJumpableByHorse

Marks the object as auto-jumpable by horses.

**Side:** client

```lua
obj:SetAutoJumpableByHorse(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Default `true`. |

### obj:CreateSkeleton

Creates an object skeleton and returns the native result.

**Side:** client

```lua
local result = obj:CreateSkeleton()
```

### obj:BreakAllFragmentBones

Fragment and damage helpers.

**Side:** client

```lua
obj:BreakAllFragmentBones()
obj:BreakFragmentChild(p1, p2)
obj:DamageBone(boneIndex)
obj:FixFragment()
local health = obj:GetFragmentDamageHealth(returnMax)
```

| Parameter | Type | Description |
| --- | --- | --- |
| p1 | any | Fragment child index. |
| p2 | boolean | Default `true`. |
| boneIndex | number | Bone index. Default `0`. |
| returnMax | boolean | Return the maximum health. Default `false`. |

### obj:SetLightIntensity

Light helpers.

**Side:** client

```lua
obj:SetLightIntensity(intensity)
local value = obj:GetLightIntensity()
local raw = obj:GetLightIntensityRaw()
obj:SetLightScatteringDisabled(disable)
obj:SetLightTranslucency(value)
```

| Parameter | Type | Description |
| --- | --- | --- |
| intensity | number | Default `1.0`. |
| disable | boolean | Default `true`. |
| value | number | Translucency. Default `0.0`. |

### obj:SetBurnIntensity

Burn visual helpers.

**Side:** client

```lua
obj:SetBurnIntensity(intensity)
obj:SetBurnLevel(level, affectAsh)
obj:SetBurnOpacity(opacity)
obj:SetBurnSpeed(speed, p2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| intensity | number | Default `1.0`. |
| level | number | Default `0.0`. |
| affectAsh | boolean | Default `true`. |
| opacity | number | Default `1.0`. |
| speed | number | Default `1.0`. |
| p2 | number | Defaults to `speed`. |

### obj:ResetVelocity

Physics helpers.

**Side:** client

```lua
obj:ResetVelocity()
obj:ActivatePhysicsOnUnfreeze(toggle)
obj:SetKickable(kickable)
obj:SetAllowLowLodBuoyancy(toggle)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Default `true`. |
| kickable | boolean | Default `true`. |

### obj:SetPhysicsParams

Sets object physics parameters.

**Side:** client

```lua
obj:SetPhysicsParams(weight, p2, p3, p4, p5, gravity, p7, p8, p9, p10, buoyancy)
```

| Parameter | Type | Description |
| --- | --- | --- |
| weight | number | Default `1.0`. |
| p2 to p5 | number | Default `1.0`. |
| gravity | number | Default `9.8`. |
| p7 to p10 | number | Default `0.0`. |
| buoyancy | number | Default `1.0`. |

### obj:SlideTo

Slides the object towards a position and returns the native result.

**Side:** client

```lua
local done = obj:SlideTo(toX, toY, toZ, speedX, speedY, speedZ, collision)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toX, toY, toZ | number | Target position. |
| speedX, speedY, speedZ | number | Speed per axis. Default `1.0`. |
| collision | boolean | Default `true`. |

### obj:SetPromptName

Prompt and targeting helpers.

**Side:** client

```lua
obj:SetPromptName(name)
obj:SetPromptNameFromGxt(gxtName)
obj:SetTakesDamageFromBuildings(enabled)
obj:SetTargettable(targettable)
obj:SetTargettable2(targettable)
obj:SetTargettableFocus(p1, p2)
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Prompt name. Default `''`. |
| gxtName | string | GXT entry. Default `''`. |
| enabled | boolean | Default `true`. |
| targettable | boolean | Default `true`. |
| p1, p2 | boolean | Default `true`. |

### obj:SetTintIndex

Appearance helpers.

**Side:** client

```lua
obj:SetTintIndex(idx)
obj:SetCustomTextures(txdHash, p2, p3)
obj:SetBreakScale(scale)
```

| Parameter | Type | Description |
| --- | --- | --- |
| idx | number | Tint index. Default `0`. |
| txdHash | number | Texture dictionary hash. |
| p2, p3 | any | Native parameters. |
| scale | number | Break scale. Default `1.0`. |

### obj:TrackVisibility

Visibility, carry and pickup helpers that act on the object handle.

**Side:** client

```lua
obj:TrackVisibility()
local visible = obj:IsVisible()
local portable = obj:IsPortablePickup()
obj:MakeCarriable()
obj:MarkForDeletionWhenOutOfRange()
obj:HidePickup(toggle)
obj:PreventPortablePickupCollection(p1, p2)
obj:SetPickupCollectableOnMount()
obj:SetPickupDoNotAutoPlaceOnGround()
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Default `true`. |
| p1, p2 | boolean | Default `true`. |

## Doors

Register doors with the door system and control their state. **Side:** client

### Door:Create

Adds a door to the door system and returns a door object.

**Side:** client

```lua
local door = BccUtils.Door:Create(doorHash, p1, p2, p3, threadId, p5, p6)

-- Example
local door = BccUtils.Door:Create(doorHash)
door:SetState(1) -- locked
```

| Parameter | Type | Description |
| --- | --- | --- |
| doorHash | number or string | Door hash, or a string that is hashed for you. |
| p1 | boolean | Default `true`. |
| p2 | boolean | Default `true`. |
| p3 | boolean | Default `false`. |
| threadId | number | Default is the current thread id. |
| p5 | number | Default `0`. |
| p6 | boolean | Default `true`. |

### Door:FromHash

Wraps an existing door hash without registering it. The returned table only contains `Hash`; it has no door methods.

**Side:** client

```lua
local ref = BccUtils.Door:FromHash(doorHash)
print(ref.Hash)
```

| Parameter | Type | Description |
| --- | --- | --- |
| doorHash | number or string | Door hash, or a string that is hashed for you. |

### door:GetHash

Returns the door hash.

**Side:** client

```lua
local hash = door:GetHash()
```

### door:SetState

Sets the door lock state.

**Side:** client

```lua
door:SetState(0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | number | `0` unlocked (default), `1` locked unbreakable, `2` locked breakable, `3` hold open positive, `4` hold open negative. |

### door:GetState

Returns the door lock state (`-1` invalid).

**Side:** client

```lua
local state = door:GetState()
```

### door:IsClosed

Returns whether the door is closed.

**Side:** client

```lua
local closed = door:IsClosed()
```

### door:SetOpenRatio

Sets how far the door is open.

**Side:** client

```lua
door:SetOpenRatio(1.0, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ajar | number | `-1.0` to `1.0`, `0.0` is closed. Default `0.0`. |
| forceUpdate | boolean | Default `true`. |

### door:GetOpenRatio

Returns the open ratio.

**Side:** client

```lua
local ratio = door:GetOpenRatio()
```

### door:SetAutomaticDistance

Sets the automatic open distance.

**Side:** client

```lua
door:SetAutomaticDistance(2.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| distance | number | Default `2.0`. |

### door:SetAutomaticRate

Sets the automatic open rate.

**Side:** client

```lua
door:SetAutomaticRate(1.0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| rate | number | Default `1.0`. |

### door:SetAutomaticState

Disables or enables automatic door behaviour.

**Side:** client

```lua
door:SetAutomaticState(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| disable | boolean | `true` disables automatic behaviour. Default `true`. |

### door:SetAbleToChangeOpenRatioWhileLocked

Allows the open ratio to change while the door is locked.

**Side:** client

```lua
door:SetAbleToChangeOpenRatioWhileLocked(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| allow | boolean | Default `true`. |

### door:ForceShut

Forces the door shut.

**Side:** client

```lua
door:ForceShut(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| p1 | boolean | Default `true`. |

### door:ChangeScriptOwner

Makes the current script the owner of the door.

**Side:** client

```lua
door:ChangeScriptOwner()
```

### door:IsRegisteredWithNetwork

Registration checks.

**Side:** client

```lua
door:IsRegisteredWithNetwork()
door:IsRegisteredWithOwner()
door:IsRegisteredWithSystem()
```

### door:RemoveFromSystem

Removes the door from the door system.

**Side:** client

```lua
door:RemoveFromSystem()
```

## Pickups

Create and manage pickups. Pickup and model arguments accept a hash or a string that is hashed for you. **Side:** client

### Pickup:Create

Creates a pickup and returns a pickup object.

**Side:** client

```lua
local pickup = BccUtils.Pickup:Create(pickupHash, x, y, z, flags, p5, p6, modelHash, p8, p9, p10)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickupHash | number or string | Pickup type. |
| x, y, z | number | World coordinates. |
| flags | number | Default `0`. |
| p5 | number | Default `0`. |
| p6 | boolean | Default `true`. |
| modelHash | number or string | Optional custom model. Default `0`. |
| p8 | number | Default `0`. |
| p9 | number | Default `0.0`. |
| p10 | any | Native parameter. |

### pickup:GetHandle

Basic pickup methods.

**Side:** client

```lua
local handle = pickup:GetHandle()
local exists = pickup:Exists()
local coords = pickup:GetCoords()
local object = pickup:GetObject()
local collected = pickup:IsCollected()
pickup:Remove() -- removes it if it exists
```

### pickup:HideObject

Object helpers that resolve the pickup's object first and do nothing if it has none.

**Side:** client

```lua
pickup:HideObject(toggle)
pickup:PreventPortableCollection(p1, p2)
pickup:SetCollectableOnMount()
pickup:SetDoNotAutoPlaceOnGround()
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Default `true`. |
| p1, p2 | boolean | Default `true`. |

### pickup:SetHiddenWhenUncollectable

Flag helpers. `p0` defaults to the pickup handle and `p1` to `true`.

**Side:** client

```lua
pickup:SetHiddenWhenUncollectable(p0, p1)
pickup:SetNotLootable(p0, p1)
pickup:SetParticleFxHighlight(p0, p1)
pickup:SetParticleFxSpawn(p0, p1)
pickup:SetUncollectable(p0, p1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| p0 | number | Pickup handle. Default `pickup.Handle`. |
| p1 | boolean | Default `true`. |

### pickup:SetRegenerationTime

Sets the regeneration time.

**Side:** client

```lua
pickup:SetRegenerationTime(60000)
```

| Parameter | Type | Description |
| --- | --- | --- |
| duration | number | Milliseconds. Default `60000`. |

### Pickup:CreateAmbient

Creates an ambient pickup. The returned object has `GetHandle`, `Exists`, `Remove`, `GetCoords` and `GetObject`.

**Side:** client

```lua
local pickup = BccUtils.Pickup:CreateAmbient(pickupHash, x, y, z, flags, amount, customModel, createAsScriptObject, scriptHostObject, customAmmoType, p10)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickupHash | number or string | Pickup type. |
| x, y, z | number | World coordinates. |
| flags | number | Default `0`. |
| amount | number | Default `1`. |
| customModel | number or string | Optional model. Default `0`. |
| createAsScriptObject | boolean | Default `true`. |
| scriptHostObject | boolean | Default `false`. |
| customAmmoType | number | Default `0`. |
| p10 | number | Default `0.0`. |

### Pickup:CreateRotate

Creates a rotated pickup. The returned object has `GetHandle`, `Exists`, `Remove` and `GetCoords`.

**Side:** client

```lua
local pickup = BccUtils.Pickup:CreateRotate(pickupHash, posX, posY, posZ, rotX, rotY, rotZ, flags, p8, p9, p10, modelHash, p12, p13, p14)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickupHash | number or string | Pickup type. |
| posX, posY, posZ | number | Position. |
| rotX, rotY, rotZ | number | Rotation. Default `0.0`. |
| flags | number | Default `0`. |
| p8, p9 | number | Default `0`. |
| p10 | boolean | Default `true`. |
| modelHash | number or string | Optional model. Default `0`. |
| p12 | number | Default `0`. |
| p13 | number | Default `0.0`. |
| p14 | any | Native parameter. |

### Pickup:CreatePortable

Creates a portable pickup object and returns a wrapper.

**Side:** client

```lua
local portable = BccUtils.Pickup:CreatePortable(pickupHash, x, y, z, placeOnGround, modelHash)

portable:AttachToPed(PlayerPedId())
portable:DetachFromPed()
portable:Hide(true)
portable:PreventCollection(true, true)
local object = portable:GetObject()
portable:Remove() -- deletes the object
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickupHash | number or string | Pickup type. |
| x, y, z | number | World coordinates. |
| placeOnGround | boolean | Default `true`. |
| modelHash | number or string | Optional model. Default `0`. |

### Pickup type helpers

Static helpers that take a pickup type.

**Side:** client

```lua
BccUtils.Pickup:ConvertOldTypeToNew(pickupHash)
BccUtils.Pickup:IsPickupTypeValid(pickupHash)
BccUtils.Pickup:DoesPickupOfTypeExistInArea(pickupHash, x, y, z, radius)
BccUtils.Pickup:RemoveAllOfType(pickupHash)
BccUtils.Pickup:GetAmmoTypeFromPickupType(pickupHash)
BccUtils.Pickup:GetWeaponTypeFromPickupType(pickupHash)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickupHash | number or string | Pickup type. |
| x, y, z | number | Area centre. |
| radius | number | Area radius. |

### Pickup handle helpers

Static helpers that take a raw pickup or pickup object handle.

**Side:** client

```lua
BccUtils.Pickup:DoesPickupExist(pickup)
BccUtils.Pickup:DoesPickupObjectExist(pickupObject)
BccUtils.Pickup:Remove(pickup)
BccUtils.Pickup:BlockPickupFromPlayerCollection(p0, p1)
BccUtils.Pickup:ForcePickupRegenerate(p0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pickup | number | Pickup handle. |
| pickupObject | number | Pickup object handle. |
| p0, p1 | any | Native parameters. |

### Pickup global settings

Static helpers that change pickup behaviour for the local player.

**Side:** client

```lua
BccUtils.Pickup:SetAmbientPickupLifetime(ms)
BccUtils.Pickup:SetGenerationRangeMultiplier(multiplier)
BccUtils.Pickup:SetLocalPlayerCanCollectPortablePickups(toggle)
BccUtils.Pickup:SetLocalPlayerPermittedToCollectPickupsWithModel(modelHash, toggle)
BccUtils.Pickup:SetMaxNumPortablePickupsCarriedByPlayer(modelHash, count)
BccUtils.Pickup:SetNetworkPickupUsableForPlayer(player, pickupHash, isUsable)
BccUtils.Pickup:SuppressRewardType(rewardType, suppress)
```

| Parameter | Type | Description |
| --- | --- | --- |
| ms | number | Lifetime in milliseconds. Default `60000`. |
| multiplier | number | Default `1.0`. |
| toggle | boolean | Default `true`. |
| modelHash | number or string | Model. |
| count | number | Default `1`. |
| player | number | Player id. |
| pickupHash | number or string | Pickup type. |
| isUsable | boolean | Default `true`. |
| rewardType | number | Reward type. |
| suppress | boolean | Default `true`. |

## Rayfire

Work with Rayfire map objects (scripted destruction such as blown walls and falling trees). Rayfire objects are not networked, so sync state between clients yourself. **Side:** client

### Rayfire:Create

Finds a Rayfire map object near a position and returns a wrapper.

**Side:** client

```lua
local rayfire = BccUtils.Rayfire:Create(x, y, z, radius, name)

-- Example
local coords = GetEntityCoords(PlayerPedId())
local rayfire = BccUtils.Rayfire:Create(coords.x, coords.y, coords.z, 150.0, 'des_val_sheriff')
if rayfire:Exists() then
    rayfire:SetState(6)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | Search position. |
| radius | number | Search radius. Default `5.0`. |
| name | string | Rayfire object name. Default `''`. |

### Rayfire:FromHandle

Wraps an existing Rayfire handle with the same methods.

**Side:** client

```lua
local rayfire = BccUtils.Rayfire:FromHandle(handle)
```

| Parameter | Type | Description |
| --- | --- | --- |
| handle | number | Rayfire map object handle. |

### rayfire:GetHandle

Rayfire object methods.

**Side:** client

```lua
local handle = rayfire:GetHandle()
local exists = rayfire:Exists()
local state = rayfire:GetState()
local phase = rayfire:GetAnimPhase()
```

### rayfire:SetState

Sets the Rayfire object state.

**Side:** client

```lua
rayfire:SetState(6)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | number | State. Default `0`. |

## Destruction

The original Rayfire helper. New code can use the Rayfire module above; this one is kept for existing scripts. **Side:** client

### Destruct:GetMapObject

Finds a Rayfire map object near a position and returns a destruction object.

**Side:** client

```lua
local object = BccUtils.Destruct:GetMapObject(x, y, z, radius, objectname)

-- Example
RegisterCommand('trigger', function()
    local coords = GetEntityCoords(PlayerPedId())
    local object = BccUtils.Destruct:GetMapObject(coords.x, coords.y, coords.z, 150.0, 'des_val_sheriff')

    if object:DoesExist() then
        object:resetState()
        Wait(3000)
        object:SetState(6)
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | Search position. |
| radius | number | Search radius. |
| objectname | string | Rayfire object name ([names](https://github.com/OpenIV-Team/RAGE-StringsDatabase/blob/master/RDR2/ArchiveItems/levels_2.txt)). |

The raw handle is stored in `object.rawobject`.

### object:DoesExist

Returns whether the Rayfire object exists.

**Side:** client

```lua
local exists = object:DoesExist()
```

### object:SetState

Sets the object state.

**Side:** client

```lua
object:SetState(6)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | number | State. Default `6`, which triggers most objects. |

### object:GetState

Returns the object state.

**Side:** client

```lua
local state = object:GetState()
```

### object:resetState

Resets the object (sets state `4`).

**Side:** client

```lua
object:resetState()
```

### Destruct static helpers

The same operations as static functions that take a destruction object.

**Side:** client

```lua
BccUtils.Destruct:DoesExist(object)
BccUtils.Destruct:SetState(object, state) -- state defaults to 6
BccUtils.Destruct:GetState(object)
BccUtils.Destruct:resetState(object)
```

| Parameter | Type | Description |
| --- | --- | --- |
| object | table | Object returned by `GetMapObject`. |
| state | number | State. Default `6`. |

## Render

Helpers for drawing on screen and in the world. Draw functions must be called every frame. Colors are tables with `r`, `g`, `b` and `a` fields. **Side:** client

### Render:WorldToScreen

Converts a world position to screen coordinates.

**Side:** client

```lua
local screen, onScreen = BccUtils.Render:WorldToScreen(GetEntityCoords(PlayerPedId()))
print(screen.x, screen.y, onScreen)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector3 | World position. |

Returns a `vector2` with the screen position and a boolean that is `true` when the point is on screen.

### Render:WorldToHud

Converts a world position to a HUD position (bounded to the screen).

**Side:** client

```lua
local hud = BccUtils.Render:WorldToHud(GetEntityCoords(PlayerPedId()))
print(hud.x, hud.y)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector3 | World position. |

Returns a `vector2`.

### Render:DrawSprite

Draws a texture on screen. The texture dictionary is requested on the first call and the sprite is drawn once it has loaded.

**Side:** client

```lua
BccUtils.Render:DrawSprite(pos, size, rotation, color, textureDict, textureName)

-- Example
CreateThread(function()
    while true do
        Wait(0)
        BccUtils.Render:DrawSprite(vector2(0.5, 0.5), vector2(0.05, 0.05), 0.0, { r = 255, g = 0, b = 0, a = 255 }, 'feeds', 'hud_menu_4a')
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector2 | Screen position (0.0-1.0). |
| size | vector2 | Width and height relative to the screen (0.0-1.0). |
| rotation | number | Rotation in degrees. |
| color | table | `{ r, g, b, a }`. |
| textureDict | string | Texture dictionary ([reference](https://github.com/femga/rdr3_discoveries/tree/master/useful_info_from_rpfs)). |
| textureName | string | Texture name inside the dictionary. |

### Render:DrawRectangle

Draws a rectangle on screen.

**Side:** client

```lua
BccUtils.Render:DrawRectangle(vector2(0.5, 0.5), vector2(0.2, 0.05), { r = 0, g = 0, b = 0, a = 180 })
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector2 | Centre position (0.0-1.0). |
| size | vector2 | Width and height (0.0-1.0). |
| color | table | `{ r, g, b, a }`. |

### Render:DrawMarker

Draws a marker in the world and returns the native result.

**Side:** client

```lua
BccUtils.Render:DrawMarker(type, pos, dir, rot, scale, color, bobeffect, facecamera, rotate, drawonents)

-- Example
CreateThread(function()
    while true do
        Wait(0)
        BccUtils.Render:DrawMarker(0x50638AB9, GetEntityCoords(PlayerPedId()), vector3(0.0, 0.0, 0.0), vector3(0.0, 0.0, 0.0), vector3(0.15, 0.15, 0.15), { r = 255, g = 0, b = 0, a = 255 }, false, false, false, false)
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| type | number | Marker type hash. |
| pos | vector3 | Position. |
| dir | vector3 | Direction. |
| rot | vector3 | Rotation. |
| scale | vector3 | Scale. |
| color | table | `{ r, g, b, a }`. |
| bobeffect | boolean | Bob up and down. |
| facecamera | boolean | Face the camera. |
| rotate | boolean | Rotate. |
| drawonents | boolean | Draw on entities. |

### Render:DrawText

Draws text on screen and returns the created text string.

**Side:** client

```lua
BccUtils.Render:DrawText(vector2(0.5, 0.1), 'BCC Rules!', { r = 255, g = 255, b = 255, a = 255 }, 0.5, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector2 | Screen position (0.0-1.0). |
| text | string | Text to draw. |
| color | table | `{ r, g, b, a }`. |
| scale | number | Text scale. |
| enableShadow | boolean | Draw a drop shadow. |

### Render:Draw3DText

Draws centred text at a world position.

**Side:** client

```lua
BccUtils.Render:Draw3DText(pos, text, scale, color, font, background)

-- Example
BccUtils.Render:Draw3DText(GetEntityCoords(PlayerPedId()) + vector3(0.0, 0.0, 1.0), 'Hello', 0.4, { r = 255, g = 255, b = 255, a = 255 }, 1)
```

| Parameter | Type | Description |
| --- | --- | --- |
| pos | vector3 | World position. |
| text | string | Text to draw. |
| scale | number | Text scale. Default `1`. |
| color | table | `{ r, g, b, a }` (required). |
| font | number | Font id. Default `1`. |
| background | number | Intended background color index (1-64). In 1.4.1 the value is taken from `font` instead, so a background is drawn whenever `font` is greater than `0`. |

## Buttons

Detect key presses, holds, releases and repeated presses. Buttons accept a control hash, a control name string (hashed by the native) or a Windows [virtual key code](https://learn.microsoft.com/en-us/windows/win32/inputdev/virtual-key-codes) between `0x01` and `0xFE`. Virtual key codes ignore `control` and `checkDisabled`. **Side:** client

### Button:IsKeyPressed

Returns `true` on the frame the button was pressed.

**Side:** client

```lua
if BccUtils.Button:IsKeyPressed(0, `INPUT_JUMP`, false) then end
if BccUtils.Button:IsKeyPressed(0, 0x70) then end -- F1 virtual key
```

| Parameter | Type | Description |
| --- | --- | --- |
| control | number | Control group, usually `0`. |
| button | number or string | Control hash, control name or virtual key code. |
| checkDisabled | boolean | Also check when the control is disabled. |

### Button:IsKeyDown

Returns `true` while the button is held down.

**Side:** client

```lua
local down = BccUtils.Button:IsKeyDown(0, `INPUT_JUMP`, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| control | number | Control group, usually `0`. |
| button | number or string | Control hash, control name or virtual key code. |
| checkDisabled | boolean | Also check when the control is disabled. |

### Button:IsKeyReleased

Returns `true` on the frame the button was released.

**Side:** client

```lua
local released = BccUtils.Button:IsKeyReleased(0, `INPUT_JUMP`, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| control | number | Control group, usually `0`. |
| button | number or string | Control hash, control name or virtual key code. |
| checkDisabled | boolean | Also check when the control is disabled. |

### Button:Create

Creates a button handler that tracks single, repeated and long presses and calls your callbacks.

**Side:** client

```lua
local button = BccUtils.Button:Create(control, button, checkDisabled, doublePressThreshold, holdPressThreshold, Callbacks, autoUpdate, gamepadInput)

-- Example
local animButton = BccUtils.Button:Create(0, `INPUT_GAME_MENU_TAB_LEFT_SECONDARY`, true, 300, 500, {
    OnRepeatedJustPressed = function(count) end,
    OnRepeatedJustReleased = function(count) end,
    OnHold = function(count) end,
    OnLongPressDetection = function(count)
        if count == 1 then
            print('Long press')
        end
    end,
    OnTotalRepeatedShortPresses = function(count)
        if count == 2 then
            print('Double press')
        end
    end
}, true, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| control | number | Control group, usually `0`. |
| button | number or string | Control hash, control name or virtual key code. |
| checkDisabled | boolean | Also check when the control is disabled. |
| doublePressThreshold | number | Maximum time in milliseconds between presses to count as repeated, usually 200-500. |
| holdPressThreshold | number | Time in milliseconds before a hold counts as a long press. Should be greater than `doublePressThreshold`. |
| Callbacks | table | Callback functions (see below). All are optional. |
| autoUpdate | boolean | Start an update thread automatically. |
| gamepadInput | boolean | `true` handles only gamepad input; `false` or `nil` handles keyboard and mouse. |

Callbacks, each receiving the current press count:

| Callback | When it fires |
| --- | --- |
| `OnRepeatedJustPressed` | Every press. |
| `OnRepeatedJustReleased` | Every release (count is `0` after a long press). |
| `OnHold` | Every frame while held. |
| `OnLongPressDetection` | Once when a hold passes `holdPressThreshold`. |
| `OnTotalRepeatedShortPresses` | After the repeat window closes, with the total number of short presses. `CallbackOnTotalRepeatedPress` is accepted as a legacy name. |

### button:Update

Processes input for this frame. Call it every frame when `autoUpdate` is off.

**Side:** client

```lua
CreateThread(function()
    while true do
        Wait(0)
        button:Update()
    end
end)
```

### button:StartAutoUpdate

Starts the automatic update thread if it is not running.

**Side:** client

```lua
button:StartAutoUpdate()
```

### button:StopAutoUpdate

Stops the automatic update thread. Returns `true` if it was running.

**Side:** client

```lua
local stopped = button:StopAutoUpdate()
```

### button:SetCheckDisabled

Sets whether disabled controls are also checked.

**Side:** client

```lua
button:SetCheckDisabled(true)
local checkDisabled = button:GetCheckDisabled()
```

| Parameter | Type | Description |
| --- | --- | --- |
| checkDisabled | boolean | `true` to also check disabled controls. |

## Keys

A lookup table of control hashes by key name. **Side:** shared

### Keys

Look up the control hash for a keyboard key or mouse button.

**Side:** shared

```lua
local hash = BccUtils.Keys['E'] -- 0xCEFD9220

if IsControlJustPressed(0, BccUtils.Keys['G']) then
    print('G pressed')
end
```

Available keys:

| Group | Keys |
| --- | --- |
| Letters | `A` to `Z` except `K`, `T` and `Y` |
| Numbers | `1` to `8` |
| Function | `F1`, `F4`, `F6` |
| Modifiers | `CTRL`, `TAB`, `SHIFT`, `SPACEBAR`, `ENTER`, `BACKSPACE`, `LALT`, `DEL`, `PGUP`, `PGDN` |
| Symbols | `LEFTBRACKET`, `RIGHTBRACKET` |
| Mouse | `MOUSE1`, `MOUSE2`, `MOUSE3`, `MWUP` |
| Arrows | `UP`, `DOWN`, `LEFT`, `RIGHT` |

## Map

Minimap and GPS helpers. **Side:** client

### Map.setFOW

Hides or shows the minimap fog of war.

**Side:** client

```lua
BccUtils.Map.setFOW(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | `true` hides the fog of war. |

### Map.DisplayRadar

Shows or hides the radar.

**Side:** client

```lua
BccUtils.Map.DisplayRadar(false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| toggle | boolean | Radar visibility. |

### Map.StartGps

Draws a GPS route between two points.

**Side:** client

```lua
BccUtils.Map.StartGps(GetEntityCoords(PlayerPedId()), vector3(-279.46, 802.53, 118.38))
```

| Parameter | Type | Description |
| --- | --- | --- |
| start | vector3 or table | Start point with `x`, `y`, `z`. |
| finish | vector3 or table | End point with `x`, `y`, `z`. |

### Map.StopGps

Clears the GPS route.

**Side:** client

```lua
BccUtils.Map.StopGps()
```

## Misc

Miscellaneous helpers. **Side:** client

### Misc.DrawText3D

Draws text with a dark background at a world position. Call it every frame.

**Side:** client

```lua
BccUtils.Misc.DrawText3D(x, y, z, 'your text')
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | World position. |
| text | string | Text to draw. |

### Misc.DistanceCheckEntity

Waits until an entity is within a distance of a point. Returns `true` when it is in range or `false` if the entity dies first. This call blocks the thread.

**Side:** client

```lua
local arrived = BccUtils.Misc.DistanceCheckEntity(x, y, z, PlayerPedId(), 5.0, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | Target position. |
| entity | number | Entity to watch. |
| dist | number | Distance threshold. |
| usez | boolean | Include the Z axis in the distance. |

### Misc.SetGps

Draws a GPS route from the player to a point.

**Side:** client

```lua
BccUtils.Misc.SetGps(x, y, z)
```

| Parameter | Type | Description |
| --- | --- | --- |
| x, y, z | number | Destination. |

### Misc.RemoveGps

Clears the GPS route.

**Side:** client

```lua
BccUtils.Misc.RemoveGps()
```

## Clipboard

**Side:** client

### Clip.CopyToClipboard

Copies text to the player's clipboard.

**Side:** client

```lua
BccUtils.Clip.CopyToClipboard('Copied text')
```

| Parameter | Type | Description |
| --- | --- | --- |
| text | string | Text to copy. |

## UI

**Side:** client

### UI.CreateRankBar

Creates the multiplayer rank bar and returns an object to update it. Any argument you pass is applied straight away.

**Side:** client

```lua
local rankbar = BccUtils.UI.CreateRankBar(text, header, alpha, min, max, xp, visible)

-- Example
local rankbar = BccUtils.UI.CreateRankBar('12', 'Hunting', 255, 0, 1000, 450, true)
rankbar:SetXPBarVal(600)
```

| Parameter | Type | Description |
| --- | --- | --- |
| text | string | Rank text. |
| header | string | Header text. |
| alpha | number | Header text alpha. |
| min | number | XP bar minimum. |
| max | number | XP bar maximum. |
| xp | number | XP bar value. |
| visible | boolean | Visibility. |

### rankbar setters

Update the rank bar after creation.

**Side:** client

```lua
rankbar:SetVisible(state)
rankbar:SetPrimaryText(text)
rankbar:SetHeaderText(text)
rankbar:SetPrimaryTextAlpha(alpha) -- sets the header text alpha
rankbar:SetXPBarMin(val)
rankbar:SetXPBarMax(val)
rankbar:SetXPBarVal(val)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Visibility. |
| text | string | Text. |
| alpha | number | Alpha value. |
| val | number | XP bar value. |

## Audio Player

Plays the audio of a YouTube video through the resource's NUI page. Playback is local to the client and not synced. **Side:** client

### YtAudioPlayer.PlayAudio

Starts playing a YouTube video's audio.

**Side:** client

```lua
BccUtils.YtAudioPlayer.PlayAudio(embedlink, videoid, volume, loop)

-- Example
BccUtils.YtAudioPlayer.PlayAudio('https://www.youtube.com/embed/TMeP3kI_2ng', 'TMeP3kI_2ng', 50, 0)
```

| Parameter | Type | Description |
| --- | --- | --- |
| embedlink | string | Embed URL. Stored but not used by the player; the video id is what is played. |
| videoid | string | YouTube video id. |
| volume | number | Volume 0-100. |
| loop | number | `1` to loop, `0` to play once. Must be the number `1` to loop. |

Stop any playing audio before starting new audio.

### YtAudioPlayer.StopAudio

Stops and removes the current player.

**Side:** client

```lua
BccUtils.YtAudioPlayer.StopAudio()
```

## Game Events

Listen to RDR3 game events (entity and network events) without writing your own event loop. Only events defined in `shared/data/events.lua` (119 events, for example `EVENT_ENTITY_DAMAGED` and `EVENT_PICKUP_CARRIABLE`) are reported. See [rdr3_discoveries](https://github.com/femga/rdr3_discoveries/tree/master/AI/EVENTS) for event data layouts. **Side:** client

### Events:RegisterEventListener

Registers a callback for a game event and returns a listener handle.

**Side:** client

```lua
local listener = BccUtils.Events:RegisterEventListener(eventname, callback)

-- Example
BccUtils.Events:RegisterEventListener('EVENT_PICKUP_CARRIABLE', function(args)
    print('Carrier ped:', args[1], 'Carriable entity:', args[2])
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| eventname | string | Event name. |
| callback | function | Called with a list of the event's data fields in order. |

### Events:RemoveEventListener

Removes a listener. Do this for temporary listeners to free memory.

**Side:** client

```lua
local listener = BccUtils.Events:RegisterEventListener('EVENT_PICKUP_CARRIABLE', function(args) end)
Wait(40000)
BccUtils.Events:RemoveEventListener(listener)
```

| Parameter | Type | Description |
| --- | --- | --- |
| listener | table | Value returned by `RegisterEventListener`. |

### Events:DevMode

Prints game events as they fire, for development. Output goes through the internal debug logger, so `Config.DevMode` must also be `true` in `bcc-utils/config.lua`.

**Side:** client

```lua
BccUtils.Events:DevMode(true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| state | boolean | Turn logging on or off. |
| type | string | Optional. `'entities'`, `'network'` or omitted for all. |

In 1.4.1 the `type` values map to the wrong internal slots: calling with no type logs client (entity) events only, `'network'` also enables client events, and `'entities'` has no effect.

## Print

An enhanced `print` with table printing and, on the server, ANSI color formatting. **Side:** shared

### Print

Prints any number of values. Tables are converted to readable strings. On the server, `%{...}` color tags are replaced with ANSI codes; on the client the tags are printed as written.

**Side:** shared

```lua
BccUtils.Print('%{bold}%{red}TEST', { hello = 'world' })
-- TEST { ["hello"] = world,}

BccUtils.Print('%{blue}moon over the rainbow')
BccUtils.Print('%{highlight yellow}%{navy}warning text')
```

| Parameter | Type | Description |
| --- | --- | --- |
| ... | any | Values to print. |

An unknown color tag raises an error. Available tags:

| Type | Tags |
| --- | --- |
| Format | `%{bold}`, `%{slim}`, `%{reset}` |
| Text color | `%{red}`, `%{green}`, `%{orange}`, `%{navy}`, `%{magenta}` or `%{purple}`, `%{cyan}`, `%{gray}` or `%{grey}`, `%{lightgray}` or `%{lightgrey}`, `%{peach}`, `%{lightgreen}`, `%{yellow}`, `%{blue}`, `%{pink}`, `%{babyblue}` |
| Background | `%{highlight red}`, `%{highlight green}`, `%{highlight orange}`, `%{highlight navy}`, `%{highlight magenta}`, `%{highlight cyan}`, `%{highlight gray}` or `%{highlight grey}`, `%{highlight lightgray}` or `%{highlight lightgrey}`, `%{highlight peach}`, `%{highlight lightgreen}`, `%{highlight yellow}`, `%{highlight blue}`, `%{highlight pink}`, `%{highlight babyblue}` |

## Debug

A prefixed, level-based logger that only prints while dev mode is active. Output looks like `[INFO] message [prefix]` with RedM color codes. **Side:** shared

### Debug:Create

Creates a logger.

**Side:** shared

```lua
local dbg = BccUtils.Debug:Create(prefix, devModeOverride)

-- Example
local dbg = BccUtils.Debug:Create('my-resource', Config.DevMode)
dbg:Info('Loaded', 3, 'items')
dbg:Warning('Low stock')
dbg:Error('Something failed')
dbg:Success('Saved')
```

| Parameter | Type | Description |
| --- | --- | --- |
| prefix | string | Label shown after each message. Default `'DEBUG'`. |
| devModeOverride | boolean | Optional. Turns logging on or off. When omitted, the bcc-utils `Config.DevMode` value is used, so pass your own resource's setting here. |

### Debug:Get

Alias of `Debug:Create`.

**Side:** shared

```lua
local dbg = BccUtils.Debug:Get('my-resource', true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| prefix | string | Label. Default `'DEBUG'`. |
| devModeOverride | boolean | Optional dev mode state. |

### Debug:Ensure

Fills in any missing fields and methods on an existing logger table and returns it. Non-table values are returned unchanged.

**Side:** shared

```lua
dbg = BccUtils.Debug:Ensure(dbg, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| dbg | table | Logger table to complete. |
| devModeOverride | boolean | Used only when the table has no `DevModeActive` value. |

### dbg:Info

Log methods. Each joins its arguments with spaces and prints only while `dbg.DevModeActive` is `true`. Call them with `:`.

**Side:** shared

```lua
dbg:Info(...)    -- [INFO]
dbg:Warning(...) -- [WARNING]
dbg:Error(...)   -- [ERROR]
dbg:Success(...) -- [SUCCESS]
```

| Parameter | Type | Description |
| --- | --- | --- |
| ... | any | Values to log. |

### dbg:Enable

Turns logging on or off at runtime.

**Side:** shared

```lua
dbg:Enable()
dbg:Disable()
```

## Helpers

Small general helpers. **Side:** shared

### Helpers.CheckVar

Returns `val`, or `def` when `val` is `nil`. When `def` is a boolean, a non-boolean `val` also returns `def`.

**Side:** shared

```lua
local enabled = BccUtils.Helpers.CheckVar(options.enabled, true)
```

| Parameter | Type | Description |
| --- | --- | --- |
| val | any | Value to check. |
| def | any | Default value. |

### Helpers.IsOnServer

Returns `true` on the server and `false` on the client.

**Side:** shared

```lua
if BccUtils.Helpers.IsOnServer() then end
```

### Helpers.StringChain

Passes a value through a chain of functions. Non-function arguments replace the current value; function arguments are called with the current value.

**Side:** shared

```lua
local result = BccUtils.Helpers.StringChain('hello', string.upper, function(s) return s .. '!' end)
-- HELLO!
```

| Parameter | Type | Description |
| --- | --- | --- |
| ... | any or function | Starting value followed by functions. |

## General

**Side:** shared

### General:CreateClass

Builds a class-like table with its own `self`. Your function receives a `setup` function used to set the initial fields, and returns a table of methods to add.

**Side:** shared

```lua
local myClass = BccUtils.General:CreateClass(function(setup)
    setup({
        message = 'Initial Text'
    })

    return {
        ChangeText = function(self, t)
            self.message = t
        end,
        GetText = function(self)
            return self.message
        end
    }
end)

print(myClass:GetText()) -- Initial Text
myClass:ChangeText('HELLO WORLD!')
print(myClass:GetText()) -- HELLO WORLD!
```

| Parameter | Type | Description |
| --- | --- | --- |
| create | function | Receives `setup(vars)`; returns a table of methods. |

Returns the fields table passed to `setup` with the methods added to it.

## Math

**Side:** shared

### Math.GetDistanceBetween

Returns the distance between two vectors.

**Side:** shared

```lua
local dist = BccUtils.Math.GetDistanceBetween(vector3(0, 0, 0), GetEntityCoords(PlayerPedId()))
```

| Parameter | Type | Description |
| --- | --- | --- |
| first | vector3 | First point. |
| second | vector3 | Second point. |

### Math:instanced

Returns an instance with `GetRandomInt`, which returns a random integer from 1 to 2000 that is not a key in `inst.usedInts`. Values are not recorded automatically; add them to `usedInts` yourself to avoid repeats.

**Side:** shared

```lua
local inst = BccUtils.Math:instanced()
local id = inst:GetRandomInt()
inst.usedInts[id] = true
```

## DataView

A binary buffer helper for natives that write structured data into memory (for example event data or weapon info). Offsets are zero-based and values are little-endian unless you pass `true` for `endian`. **Side:** shared

### DataView.ArrayBuffer

Creates a zero-filled buffer of a given size in bytes.

**Side:** shared

```lua
local view = BccUtils.DataView.ArrayBuffer(512)

if Citizen.InvokeNative(0x79923CD21BECE14E, 1, view:Buffer(), Citizen.ReturnResultAnyway()) then
    local dlc = {
        validCheck = view:GetInt64(0),
        weaponHash = view:GetInt32(8),
        nameLabel = view:GetFixedString(56, 64),
    }
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| length | number | Size in bytes. |

### DataView.Wrap

Wraps an existing string as a buffer.

**Side:** shared

```lua
local view = BccUtils.DataView.Wrap(blob)
```

| Parameter | Type | Description |
| --- | --- | --- |
| blob | string | Data to wrap. |

### view:Buffer

Buffer information and sub views.

**Side:** shared

```lua
local blob = view:Buffer()      -- pass this to natives
local length = view:ByteLength()
local offset = view:ByteOffset()
local sub = view:SubView(offset) -- shares the same buffer
```

### view:Get and view:Set

Typed getters and setters. Replace `<Type>` with `Int8`, `Uint8`, `Int16`, `Uint16`, `Int32`, `Uint32`, `Int64`, `Uint64`, `LuaInt`, `UluaInt`, `LuaNum`, `Float32`, `Float64` or `String`. Getters return `nil` when out of bounds.

**Side:** shared

```lua
local value = view:Get<Type>(offset, endian)
view:Set<Type>(offset, value, endian)

-- Example
view:SetInt32(0, 42)
print(view:GetInt32(0)) -- 42
```

| Parameter | Type | Description |
| --- | --- | --- |
| offset | number | Zero-based byte offset. |
| value | any | Value to write. |
| endian | boolean | Optional. `true` for big-endian. |

### view:GetFixed and view:SetFixed

Fixed-length getters and setters for `String`, `Int` and `Uint`. In 1.4.1 all three read and write the raw bytes as a string.

**Side:** shared

```lua
local label = view:GetFixedString(offset, typelen, endian)
view:SetFixedString(offset, typelen, value, endian)
```

| Parameter | Type | Description |
| --- | --- | --- |
| offset | number | Zero-based byte offset. |
| typelen | number | Length in bytes. |
| value | string | Value to write. |
| endian | boolean | Optional. `true` for big-endian. |

### DataView.BigInt

Converts a value to a 64-bit integer through an Int64 round trip.

**Side:** shared

```lua
local n = BccUtils.DataView.BigInt(value)
```

| Parameter | Type | Description |
| --- | --- | --- |
| text | number | Value to convert. |

## RPC

Remote procedure calls between client and server with callbacks or `await`-style results. Procedure names are shared by every resource that uses bcc-utils, so prefix them with your resource name. **Side:** shared

### RPC:Register

Registers a procedure that the other side can call.

**Side:** shared

```lua
BccUtils.RPC:Register(name, handler)

-- Server example
BccUtils.RPC:Register('my-resource:getMoney', function(params, res, src)
    res(100, 'dollars')
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Procedure name. |
| handler | function | Called as `handler(params, res, source)`. Call `res(...)` to reply, or return up to four values. Use one or the other, not both. |

Errors thrown inside a handler are caught and printed with the procedure name, source, params and a traceback.

### RPC:CallAsync

Calls a procedure and waits for the reply. Returns the values passed to `res`.

**Side:** shared

```lua
local value1, value2 = BccUtils.RPC:CallAsync(name, params, source)

-- Client example
local amount, unit = BccUtils.RPC:CallAsync('my-resource:getMoney', {})

-- Server example (call a client)
local result = BccUtils.RPC:CallAsync('my-resource:getClientData', {}, playerId)
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Procedure name. |
| params | any | Parameters. Default `{}`. |
| source | number | Server only. Target player. |

### RPC:Call

Calls a procedure with a callback.

**Side:** shared

```lua
BccUtils.RPC:Call('my-resource:getMoney', {}, function(amount, unit)
    print(amount, unit)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Procedure name. |
| params | any | Parameters. Default `{}`. |
| callback | function | Called with the reply values. |
| source | number | Server only. Target player. |

### RPC:Notify

Calls a procedure without expecting a reply.

**Side:** shared

```lua
BccUtils.RPC:Notify('my-resource:log', { message = 'hello' })
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Procedure name. |
| params | any | Parameters. Default `{}`. |
| source | number | Server only. Target player. Omit to send to all clients. |

## Net Events

Compressed net events. Each argument is JSON encoded and deflate compressed before it is sent and decompressed on arrival, and the same functions work on client and server. **Side:** shared

### NetEvents:RegisterNetEvent

Registers a handler for a compressed net event.

**Side:** shared

```lua
BccUtils.NetEvents:RegisterNetEvent('my-resource:doSomething', function(data)
    print('Received: ' .. json.encode(data))
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| eventName | string | Event name. |
| callback | function | Called with the decompressed arguments. The sender's server id is not passed. |

### NetEvents:TriggerNetEvent

Triggers a compressed net event on the other side.

**Side:** shared

```lua
-- Server to one client (or -1 for all)
BccUtils.NetEvents:TriggerNetEvent('my-resource:doSomething', playerId, { text = 'World' })

-- Client to server (targetSource is ignored)
BccUtils.NetEvents:TriggerNetEvent('my-resource:doSomething', nil, { text = 'World' })
```

| Parameter | Type | Description |
| --- | --- | --- |
| eventName | string | Event name. |
| targetSource | number | Server only. Target player, default `-1` (all). Ignored on the client. |
| ... | any | Arguments. |

## Commands

**Side:** shared

### Command.Register

Registers a command and adds a chat suggestion for it.

**Side:** shared

```lua
BccUtils.Command.Register('heal', 'Heal yourself', function(source, args, rawCommand)
    print('healed')
end, {
    { name = 'amount', help = 'Amount to heal' }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| command | string | Command name without `/`. |
| suggestion | string | Help text for the chat suggestion. |
| callback | function | Command handler, called as `callback(source, args, rawCommand)`. |
| params | table | Optional chat suggestion parameters (`{ name, help }` entries). |

The suggestion is added with a local `chat:addSuggestion` event, so it only shows when the command is registered on the client.

## Compression

Pure Lua compression through [LibDeflate](https://github.com/SafeteeWoW/LibDeflate) 1.0.2. Supports raw DEFLATE ([RFC 1951](https://tools.ietf.org/html/rfc1951)) and zlib ([RFC 1950](https://tools.ietf.org/html/rfc1950)). All functions use `:`. **Side:** shared

### Compression:CompressDeflate

Compresses a string with raw DEFLATE. Returns the compressed string and the number of padding bits.

**Side:** shared

```lua
local compressed = BccUtils.Compression:CompressDeflate('Hello World')
local fast = BccUtils.Compression:CompressDeflate('Hello World', { level = 1 })
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Data to compress. |
| configs | table | Optional. `level` 0-9 and `strategy` `'fixed'`, `'huffman_only'` or `'dynamic'`. |

### Compression:DecompressDeflate

Decompresses raw DEFLATE data. Returns the data, or `nil` on failure, plus the number of unprocessed bytes.

**Side:** shared

```lua
local data = BccUtils.Compression:DecompressDeflate(compressed)
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Compressed data. |

### Compression:CompressZlib

Compresses and decompresses using the zlib format (DEFLATE with a header and checksum).

**Side:** shared

```lua
local compressed = BccUtils.Compression:CompressZlib(str, configs)
local data = BccUtils.Compression:DecompressZlib(compressed)
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Data to compress. |
| configs | table | Optional. Same as `CompressDeflate`. |

### Compression:CreateDictionary

Creates a preset dictionary for the `WithDict` functions. Better ratios for small strings that share common content.

**Side:** shared

```lua
local dictStr = 'common words used often'
local dict = BccUtils.Compression:CreateDictionary(dictStr, #dictStr, BccUtils.Compression:Adler32(dictStr))

local compressed = BccUtils.Compression:CompressDeflateWithDict(str, dict, configs)
local data = BccUtils.Compression:DecompressDeflateWithDict(compressed, dict)
-- zlib equivalents: CompressZlibWithDict / DecompressZlibWithDict
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Dictionary content (1 to 32768 bytes). |
| strlen | number | Length of `str`, used to verify it. |
| adler32 | number | Adler-32 checksum of `str`, used to verify it. |

### Compression:Adler32

Returns the Adler-32 checksum of a string.

**Side:** shared

```lua
local checksum = BccUtils.Compression:Adler32('Hello World')
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Input string. |

### Compression:EncodeForPrint

Encodes compressed (binary) data into printable characters so it can be shown or copied, and decodes it back. The encoded string is about 25% larger. `DecodeForPrint` trims leading and trailing control and space characters first.

**Side:** shared

```lua
local printable = BccUtils.Compression:EncodeForPrint(compressed)
print(printable)

local restored = BccUtils.Compression:DecodeForPrint(printable)
local data = BccUtils.Compression:DecompressDeflate(restored)
```

| Parameter | Type | Description |
| --- | --- | --- |
| str | string | Data to encode or decode. |

LibDeflate also exposes `CreateCodec`, `EncodeForWoWAddonChannel`, `DecodeForWoWAddonChannel`, `EncodeForWoWChatChannel` and `DecodeForWoWChatChannel`, which come from the original library.

## Crypt

Base64, RC4 and hashing (MD5, SHA-1, SHA-2, SHA-3, BLAKE2 and BLAKE3). Hashing is provided by [pure_lua_SHA](https://github.com/Egor-Skriptunoff/pure_lua_SHA). **Side:** shared

### Crypt.base64.decrypt

Decodes a Base64 string.

**Side:** shared

```lua
local text = BccUtils.Crypt.base64.decrypt('aGVsbG8gd29ybGQ=') -- hello world
```

| Parameter | Type | Description |
| --- | --- | --- |
| data | string | Base64 text. |

### Crypt.base64.encrypt

Intended to encode a string as Base64. In 1.4.1 this function raises an error; use `Crypt.sha.bin_to_base64` to encode instead.

**Side:** shared

```lua
local encoded = BccUtils.Crypt.sha.bin_to_base64('hello world') -- aGVsbG8gd29ybGQ=
```

| Parameter | Type | Description |
| --- | --- | --- |
| data | string | Text to encode. |

### Crypt.rc4.crypt

Encrypts or decrypts with RC4. The same call does both, because RC4 is symmetric. The output is binary, so encode it before printing or storing it as text.

**Side:** shared

```lua
local key = 'thisisakey'
local encrypted = BccUtils.Crypt.rc4.crypt(key, 'secret message')
print(BccUtils.Crypt.sha.bin_to_hex(encrypted))

local decrypted = BccUtils.Crypt.rc4.crypt(key, encrypted) -- secret message
```

| Parameter | Type | Description |
| --- | --- | --- |
| key | string | Key. |
| input | string | Data to encrypt or decrypt. |

In 1.4.1 inputs longer than 255 bytes raise an error.

### Crypt.sha hash functions

Hash a string. Each returns the digest as a lowercase hex string.

**Side:** shared

```lua
local hash = BccUtils.Crypt.sha.sha256('hello world')

BccUtils.Crypt.sha.md5(message)
BccUtils.Crypt.sha.sha1(message)
BccUtils.Crypt.sha.sha224(message)
BccUtils.Crypt.sha.sha256(message)
BccUtils.Crypt.sha.sha384(message)
BccUtils.Crypt.sha.sha512(message)
BccUtils.Crypt.sha.sha512_224(message)
BccUtils.Crypt.sha.sha512_256(message)
BccUtils.Crypt.sha.sha3_224(message)
BccUtils.Crypt.sha.sha3_256(message)
BccUtils.Crypt.sha.sha3_384(message)
BccUtils.Crypt.sha.sha3_512(message)
BccUtils.Crypt.sha.shake128(digest_size_in_bytes, message)
BccUtils.Crypt.sha.shake256(digest_size_in_bytes, message)
```

| Parameter | Type | Description |
| --- | --- | --- |
| message | string | Data to hash. |
| digest_size_in_bytes | number | Output size for SHAKE functions. |

### Crypt.sha.hmac

Computes an HMAC with any of the hash functions above except SHAKE and BLAKE.

**Side:** shared

```lua
local mac = BccUtils.Crypt.sha.hmac(BccUtils.Crypt.sha.sha256, 'key', 'message')
```

| Parameter | Type | Description |
| --- | --- | --- |
| hash_func | function | A hash function from `Crypt.sha`. |
| key | string | Secret key. |
| message | string | Data to sign. |

### Crypt.sha BLAKE functions

BLAKE2 and BLAKE3 hashing. `key` and `salt` are optional.

**Side:** shared

```lua
BccUtils.Crypt.sha.blake2b(message, key, salt, digest_size_in_bytes)   -- alias: blake2, blake2b_512
BccUtils.Crypt.sha.blake2s(message, key, salt, digest_size_in_bytes)   -- alias: blake2s_256
BccUtils.Crypt.sha.blake2bp(message, key, salt, digest_size_in_bytes)
BccUtils.Crypt.sha.blake2sp(message, key, salt, digest_size_in_bytes)
BccUtils.Crypt.sha.blake2xb(digest_size_in_bytes, message, key, salt)
BccUtils.Crypt.sha.blake2xs(digest_size_in_bytes, message, key, salt)
BccUtils.Crypt.sha.blake2b_160(message, key, salt)
BccUtils.Crypt.sha.blake2b_256(message, key, salt)
BccUtils.Crypt.sha.blake2b_384(message, key, salt)
BccUtils.Crypt.sha.blake2s_128(message, key, salt)
BccUtils.Crypt.sha.blake2s_160(message, key, salt)
BccUtils.Crypt.sha.blake2s_224(message, key, salt)
BccUtils.Crypt.sha.blake3(message, key, digest_size_in_bytes)
BccUtils.Crypt.sha.blake3_derive_key(key_material, context_string, derived_key_size_in_bytes)
```

| Parameter | Type | Description |
| --- | --- | --- |
| message | string | Data to hash. |
| key | string | Optional key. |
| salt | string | Optional salt. |
| digest_size_in_bytes | number | Optional output size. |
| key_material | string | Input key material for `blake3_derive_key`. |
| context_string | string | Context for `blake3_derive_key`. |
| derived_key_size_in_bytes | number | Output size for `blake3_derive_key`. |

### Crypt.sha conversion helpers

Convert between binary, hex and Base64 strings.

**Side:** shared

```lua
local hex = BccUtils.Crypt.sha.bin_to_hex(binary)       -- alias: bin2hex
local bin = BccUtils.Crypt.sha.hex_to_bin(hex)          -- alias: hex2bin
local b64 = BccUtils.Crypt.sha.bin_to_base64(binary)    -- alias: bin2base64
local raw = BccUtils.Crypt.sha.base64_to_bin(b64)       -- alias: base642bin
```

| Parameter | Type | Description |
| --- | --- | --- |
| binary | string | Binary string. |
| hex | string | Hex string. |
| b64 | string | Base64 string. |

## UUID

**Side:** shared

### UUID

Returns a random version 4 UUID string.

**Side:** shared

```lua
local id = BccUtils.UUID()
print(id) -- e.g. 3f2a9c1e-7b4d-4e2a-9f10-6c8d2b1a0e57
```

The generator reseeds the random number generator from the current time (in seconds) on every call, so calls made within the same second return the same UUID. Do not rely on it for unique ids generated in quick succession.

## Discord

Send messages to [Discord webhooks](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks). Uses `PerformHttpRequest`, so call it from the server. **Side:** server

### Discord.sendMessage

Sends a single webhook message.

**Side:** server

```lua
BccUtils.Discord.sendMessage(webhookurl, webhookname, webhookavatar, name, description, embeds)

-- Example
BccUtils.Discord.sendMessage('https://discord.com/api/webhooks/...', 'My Script', 'https://example.com/avatar.png', 'user123', 'this user is awesome')
```

| Parameter | Type | Description |
| --- | --- | --- |
| webhookurl | string | Webhook URL. |
| webhookname | string | Username shown for the webhook. |
| webhookavatar | string | Avatar URL. |
| name | string | Embed title. |
| description | string | Embed description. |
| embeds | table | Optional list of custom [embeds](https://birdie0.github.io/discord-webhooks-guide/discord_webhook.html). When given, `name` and `description` are ignored. |

Without `embeds`, a single embed with color `11342935` is sent.

### Discord.setup

Creates a reusable webhook instance.

**Side:** server

```lua
local discord = BccUtils.Discord.setup(webhookurl, webhookname, webhookavatar)
```

| Parameter | Type | Description |
| --- | --- | --- |
| webhookurl | string | Webhook URL. |
| webhookname | string | Username shown for the webhook. |
| webhookavatar | string | Avatar URL. |

### discord:sendMessage

Sends a message through the instance.

**Side:** server

```lua
discord:sendMessage('user123', 'this user is awesome')

discord:sendMessage('user789', 'ignored when embeds are given', {
    { color = 11342935, title = 'Embed Item 1', description = 'First item' },
    { color = 11342935, title = 'Embed Item 2', description = 'Second item' }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| name | string | Embed title. |
| description | string | Embed description. |
| embeds | table | Optional list of custom embeds. |

## Database

**Side:** server

### Database.SafeQuery

Runs an oxmysql query after rejecting any query string that contains a single or double quote. Pass values through `queryParams` placeholders instead of putting them in the string.

**Side:** server

```lua
BccUtils.Database.SafeQuery(query, queryParams, async, callback)

-- Example
BccUtils.Database.SafeQuery('SELECT * FROM characters WHERE identifier = ?', { identifier }, true, function(result)
    print(#result)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| query | string | SQL with `?` placeholders. Rejected (and printed) if it contains `'` or `"`. |
| queryParams | table | Placeholder values. |
| async | boolean | `true` waits for the result with `MySQL.query.await` and then calls `callback` in the same thread. `false` or `nil` uses `exports.oxmysql:execute` and calls `callback` when it completes. |
| callback | function | Optional. Called with the query result. |

## Files

Read and write files inside a resource. The server API key is `file` (lowercase), or use `exports['bcc-utils']:file()`. **Side:** server

> In 1.4.1 these functions call helpers (`IsEmpty`, `CheckMode`) that are not defined in the resource, so every call raises an error until that is fixed upstream. Use `LoadResourceFile` and `SaveResourceFile` directly in the meantime.

### file:Open

Opens a file in a resource and returns a file object.

**Side:** server

```lua
local f = BccUtils.file:Open(GetCurrentResourceName(), 'data.json')
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource name. |
| filepath | string | Path inside the resource. |

### f:Read

Reads the file. In table mode the content is JSON decoded.

**Side:** server

```lua
local content = f:Read(mode)
```

| Parameter | Type | Description |
| --- | --- | --- |
| mode | string | Optional read mode (table mode decodes JSON). |

### f:Save

Overwrites the file. In table mode the content is JSON encoded first.

**Side:** server

```lua
f:Save(content, mode, dataLength)
```

| Parameter | Type | Description |
| --- | --- | --- |
| content | string or table | Data to write. |
| mode | string | Optional save mode (table mode encodes JSON). |
| dataLength | number | Passed to `SaveResourceFile` as the data length. |

### f:Update

Appends to the file. In table mode the file is decoded as a JSON array, `content` is appended as a new item and the array is saved back.

**Side:** server

```lua
f:Update(content, mode, dataLength)
```

| Parameter | Type | Description |
| --- | --- | --- |
| content | any | Data to append. |
| mode | string | Optional mode (table mode treats the file as a JSON array). |
| dataLength | number | Passed to `SaveResourceFile` as the data length. |

### file:Load

One-call shortcuts that open the file and run a single operation. Convenient for prototyping but slower than keeping a file object.

**Side:** server

```lua
local content = BccUtils.file:Load(resourcename, filepath, mode)
BccUtils.file:Save(resourcename, filepath, content, mode)
BccUtils.file:Update(resourcename, filepath, content, mode)
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource name. |
| filepath | string | Path inside the resource. |
| content | any | Data to write or append. |
| mode | string | Optional mode. |

## Instances

Put players into routing buckets. The server API key is `instance` (lowercase), or use `exports['bcc-utils']:instance()`. Functions use `.` syntax. **Side:** server

### instance.create

Adds a player to an instance (routing bucket), removing them from any other instance first, and returns the instance id.

**Side:** server

```lua
local id = BccUtils.instance.create(id, playerId)

-- Example
local id = BccUtils.instance.create(42, source)
```

| Parameter | Type | Description |
| --- | --- | --- |
| id | number | Instance id. When `nil`, a random id from 1 to 2000 is generated. |
| tsrc | number | Player server id. Defaults to `source`. |

The player's client receives the `Feather:Instance:Created` event with the id.

### instance.leave

Removes a player from an instance and puts them back in bucket `0`.

**Side:** server

```lua
BccUtils.instance.leave(id, playerId)
```

| Parameter | Type | Description |
| --- | --- | --- |
| id | number | Instance id. |
| tsrc | number | Player server id. Defaults to `source`. |

The player's client receives the `Feather:Instance:Leave` event with `0`.

### instance.getInstancedCharacters

Returns the table of players registered in an instance, or an empty table if it does not exist.

**Side:** server

```lua
local players = BccUtils.instance.getInstancedCharacters(42)
```

| Parameter | Type | Description |
| --- | --- | --- |
| id | number | Instance id. |

### Instance RPC procedures

The server registers RPC procedures so clients can manage their own instance.

**Side:** client (calls the server)

```lua
local id = BccUtils.RPC:CallAsync('CreateInstance', { id = 42 })
BccUtils.RPC:CallAsync('LeaveInstance', { id = id })
```

| Procedure | Params | Reply |
| --- | --- | --- |
| `CreateInstance` | `{ id = number }` (optional id) | Instance id. |
| `LeaveInstance` | `{ id = number }` | Nothing. |
| `GetInstancedCharacters` | none | Intended to return the caller's instance players; in 1.4.1 it errors because it reads `player.id` from a number. |

## Versioner

Check a resource's version against GitHub and print the result in the server console. **Side:** server

### Versioner.checkRelease

Compares the resource's `version` metadata with the latest GitHub release tag. Results are cached for two hours in `bcc-utils/server/cache/version.json`.

**Side:** server

```lua
BccUtils.Versioner.checkRelease(GetCurrentResourceName(), 'https://github.com/BryceCanyonCounty/my-resource')
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource name. Its `version` metadata is read from the manifest. |
| repo | string | GitHub repository URL. |

Tag releases with the bare version number. `1.0.0` is correct; `v1.0.0` is not, because versions are compared as strings.

### Versioner.checkFile

Compares the resource's `version` metadata with a `version` file on the repository's `main` branch.

**Side:** server

```lua
BccUtils.Versioner.checkFile(GetCurrentResourceName(), 'https://github.com/BryceCanyonCounty/my-resource')
```

| Parameter | Type | Description |
| --- | --- | --- |
| resourcename | string | Resource name. Its `version` metadata is read from the manifest. |
| repo | string | GitHub repository URL. |

Create a `version` file in the repository root with the newest version first. The first `<x.y.z>` tag is treated as the latest version, and the lines above your current version are printed as the changelog.

| `version` file contents |
| --- |
| `<1.3.0>` |
| `- More awesome updates` |
| `<1.1.0>` |
| `- Some awesome updates` |
| `<1.0.0>` |
| `- My first update` |

### Automatic manifest checks

On start, bcc-utils checks every resource whose folder name starts with `bcc-` and that opts in through its `fxmanifest.lua`. No code is needed.

**Side:** server

```lua
-- fxmanifest.lua of your resource
name 'bcc-myresource'               -- must match the resource folder name
version '1.0.0'
github_version_check 'true'
github_link 'https://github.com/BryceCanyonCounty/bcc-myresource'
github_version_type 'release'        -- 'release' (default) or 'file'
github_ui_check 'true'               -- optional: warn if ui/index.html is missing
```

| Metadata | Description |
| --- | --- |
| `github_version_check` | `'true'` to enable the check. |
| `github_link` | Repository URL. |
| `github_version_type` | `'release'` uses `checkRelease`; `'file'` uses `checkFile`. Default `'release'`. |
| `github_ui_check` | `'true'` prints a download warning when `ui/index.html` is missing (for example when the source zip was downloaded instead of the release zip). |
| `name` | Used as the resource name for the check, so it must match the folder name. |
