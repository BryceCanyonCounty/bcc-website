---
title: BCC Minigames
description: A standalone client-side API that lets any RedM resource launch NUI minigames such as lockpicking, skill checks, rock paper scissors, hammering, cow milking and 3D dice rolls.
version: 1.0.8
repo: https://github.com/BryceCanyonCounty/bcc-minigames
---

BCC Minigames is a standalone resource that exposes a small client-side API for running NUI minigames from your own scripts. You start a game with a config table and receive the outcome in a callback. It has no framework dependency.

Included games:

| Game id | Game |
| --- | --- |
| `lockpick` | Rotate a lockpick to find one or more hidden positions |
| `skillcheck` | Press a key while a rotating bar is inside a target zone |
| `rps` | Rock paper scissors against the computer |
| `hammertime` | Hammer every nail into a board |
| `cowmilker` | Hold the mouse to milk a cow before the timer runs out |
| `diceroller` | 3D physics dice roller |

## Installation

1. Download `bcc-minigames.zip` from the [latest release](https://github.com/BryceCanyonCounty/bcc-minigames/releases/latest). The release contains the built UI; a plain source download does not, and the server console will print `INCORRECT DOWNLOAD!` if `ui/index.html` is missing.
2. Create the folder `resources/bcc-minigames` and extract the zip contents into it. The folder must be named `bcc-minigames`, because other resources call `exports['bcc-minigames']`.
3. Add `ensure bcc-minigames` to your `server.cfg`, above any resource that uses it.
4. Restart your server.

## Getting the API

### initiate

Returns the minigame API table with the functions `Start`, `Stop` and `Trigger`.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()
```

The returned functions do not take `self`, so call them with a dot (`MiniGame.Start(...)`), not a colon. The function names are capitalised; the lowercase `MiniGame.start` used in older examples no longer exists.

## Controlling Games

### Start

Starts a minigame and registers the callback that receives its result.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('skillcheck', { focus = true }, function(result)
    print('Passed?', result.passed)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| minigame | string | Game id: `lockpick`, `skillcheck`, `rps`, `hammertime`, `cowmilker` or `diceroller` |
| config | table | Game settings. Every game accepts `focus` and `cursor` (see below); the other fields are listed per game. Optional |
| callback | function | Called with a result table when the game finishes. The fields depend on the game |

Shared config fields:

| Field | Type | Description |
| --- | --- | --- |
| focus | boolean | Give the minigame NUI focus. Defaults to `true` when `cursor` is set and `focus` is omitted |
| cursor | boolean | Show the mouse cursor. Defaults to `false` |

NUI focus is only changed when `focus` or `cursor` is present in the config. If either is present, focus is released automatically when the result arrives (for `diceroller`, when a roll completes). Only one game runs at a time: calling `Start` again replaces the running game, and the previous callback is never called.

### Stop

Ends the running game without calling its callback, clears any dice and releases NUI focus.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('hammertime', { focus = true, cursor = true, nails = 20 }, function(result)
    print('Finished the board')
end)

-- Give up after 30 seconds
SetTimeout(30000, function()
    MiniGame.Stop()
end)
```

`Stop` takes no arguments. It always calls `SetNuiFocus(false, false)`.

### Trigger

Sends an extra action to a running game. Only the `diceroller` game handles actions.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Trigger('diceroller', {
    type = 'add',
    options = { notation = '1d6' }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| minigame | string | Must be `diceroller`; other games ignore triggers |
| config | table | `type` is the action (`roll`, `add`, `remove`, `reroll` or `clear`) and `options` holds its arguments. See [Dice Roller](#dice-roller) |

Results produced by triggered actions are delivered to the callback of the current `diceroller` game started with `Start`. If no dice game was started, the actions still run but nothing is reported back.

## Games

### Lockpick

Move the mouse to rotate the pick and click when it is in the right position. Each stage is one position; clear every stage to unlock.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('lockpick', {
    focus = true,
    cursor = true,     -- required, the game is played with the mouse
    maxattempts = 3,
    threshold = 10,
    hintdelay = 500,
    stages = {
        { deg = 25 },
        { deg = 180 },
        { deg = 300 }
    }
}, function(result)
    print('Unlocked?', result.unlocked)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| maxattempts | number | Missed clicks allowed per stage; the miss that reaches this number ends the game. Default `3` |
| threshold | number | Degrees either side of the target that count as a hit. Bigger is easier. Default `10` |
| hintdelay | number | Milliseconds the pick must stay in the zone before the lock shakes as a hint. Default `500` |
| stages | table | List of `{ deg = number }` targets, 0 to 360. 0 points right and the angle grows clockwise (90 is down, 270 is up) |

Result: `{ unlocked = boolean }`. If `stages` is empty or missing the game ends straight away with `unlocked = false`. Clicks are limited to one per second, and the miss counter resets when a stage is cleared.

### Skill Check

A bar orbits a circle; press the shown key while it is inside the green zone.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('skillcheck', {
    focus = true,          -- required, key presses are read by the NUI
    cursor = false,
    maxattempts = 3,
    type = 'bar',
    userandomkey = false,
    keytopress = 'B',
    keycode = 66,
    speed = 20,
    strict = false
}, function(result)
    print('Passed?', result.passed)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| maxattempts | number | Misses allowed; the miss that reaches this number fails the check. Default `3` |
| type | string | `bar` (a short moving segment) or `trailing` (a bar that grows from the top). Default `bar` |
| userandomkey | boolean | Pick a random key (A to Z or 0 to 9) for each attempt. Default `true` |
| keytopress | string | Key shown to the player when `userandomkey` is `false`. Only used if `keycode` is also set. Default `B` |
| keycode | number | JavaScript `keyCode` that matches `keytopress` (for example `66` for B). Only used if `keytopress` is also set |
| speed | number | Milliseconds between animation ticks. Lower is faster; at `20` one lap takes about 6.6 seconds. Default `20` |
| strict | boolean | When `true`, each lap that ends without a successful press counts as a miss. Default `false` |

Result: `{ passed = boolean }`. The target zone is placed at random each time the game starts.

### Rock Paper Scissors

The player picks rock, paper or scissors against a random computer choice.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('rps', {
    focus = true,
    cursor = true,      -- required, choices are clicked
    allowretry = false
}, function(result)
    print('Result:', result.result)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| allowretry | boolean | Show a Retry button after the round. Pressing it within the 2 second result delay discards that round. Default `false` |

Result: `{ result = 'win' | 'lose' | 'tie' }`, sent 2 seconds after the player chooses.

### Hammer Time

Click every nail on a wooden board to hammer it in.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('hammertime', {
    focus = true,
    cursor = true,      -- required
    nails = 15,
    type = 'dark-wood'
}, function(result)
    print('Done!', result.result)
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| nails | number | Number of nails to hammer. Clamped to 1 to 320. Default `10` |
| type | string | Board texture: `light-wood`, `medium-wood` or `dark-wood`. Default `light-wood` |

Result: `{ result = true }`. The game has no fail state or time limit and only reports when every nail is down; use `MiniGame.Stop()` if you need a timeout.

### Cow Milker

Hold the left mouse button on the udder to milk until the timer runs out.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

MiniGame.Start('cowmilker', {
    focus = true,
    cursor = true,      -- required
    timer = 30,
    minMilkPerSqueez = 0.1,
    maxMilkPerSqueez = 0.4
}, function(result)
    print(('Collected %.2f liters'):format(result.collected))
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| timer | number | Game length in seconds. Default `30` |
| minMilkPerSqueez | number | Lower bound of the milk cap for one squeeze, in liters. Default `0.1` |
| maxMilkPerSqueez | number | Upper bound of the milk cap for one squeeze, in liters. Default `0.4` |

Result: `{ collected = number }`, the liters collected as a decimal number. Each squeeze picks a random cap between the two bounds and fills at 0.01 liters per 100 ms while the button is held.

### Dice Roller

Rolls 3D physics dice over the screen. Unlike the other games it reports several events and stays active, so further actions can be sent with `Trigger`.

Side: client

```lua
local MiniGame = exports['bcc-minigames'].initiate()

RegisterCommand('rolldice', function()
    MiniGame.Start('diceroller', {
        options = {
            notation = { '4d20', '1d6' },
            color = '#33ddff',
            autoClear = { active = true, time = 5000 }
        }
    }, function(result)
        if result.type == 'rollComplete' then
            for _, group in ipairs(result.data) do
                print(group.qty .. 'd' .. group.sides, 'total', group.value)
            end
        end
    end)
end)

RegisterCommand('adddie', function()
    MiniGame.Trigger('diceroller', { type = 'add', options = { notation = '1d6' } })
end)

RegisterCommand('removedie', function()
    MiniGame.Trigger('diceroller', { type = 'remove', options = { notation = { groupId = 0, rollId = 2 } } })
end)

RegisterCommand('rerolldie', function()
    MiniGame.Trigger('diceroller', {
        type = 'reroll',
        options = { notation = { groupId = 0, rollId = 0 } }
    })
end)

RegisterCommand('cleardice', function()
    MiniGame.Trigger('diceroller', { type = 'clear' })
end)
```

`Start` always performs a `roll` with `config.options`; a `type` field passed to `Start` is ignored. The dice do not need NUI focus, so `focus` and `cursor` can be left out.

Options (`config.options`):

| Parameter | Type | Description |
| --- | --- | --- |
| notation | string or table | Dice to roll. See the notation formats below. Required for `roll`, `add`, `remove` and `reroll` |
| color | string | Hex colour of the dice for `roll` and `add`. Default `#33ddff` |
| autoClear | table | `{ active = boolean, time = number }`. When active, the dice are cleared `time` milliseconds after a roll completes. Used by `roll` and `reroll`. Default `{ active = true, time = 5000 }` |

Trigger actions (`config.type`):

| Action | Description |
| --- | --- |
| `roll` | Clears the table and rolls `notation`. Ignored while a roll is in progress |
| `add` | Adds and rolls more dice without clearing the current ones |
| `remove` | Removes dice identified by `{ groupId, rollId }` objects |
| `reroll` | Rerolls dice identified by `{ groupId, rollId }` objects. A die result from a previous callback can be passed as is. Ignored while a roll is in progress |
| `clear` | Removes all dice and hides the dice layer |

Notation formats:

- A string such as `'5d6'` (five six-sided dice).
- A list of strings, for example `{ '2d10', '2d6' }`.
- A roll object `{ qty = 5, sides = 10 }`, or a list of roll objects.
- A mixed list, for example `{ { qty = 2, sides = 10 }, '2d8' }`.

Supported dice: `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`.

Result: the callback is called with `{ type = string, data = any }` for each event:

| type | data |
| --- | --- |
| `beforeRoll` | The parsed notation that is about to be rolled |
| `dieComplete` | One die result: `groupId`, `rollId`, `sides`, `dieType`, `theme`, `themeColor`, `value` |
| `rollComplete` | A list of roll groups, each with `qty`, `sides`, `value` (group total) and `rolls` (the die results) |
| `removeComplete` | The die that was removed |

The callback stays registered after `rollComplete`, so later `Trigger` results keep arriving until `Stop` is called or another game is started.
