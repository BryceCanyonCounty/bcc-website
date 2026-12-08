---
title: BCC Mailbox
description: Server-side API for looking up player mailboxes and delivering in-game letters from other resources.
version: 1.1.1
repo: https://github.com/BryceCanyonCounty/bcc-mailbox
---

BCC Mailbox gives each character a registered mailbox with a postal code (two letters and three digits, for example `KT482`). Players send letters to each other at post office locations. Other resources can use the server export `getMailboxAPI` to find mailboxes, deliver letters (bills, job notices, rewards) and read unread mail.

All API functions are **server side** and use oxmysql's `await` helpers, so call them from a thread (event handlers, commands, `CreateThread`).

## Installation

1. Install the dependencies listed in `fxmanifest.lua`: `vorp_core`, `vorp_character`, `vorp_inventory`, `oxmysql`, `feather-menu` and `bcc-utils`.
2. Place the [bcc-mailbox](https://github.com/BryceCanyonCounty/bcc-mailbox) folder in `resources` as `bcc-mailbox`.
3. Add `ensure bcc-mailbox` to `server.cfg` after its dependencies and before any resource that uses the API.
4. Adjust `config.lua` (mailbox item, fees, locations).
5. Restart the server. The tables `bcc_mailboxes`, `bcc_mailbox_messages` and `bcc_mailbox_contacts` are created automatically.

`Config.CoreHudIntegration.enabled` is `true` by default. When it is on, delivering mail calls `exports['bcc-corehud']:RefreshMailboxCore`, so either run [bcc-corehud](https://github.com/BryceCanyonCounty/bcc-corehud) or set it to `false`.

To use the API from another resource:

```lua
local MailboxAPI = exports['bcc-mailbox']:getMailboxAPI()
```

Functions are defined with `:` and must be called with `:`.

### Mailbox rows

Lookup functions return a raw `bcc_mailboxes` row with these fields:

| Field | Type | Description |
| --- | --- | --- |
| `mailbox_id` | number | Auto-increment mailbox ID. |
| `char_identifier` | string | Owner's character identifier. |
| `postal_code` | string | Unique postal code, upper case (for example `KT482`). |
| `first_name` | string | Owner's first name. |
| `last_name` | string | Owner's last name. |

## Looking up mailboxes

### MailboxAPI:GetMailboxByCharIdentifier

Returns the mailbox row registered to a character, or `nil`.

Side: server

```lua
local MailboxAPI = exports['bcc-mailbox']:getMailboxAPI()

local mailbox = MailboxAPI:GetMailboxByCharIdentifier(charIdentifier)
if mailbox then
    print(mailbox.mailbox_id, mailbox.postal_code)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number or string | The character identifier. |

### MailboxAPI:GetMailboxIdByCharIdentifier

Returns only the `mailbox_id` for a character, or `nil`.

Side: server

```lua
local mailboxId = MailboxAPI:GetMailboxIdByCharIdentifier(charIdentifier)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number or string | The character identifier. |

### MailboxAPI:GetMailboxById

Returns the mailbox row for a mailbox ID, or `nil`.

Side: server

```lua
local mailbox = MailboxAPI:GetMailboxById(12)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `mailboxId` | number | The `mailbox_id`. |

### MailboxAPI:GetMailboxByPostalCode

Returns the mailbox row for a postal code, or `nil`. Whitespace is removed and the code is upper-cased before the lookup, so `"kt 482"` finds `KT482`.

Side: server

```lua
local mailbox = MailboxAPI:GetMailboxByPostalCode('kt482')
```

| Parameter | Type | Description |
| --- | --- | --- |
| `postalCode` | string | The postal code. |

### MailboxAPI:GetPlayerSourceByMailboxId

Returns the server ID of the online player who owns the mailbox (their active character must own it), or `nil` if the mailbox doesn't exist or the owner is offline.

Side: server

```lua
local src = MailboxAPI:GetPlayerSourceByMailboxId(12)
if src then
    print('Owner is online as player', src)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `mailboxId` | number | The `mailbox_id`. |

### MailboxAPI:GetPlayerSourceByCharIdentifier

Returns the server ID of the online player whose active character has this identifier, or `nil`.

Side: server

```lua
local src = MailboxAPI:GetPlayerSourceByCharIdentifier(charIdentifier)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number or string | The character identifier. |

## Sending mail

### MailboxAPI:SendMailToMailbox

Delivers a letter to a mailbox. Returns `true, messageId` on success or `false, reason` on failure.

Side: server

```lua
local ok, result = MailboxAPI:SendMailToMailbox(12, 'Tax Notice', 'Your property tax of $25 is due.', {
    fromName = 'County Clerk',
    location = 'Valentine'
})

if ok then
    print('Delivered, message id', result)
else
    print('Not delivered:', result)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `mailboxId` | number or string | Target `mailbox_id`. Strings are converted with `tonumber`. |
| `subject` | string | Letter subject. Must contain a non-whitespace character. |
| `message` | string | Letter body. Must contain a non-whitespace character. |
| `options` | table (optional) | Extra fields, see below. |

`options` fields:

| Field | Type | Description |
| --- | --- | --- |
| `fromName` | string | Sender name shown in the inbox. Defaults to `Postmaster`. |
| `fromChar` | string | Sender reference saved in `from_char`. Player-sent mail stores the sender's postal code here so the reply button works, so pass a postal code if you want replies to reach a mailbox. |
| `location` | string | Saved in the `location` column. |
| `etaTimestamp` | number | Saved in the `eta_timestamp` column. The resource currently does not use it to delay delivery. |
| `skipNotify` | boolean | When `true`, the recipient doesn't get the new-mail notification. |

Failure reasons: `invalid_mailbox` (missing or non-numeric ID), `mailbox_not_found`, `invalid_content` (empty subject or message) and `insert_failed`.

On success, if the owner is online and `skipNotify` isn't set, they get a notification with their unread count. If CoreHud integration is on, their mailbox core is refreshed.

### MailboxAPI:SendMailToCharacter

Finds the character's mailbox and delivers a letter to it with `SendMailToMailbox`. Returns `true, messageId` or `false, reason`.

Side: server

```lua
local ok, reason = MailboxAPI:SendMailToCharacter(charIdentifier, 'Wages', 'You were paid $12.50 for your shift.', {
    fromName = 'Blackwater Bank'
})
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number or string | The recipient's character identifier. |
| `subject` | string | Letter subject. |
| `message` | string | Letter body. |
| `options` | table (optional) | Same fields as `SendMailToMailbox`. |

Adds `invalid_character` (no identifier passed) to the failure reasons. Returns `mailbox_not_found` if the character has not registered a mailbox.

## Reading mail

### MailboxAPI:GetUnreadMessages

Returns unread messages for a mailbox, newest first. Returns `nil` if the mailbox can't be found, otherwise a table (empty if there is no unread mail).

Side: server

```lua
local unread = MailboxAPI:GetUnreadMessages(charIdentifier, { limit = 5 })
if unread then
    print(('%d unread letters'):format(#unread))
    for _, mail in ipairs(unread) do
        print(mail.id, mail.from_name, mail.subject, mail.timestamp)
    end
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `mailboxRef` | table, number or string | A mailbox row, or a value tried in order as `mailbox_id`, postal code, then character identifier. |
| `opts` | table (optional) | `limit` (number): maximum rows to return. `0` or missing means no limit. |

Each message row contains `id`, `from_char`, `to_char`, `from_name`, `subject`, `message`, `location`, `timestamp` (`YYYY-MM-DD HH:MM:SS`), `eta_timestamp` and `is_read` (always `0` here). This function does not mark messages as read.
