---
title: BCC Chat
description: A Vue-based RedM chat resource with channel tabs, persistent MySQL history, Discord role tags and a server/client API for sending messages, announcements, hooks and custom channels.
version: 1.0.0
repo: https://github.com/BryceCanyonCounty/bcc-chat
---

BCC Chat replaces the default RedM chat with a Vue NUI that has channel tabs (General, OOC, Other, Announcements, Admin), persistent history stored through `oxmysql`, localization and Discord-backed role prefixes. It keeps the familiar cfx chat events (`chat:addMessage`, `chat:addSuggestion`, ...) and adds exports so other resources can push messages, post announcements, intercept player messages and register their own channels.

## Installation

1. Download `bcc-chat.zip` from the [latest release](https://github.com/BryceCanyonCounty/bcc-chat/releases/latest). The release contains the built UI (`ui/dist`), which is not committed to the repository.
2. Extract it into your `resources` folder as `bcc-chat` (the folder name must match, because other resources call `exports['bcc-chat']`).
3. Make sure the dependencies start first, then ensure `bcc-chat`:

```bash
ensure oxmysql
ensure vorp_core
ensure bcc-utils
ensure feather-menu
ensure bcc-chat
```

Dependencies (from `fxmanifest.lua`): `bcc-utils`, `oxmysql`, `vorp_core`, `feather-menu`. Database tables are created automatically on resource start.

Remove or stop any other chat resource (such as the default `chat`), since BCC Chat registers the same `chat:*` events.

## Messages and Modes

Most of the API passes around a **message table** and refers to **modes** (the chat tabs).

### Message table

| Field | Type | Description |
| --- | --- | --- |
| `args` | table | Positional values inserted into the template as `{0}`, `{1}`, ... (HTML-escaped). With the default template, `{0}` is the author and `{1}` the text; a single entry is shown on its own. |
| `color` | table | `{ r, g, b }` colour applied to `args[1]` (`{0}`) only. |
| `mode` | string | Tab the message belongs to. Defaults to `'all'` (General). See the mode list below. |
| `template` | string | Inline HTML template. Supports `{0}`-style args, `{{name}}` params and `@default` (the template referenced by `templateId`). |
| `templateId` | string | Id of a template registered with `chat:addTemplate`. Built-in ids: `default` (`<b>{0}</b>: {1}`) and `defaultAlt` (`{0}`). |
| `params` | table | Named values inserted into the template as `{{name}}` (HTML-escaped). |
| `multiline` | boolean | Allows the message to wrap over several lines. |
| `createdAt` | number | Unix timestamp (seconds or milliseconds). Used for the "older messages" toggle. Defaults to now. |

Text inside args and templates may use colour codes: `^0` to `^9`, `^#RRGGBB`, and the style codes `^_`, `^*`, `^=`, `^~`, `^/`, `^r`.

### Built-in modes

| Mode | Tab | Notes |
| --- | --- | --- |
| `all` | General | Default mode; shown in the General tab. |
| `_global` | (hidden) | Shown in every tab. Used for server prints. |
| `ooc` | OOC | Public channel. |
| `other` | Other | Public channel. |
| `announcements` | Announcements | Everyone can read, only configured admins can write from chat. |
| `admin` | Admin | Only configured admins (`Config.AdminAce`, `Config.AdminIdentifiers`, `Config.AdminDiscordRoles`) can read or write. |

## Server Exports

### addMessage

Sends a message table (or plain string) straight to one player or everyone, without hooks, access checks or history storage.

Side: server

```lua
-- Broadcast to everyone
exports['bcc-chat']:addMessage({
    color = { 255, 200, 0 },
    args = { 'Sheriff', 'The bank is closed for the night.' }
})

-- Send to a single player
exports['bcc-chat']:addMessage(source, {
    mode = 'ooc',
    args = { 'System', 'Welcome back!' }
})

-- Plain string to everyone
exports['bcc-chat']:addMessage('^2Server restart in 5 minutes')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `target` | number | Player server id, or `-1` for everyone. Optional: when only one argument is passed it is treated as the message and sent to everyone. |
| `message` | table or string | A message table (see above) or a plain string, which is shown as `{ args = { message } }`. |

Returns nothing.

### sendAnnouncement

Posts a message into the Announcements channel for all players, running it through message hooks and saving it to history.

Side: server

```lua
local ok = exports['bcc-chat']:sendAnnouncement('Train service to Saint Denis is delayed.', 'Railroad Office')
if not ok then
    print('Announcement was empty')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `message` | string | Announcement text. Empty or `nil` messages are ignored. |
| `author` | string | Optional author shown before the text. Defaults to the localized `server_author` string (`Server` in English). |

Returns `true` when the announcement was routed, `false` if `message` was empty. Announcements sent this way bypass the admin write check and are not printed to the server console.

### registerMessageHook

Registers a function that runs for every message routed through the chat (player messages, the test announcement command and `sendAnnouncement`) before it is delivered.

Side: server

```lua
exports['bcc-chat']:registerMessageHook(function(source, outMessage, hookRef)
    local text = outMessage.args[#outMessage.args]

    -- Block a word entirely
    if text:lower():find('badword') then
        hookRef.cancel()
        return
    end

    -- Add a prefix to every message using a template wrapper
    if source > 0 then
        hookRef.updateMessage({
            template = '<span style="color: #8fd18f;">[{{zone}}]</span> {}',
            params = { zone = 'Valentine' }
        })
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `hook` | function | Called as `hook(source, outMessage, hookRef)`. `source` is the sending player, or `0` for console and announcements. `outMessage` is the message table about to be sent. |

The `hookRef` table passed to the hook provides:

| Function | Description |
| --- | --- |
| `hookRef.updateMessage(fields)` | Merges `fields` into the message. `template` wraps the current template: `{}` in the new template is replaced by the existing template (or `@default`). `params` are merged key by key. Any other key overwrites the field. |
| `hookRef.cancel()` | Drops the message: it is not delivered or saved. |
| `hookRef.setRouting(target)` | Delivers the message to a player id, `-1` (everyone) or a table of player ids. |
| `hookRef.setSeObject(ace)` | Delivers the message only to players allowed the given ACE object. |

Hooks run before the mode callback, so for built-in channels (`ooc`, `other`, `announcements`, `admin`) the channel's own routing replaces anything set with `setRouting`. Hooks are removed automatically when the registering resource stops. Returns nothing.

### registerMode

Registers a custom chat mode (tab) with its own routing callback and optional read/write restrictions.

Side: server

```lua
local registered = exports['bcc-chat']:registerMode({
    name = 'law',
    displayName = 'Law',
    color = '#7fb3ff',
    isChannel = true,
    seObject = 'bcc.law',     -- ACE needed to see the tab and read it
    sendSeObject = 'bcc.law', -- ACE needed to write in it
    cb = function(source, outMessage, hookRef)
        local targets = {}
        for _, playerId in ipairs(GetPlayers()) do
            if IsPlayerAceAllowed(playerId, 'bcc.law') then
                targets[#targets + 1] = playerId
            end
        end

        hookRef.setRouting(targets)
        hookRef.updateMessage({
            template = '<span style="color: #7fb3ff; font-weight: 700;">[Law]</span> {}'
        })
    end
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `modeData` | table | Mode definition, fields below. |
| `modeData.name` | string | Required. Unique mode name; also the `mode` value on messages. |
| `modeData.displayName` | string | Tab label. Required unless `displayKey` is set. |
| `modeData.displayKey` | string | Alternative to `displayName`: a key in bcc-chat's own language files. |
| `modeData.cb` | function | Required. Called as `cb(source, outMessage, hookRef)` for every message sent in this mode, after the message hooks. Use `hookRef` (see `registerMessageHook`) to route or change the message. Without a `setRouting` call the message goes to everyone. |
| `modeData.color` | string | Tab colour. Defaults to `#fff`. |
| `modeData.isChannel` | boolean | When `true`, messages in this mode only appear in their own tab. |
| `modeData.isGlobal` | boolean | When `true`, messages in this mode appear in every tab. |
| `modeData.seObject` | string | ACE object a player needs to receive the tab and to read or send in it. |
| `modeData.readRoles` | table | Discord role ids that also grant read access. |
| `modeData.sendSeObject` | string | ACE object needed to send messages in the mode. |
| `modeData.sendRoles` | table | Discord role ids that also grant send access. |

Returns `true` when the mode was registered, `false` if `name`, a display name or `cb` is missing. Registering an existing name replaces it. Players listed in `Config.AdminIdentifiers` pass every ACE and role check. Modes are removed when the registering resource stops.

## Client Exports

### addMessage

Shows a message in the local player's chat window only.

Side: client

```lua
exports['bcc-chat']:addMessage({
    color = { 200, 50, 50 },
    args = { 'Doctor', 'You feel a little better.' }
})

exports['bcc-chat']:addMessage('^3You found a gold nugget!')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `message` | table or string | A message table, or a plain string shown as `{ args = { message } }`. |

Returns nothing. The message is not stored in history.

### addSuggestion

Adds (or updates) a command suggestion in the chat input autocomplete.

Side: client

```lua
exports['bcc-chat']:addSuggestion('/givehorse', 'Give a horse to a player', {
    { name = 'id', help = 'Player server id' },
    { name = 'model', help = 'Horse model name' }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `name` | string | Command including the leading slash, for example `/givehorse`. |
| `help` | string | Help text shown next to the suggestion. |
| `params` | table | Optional array of `{ name = string, help = string }` argument descriptions. |

Returns nothing. Calling it again with the same `name` replaces the help text and params.

## Client Events

These are the standard cfx chat events. Trigger them on the client with `TriggerEvent`, or from the server with `TriggerClientEvent(eventName, target, ...)`.

### chat:addMessage

Shows a message in the chat window; identical to the client `addMessage` export.

Side: client (net event)

```lua
-- Server side
TriggerClientEvent('chat:addMessage', source, {
    mode = 'other',
    args = { 'Stable', 'Your horse is ready for pickup.' }
})

-- Client side
TriggerEvent('chat:addMessage', { args = { 'Local only message' } })
```

| Parameter | Type | Description |
| --- | --- | --- |
| `message` | table or string | A message table or plain string. |

### chatMessage

Legacy three-argument message event.

Side: client (net event)

```lua
TriggerClientEvent('chatMessage', -1, 'Server', { 255, 0, 0 }, 'Restarting soon')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `author` | string | Author name. Pass `''` to show only the text. |
| `color` | table | `{ r, g, b }` colour for the author. |
| `text` | string | Message text. |

The message is always shown in the General tab (`mode = 'all'`).

### chat:addSuggestion

Adds a single command suggestion; identical to the client `addSuggestion` export.

Side: client (net event)

```lua
TriggerClientEvent('chat:addSuggestion', source, '/duty', 'Toggle your duty status')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `name` | string | Command including the leading slash. |
| `help` | string | Help text. |
| `params` | table | Optional array of `{ name = string, help = string }`. |

### chat:addSuggestions

Adds several suggestions at once.

Side: client (net event)

```lua
TriggerEvent('chat:addSuggestions', {
    { name = '/camp', help = 'Open the camp menu' },
    { name = '/pack', help = 'Pack up your camp', params = { { name = 'confirm', help = 'yes to confirm' } } }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `suggestions` | table | Array of `{ name = string, help = string, params = table }`. |

### chat:removeSuggestion

Hides a previously added suggestion.

Side: client (net event)

```lua
TriggerEvent('chat:removeSuggestion', '/camp')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `name` | string | Command name including the leading slash. |

### chat:addTemplate

Registers a named HTML template that messages can use through `templateId`.

Side: client (net event)

```lua
TriggerEvent('chat:addTemplate', 'bounty', '<b style="color:#e0a040">[Bounty]</b> {0}: {1}')

TriggerEvent('chat:addMessage', {
    templateId = 'bounty',
    args = { 'Marshal', 'Wanted: Micah Bell, $500' }
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | string | Template id. If the id is already registered the call is ignored. |
| `html` | string | HTML template using `{0}`, `{1}` for args and `{{name}}` for params. |

### chat:addMode

Adds a tab to the local chat window without any server-side routing.

Side: client (net event)

```lua
TriggerEvent('chat:addMode', {
    name = 'gang',
    displayName = 'Gang',
    color = '#c08040',
    isChannel = true
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `mode` | table | `{ name = string, displayName = string, color = string, isChannel = boolean, isGlobal = boolean }`. |

To create a working server-routed channel, use the server `registerMode` export instead; it sends this event to the right players automatically.

### chat:removeMode

Removes a tab from the local chat window.

Side: client (net event)

```lua
TriggerEvent('chat:removeMode', 'gang')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `name` | string | Mode name to remove. |

### chat:clear

Clears all messages from the local chat window.

Side: client (net event)

```lua
TriggerClientEvent('chat:clear', -1)
```

Takes no parameters. This only clears the UI; stored history is not deleted.

## Server Events

### bcc-chat:sendAnnouncement

Event form of `sendAnnouncement` for server resources that prefer events over exports.

Side: server

```lua
TriggerEvent('bcc-chat:sendAnnouncement', 'The Saint Denis market is now open!', 'Market')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `message` | string | Announcement text. |
| `author` | string | Optional author. Defaults to the name of the resource that triggered the event. |

Only handled when triggered by another resource (`GetInvokingResource()` must return a name).

### chatMessage

Fired on the server for every routed chat message before it is delivered. Listen to it to log or moderate chat; calling `CancelEvent()` stops delivery.

Side: server

```lua
AddEventHandler('chatMessage', function(source, author, text)
    if source > 0 and #text > 300 then
        CancelEvent()
        TriggerClientEvent('chat:addMessage', source, { args = { 'System', 'Message too long.' } })
    end
end)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `source` | number | Sending player id, or `0` for console and announcements. |
| `author` | string | Author as displayed (including any role tag), or `''` when there is no author. |
| `text` | string | Message text. |

Note that a message cancelled here is still written to the chat history table. Use `registerMessageHook` with `hookRef.cancel()` to drop a message completely.
