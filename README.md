# coast_interface

![Coast Interface](.github/cover-en.jpg)

Notifications and a progress bar for FiveM in one resource. Players choose one of eight positions for notifications and set the size, glass, duration and sound. Standalone, no dependencies.

[Türkçe kurulum](README.tr.md)

## Installation

1. Download `coast_interface.zip` from [Releases](https://github.com/coastscripts/coast_interface/releases/latest) and put the `coast_interface` folder in your `resources` folder. Keep the folder name.
2. In `server.cfg`, add `ensure coast_interface` **above** ox_lib and your framework.
3. Set the language (`tr`, `en`, `de`, `es`), command, colors, default look and progress bar in `config.lua`.

Players open the settings with `/notify`. Their choices are saved on their own computer.

## Use it with your framework

Your scripts already send notifications through your framework. Add one line and all of them appear in Coast Interface. You don't edit the scripts themselves.

Open the `fxmanifest.lua` of the resources listed for your framework and add this line at the very end:

```lua
client_script '@coast_interface/bridge.lua'
```

| Framework | Add the line to |
|---|---|
| Qbox | `ox_lib` |
| QBCore | `qb-core` and `progressbar` |
| ESX | `esx_notify` and `esx_progressbar` |
| ox_lib, on any framework | `ox_lib` |

If your ESX or QBCore server also runs ox_lib, add it there too. Then restart the server.

That is the whole setup.

**Optional check:** To make sure the line is in the right place, type `coast_setup` in the server console. It lists what is connected and shows the exact file to open for the rest. It changes nothing, and the script works without it. The console is the FXServer window; if you use txAdmin, its Live Console works too. txAdmin is not required.

### What changes

These calls keep working as they are:

| | Notifications | Progress bar |
|---|---|---|
| ox_lib | `lib.notify`, `ox_lib:notify` | `lib.progressBar`, `lib.progressCircle` |
| Qbox | `exports.qbx_core:Notify` | `lib.progressBar` |
| QBCore | `QBCore.Functions.Notify`, `QBCore:Notify` | `QBCore.Functions.Progressbar`, `exports.progressbar:Progress` |
| ESX | `ESX.ShowNotification`, `xPlayer.showNotification` | `ESX.Progressbar` |

- Animations, props, disabled controls and cancelling still belong to your framework. Only the look changes.
- Notifications appear where the player chose in `/notify`, so a position set by a script is ignored.
- Menus, inputs and the other parts of ox_lib stay the same.
- `ESX.ShowAdvancedNotification`, which ESX also uses for paychecks, is drawn by the game itself and does not change.

### Good to know

- Updating ox_lib or your framework replaces its `fxmanifest.lua`. Add the line again after an update.
- To keep the original notifications or progress bar, set `Config.Bridge.Notify` or `Config.Bridge.Progress` to `false`.
- If `coast_interface` is stopped, connected resources go back to their own look.
- To undo everything, delete the line and restart.

## Using it in your own scripts

### Notifications

Client:

```lua
exports.coast_interface:Notify('Your vehicle is parked.', 'success')

exports.coast_interface:Notify({
    title = 'Bank',
    message = 'You received $500.',
    type = 'info',
    icon = 'building-columns',
    duration = 6000,
})
```

Server:

```lua
exports.coast_interface:Notify(source, 'You are not allowed to do that.', 'error')
```

| Field | Description |
|---|---|
| `title`, `message` | Text. One of them is enough. |
| `type` | `success`, `error`, `warning` or `info` |
| `icon` | Any Font Awesome Free solid icon name |
| `color` | Hex color, replaces the type's color for this notification |
| `duration` | Milliseconds |
| `sound` | `false` for silent |
| `id` | Sending the same id again updates the notification |

`exports.coast_interface:Dismiss(id)` closes a notification. On the server it is `Dismiss(source, id)`.

### Progress bar

Client side. The call waits until the bar ends and returns `true` when it finished, `false` when it was cancelled.

```lua
local finished = exports.coast_interface:Progress({
    label = 'Repairing the engine',
    duration = 6000,
    icon = 'wrench',
    canCancel = true,
    disable = { move = true, car = true, combat = true },
    anim = { dict = 'mini@repair', clip = 'fixing_a_ped' },
})

if finished then
    print('done')
end
```

| Field | Description |
|---|---|
| `label` | Text on the bar |
| `duration` | Milliseconds |
| `icon` | Any Font Awesome Free solid icon name |
| `color` | Hex color for this bar |
| `canCancel` | Lets the player cancel with the key in `config.lua` |
| `disable` | `move`, `car`, `combat`, `mouse` |
| `anim` | `dict`, `clip`, `flag`, or `scenario` |
| `prop` | `model`, `bone`, `pos`, `rot`, or a list of them |
| `useWhileDead`, `allowRagdoll`, `allowCuffed`, `allowFalling`, `allowSwimming` | Keep going in these states. By default they cancel the bar. |

`exports.coast_interface:CancelProgress()` stops the current bar and `exports.coast_interface:IsProgressActive()` tells whether one is running. If a bar is already running, the next one waits for it.

The field names match `lib.progressBar` from ox_lib, so most calls only need the function name changed.

The result comes from the player's game. Check anything that gives money or items again on the server.

## License

Copyright (C) 2026 Coast Scripts. Released under GPL-3.0, see [LICENSE](LICENSE).

You can use and edit it on your server. If you share it, edited or not:

- keep the Coast Scripts name and this notice (GPL-3.0 section 7b)
- mark edited versions as changed and do not present the script as your own work (section 7c)
- share the full source under GPL-3.0, without escrow or obfuscation

The license does not cover the Coast Scripts name and logo (section 7e).

## Credits

Icons by Font Awesome Free (CC BY 4.0). Typeface: Plus Jakarta Sans (OFL).
