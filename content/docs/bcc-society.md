---
title: BCC Society
description: Server-side API for reading and updating BCC Society businesses, their employees, ranks and ledger from other resources.
version: 1.4.1
repo: https://github.com/BryceCanyonCounty/bcc-society
---

BCC Society lets players own and run businesses (societies) with employees, ranks, a ledger, taxes, inventories and an optional society job. Other resources can get to that data through one server export, `getSocietyAPI`, which returns the `SocietyAPI` table. Every function on it queries the database directly, so the results are always current.

All API functions are **server side** and use oxmysql's `await` helpers, so call them from a thread (event handlers, commands, `CreateThread`).

## Installation

1. Install the dependencies listed in `fxmanifest.lua`: `oxmysql`, `vorp_core`, `vorp_character`, `vorp_inventory`, `feather-menu` and `bcc-utils` (1.0.9 or newer).
2. Download the latest release of [bcc-society](https://github.com/BryceCanyonCounty/bcc-society) and place the folder in `resources` as `bcc-society`.
3. Add `ensure bcc-society` to `server.cfg` after its dependencies and before any resource that uses the API.
4. Restart the server. The tables `bcc_society`, `bcc_society_employees`, `bcc_society_ranks` and `bcc_society_bills` are created automatically.

To use the API from another resource:

```lua
local SocietyAPI = exports['bcc-society']:getSocietyAPI()
```

Functions are defined with `:` and must be called with `:` (for example `SocietyAPI:GetSociety(1)`).

### Return conventions

- Lookup functions return `false` (not `nil`) when nothing is found.
- Row results are the raw database rows, so field names match the table columns listed under [Data reference](#data-reference).
- Boolean-like columns (`show_blip`, `taxes_paid`, every `rank_can_*` column) are stored as the strings `"true"` or `"false"`.

## Getting a society

### SocietyAPI:GetSociety

Returns a society object for a business ID, or `false` if no society has that ID.

Side: server

```lua
local SocietyAPI = exports['bcc-society']:getSocietyAPI()

local society = SocietyAPI:GetSociety(1)
if society then
    print('Society ID', society.id)
    local info = society:GetSocietyInfo()
    print(info.business_name, info.ledger)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `societyId` | number | The society's `business_id`. |

The returned object has an `id` field (the `business_id`) and the methods listed under [Society object](#society-object).

### SocietyAPI:GetSocietyByJob

Returns the society object for the first society whose `society_job` matches the job name, or `false` if none match.

Side: server

```lua
local society = SocietyAPI:GetSocietyByJob('blacksmith')
if society then
    print('Blacksmith ledger:', society:GetLedgerAmount())
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `jobName` | string | The value stored in the society's `society_job` column. |

## Society object

These methods exist on the object returned by `GetSociety` or `GetSocietyByJob`. They all work on that society's `id`.

### society:GetSocietyInfo

Returns the society's full `bcc_society` row, or `false`.

Side: server

```lua
local info = society:GetSocietyInfo()
if info then
    print(info.business_name, info.owner_id, info.society_job)
end
```

### society:GetSocietyEmployees

Returns every `bcc_society_employees` row for the society, or `false` if it has no employees. The owner is not stored as an employee.

Side: server

```lua
local employees = society:GetSocietyEmployees()
if employees then
    for _, employee in ipairs(employees) do
        print(employee.employee_id, employee.employee_name, employee.employee_rank)
    end
end
```

### society:GetSocietyOwnerCharacterId

Returns the owner's character ID (`owner_id`), or `false`.

Side: server

```lua
local ownerCharId = society:GetSocietyOwnerCharacterId()
```

### society:CheckIfCharacterIsEmployee

Returns `true` if the character is in the society's employee table, otherwise `false`. The owner returns `false` unless they were also added as an employee.

Side: server

```lua
if society:CheckIfCharacterIsEmployee(charIdentifier) then
    print('Character works here')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charId` | number | The character identifier (`charIdentifier`). |

### society:GetEmployeeData

Returns the character's `bcc_society_employees` row for this society, or `false`.

Side: server

```lua
local employee = society:GetEmployeeData(charIdentifier)
if employee then
    print(employee.employee_rank, employee.employee_payment)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charId` | number | The character identifier. |

### society:GetEmployeeRank

Returns two values: the rank name with any off-duty prefix removed, and the rank exactly as stored. Returns `"owner", "owner"` for the society owner when they are not in the employee table, and `false` otherwise.

Side: server

```lua
local rankName, storedRank = society:GetEmployeeRank(charIdentifier)
if rankName then
    local offDuty = storedRank ~= rankName
    print(rankName, offDuty and 'off duty' or 'on duty')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charId` | number | The character identifier. |

Off-duty employees are stored with `off` in front of their rank (for example `offmanager`), so a different second value means the employee is off duty.

### society:CheckRankPermissions

Returns the `bcc_society_ranks` row for a rank name, or `false`. Read the `rank_can_*` columns to check permissions.

Side: server

```lua
local rank = society:CheckRankPermissions('manager')
if rank and rank.rank_can_withdraw == 'true' then
    print('Managers can withdraw from the ledger')
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `rankName` | string | The rank's `rank_name`. |

### society:GetRankInfo

Returns the `bcc_society_ranks` row for a rank name, or `false`. It runs the same query as `CheckRankPermissions`.

Side: server

```lua
local rank = society:GetRankInfo('manager')
if rank then
    print(rank.rank_label, rank.rank_pay, rank.society_job_rank)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `rankName` | string | The rank's `rank_name`. |

### society:GetAllRanks

Returns every `bcc_society_ranks` row for the society, or `false` if it has no ranks.

Side: server

```lua
local ranks = society:GetAllRanks()
if ranks then
    for _, rank in ipairs(ranks) do
        print(rank.rank_name, rank.society_job_rank)
    end
end
```

### society:GetLedgerAmount

Returns the society's `ledger` balance, or `false`.

Side: server

```lua
local balance = society:GetLedgerAmount()
```

### society:GetSocietyTaxAmount

Returns the society's `tax_amount`, or `false`.

Side: server

```lua
local tax = society:GetSocietyTaxAmount()
```

### society:AddMoneyToLedger

Adds an amount to the society's ledger. Returns nothing.

Side: server

```lua
society:AddMoneyToLedger(250)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `amount` | number | The amount to add. The `ledger` column is an integer. |

### society:RemoveMoneyFromLedger

Subtracts an amount from the society's ledger. Returns nothing.

Side: server

```lua
local balance = society:GetLedgerAmount()
if balance and balance >= 100 then
    society:RemoveMoneyFromLedger(100)
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `amount` | number | The amount to subtract. |

This function does not check the balance, so the ledger can go negative. Check `GetLedgerAmount` first, as in the example.

## MiscAPI

Helpers that work across all societies. They live on `SocietyAPI.MiscAPI` and are called with `:`.

### SocietyAPI.MiscAPI:GetAllSocieties

Returns every `bcc_society` row, or `false` if there are none.

Side: server

```lua
local societies = SocietyAPI.MiscAPI:GetAllSocieties()
if societies then
    for _, soc in ipairs(societies) do
        print(soc.business_id, soc.business_name)
    end
end
```

### SocietyAPI.MiscAPI:GetAllSocietiesCharOwns

Returns the `bcc_society` rows owned by a character, or `false`.

Side: server

```lua
local owned = SocietyAPI.MiscAPI:GetAllSocietiesCharOwns(charIdentifier)
if owned then
    for _, soc in ipairs(owned) do
        print(soc.business_id, soc.business_name)
    end
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number | The character identifier. |

### SocietyAPI.MiscAPI:GetAllSocietiesCharIsEmployedAt

Returns the character's `bcc_society_employees` rows (one per society), or `false`. The rows hold `business_id` and employee fields, not the society's name.

Side: server

```lua
local jobs = SocietyAPI.MiscAPI:GetAllSocietiesCharIsEmployedAt(charIdentifier)
if jobs then
    for _, employment in ipairs(jobs) do
        print(employment.business_id, employment.employee_rank)
    end
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number | The character identifier. |

### SocietyAPI.MiscAPI:GetAllSocietyJobsFromSocietiesPlayerEmployedAtOrOwns

Builds a list of the jobs a character can take from the societies they work at or own, sorted by `displayName`. Returns `false` if there are none. Use it for job-switching menus.

Side: server

```lua
local jobs = SocietyAPI.MiscAPI:GetAllSocietyJobsFromSocietiesPlayerEmployedAtOrOwns(charIdentifier)
if jobs then
    for _, job in ipairs(jobs) do
        print(job.displayName, job.jobName)
        for _, rank in ipairs(job.ranks) do
            print('  ', rank.displayName, rank.jobName, rank.jobGrade)
        end
    end
end
```

| Parameter | Type | Description |
| --- | --- | --- |
| `charIdentifier` | number | The character identifier. |

Each entry contains:

| Field | Type | Description |
| --- | --- | --- |
| `societyId` | number | The society's `business_id`. |
| `jobName` | string | The employee's rank without the `off` prefix if they have one, otherwise the society job, otherwise the business name. |
| `displayName` | string | `Business Name (rank or job)`. |
| `businessName` | string | The society's `business_name`. |
| `societyJob` | string or nil | The society job, or `nil` when it is empty or `none`. |
| `rankName` | string or nil | The employee's rank without the `off` prefix. `nil` for owners and when the rank is `none`. |
| `ranks` | table | Ranks with `rank_can_switch_job = "true"`, sorted by `jobGrade`. Each has `rankName`, `rankLabel`, `displayName`, `jobName` (the rank name), `jobGrade` (from `society_job_rank`) and `canSwitch` (always `true`). |

A society appears only once even if the character both owns it and works there.

### SocietyAPI.MiscAPI:CheckIfPlayerHasJobAndIsOnDuty

Returns `true` if the player's active VORP job equals `jobName` and the character is employed at any society. Returns `false` if they are off duty (job is `off` + `jobName`), have another job, are not employed anywhere, or an argument is missing.

Side: server

```lua
RegisterCommand('forge', function(source)
    if SocietyAPI.MiscAPI:CheckIfPlayerHasJobAndIsOnDuty('blacksmith', source) then
        print('On duty, open the forge')
    end
end, false)
```

| Parameter | Type | Description |
| --- | --- | --- |
| `jobName` | string | The job name to check (without the `off` prefix). |
| `playerSource` | number | The player's server ID. |

The employment check is not limited to the society that owns `jobName`. Any employee row for the character passes it. Owners with no employee row always get `false`.

## Data reference

Columns returned in the raw rows.

`bcc_society`: `business_id`, `business_name`, `ledger`, `blip_hash`, `show_blip`, `tax_amount`, `taxes_paid`, `inv_limit`, `coords` (JSON), `inventory_upgrade_stages` (JSON), `inventory_current_stage`, `webhook_link`, `owner_id`, `society_job`, `max_job_grade`.

`bcc_society_employees`: `business_id`, `employee_rank`, `employee_id`, `employee_name`, `employee_payment`.

`bcc_society_ranks`: `business_id`, `rank_name`, `rank_label`, `rank_pay`, `rank_pay_increment`, `society_job_rank`, `employee_payment`, `rank_can_toggle_blip`, `rank_can_withdraw`, `rank_can_deposit`, `rank_can_edit_ranks`, `rank_can_manage_employees`, `rank_can_open_inventory`, `rank_can_edit_webhook_link`, `rank_can_manage_store`, `rank_can_bill_players`, `rank_can_switch_job`.
