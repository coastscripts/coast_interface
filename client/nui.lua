local key = 'coast_interface:settings'
local ready = false
local waiting = {}

function Send(action, data)
    local message = { action = action, data = data }
    if ready then
        SendNUIMessage(message)
    else
        waiting[#waiting + 1] = message
    end
end

RegisterNUICallback('ready', function(_, cb)
    local resource = GetCurrentResourceName()
    local file = LoadResourceFile(resource, ('locales/%s.json'):format(Config.Language))
        or LoadResourceFile(resource, 'locales/en.json')
    local saved = GetResourceKvpString(key)
    local progress = Config.Progress
    cb({
        locale = json.decode(file),
        defaults = Config.Defaults,
        icons = Config.Icons,
        colors = Config.Colors,
        duration = Config.Duration,
        max = Config.MaxVisible,
        progress = {
            color = progress.Color,
            icon = progress.Icon,
            bottom = progress.Bottom,
            key = progress.ShowCancelKey and progress.CancelKey or nil,
        },
        saved = saved and json.decode(saved) or nil,
    })
    ready = true
    for i = 1, #waiting do
        SendNUIMessage(waiting[i])
    end
    waiting = {}
end)

RegisterNUICallback('save', function(data, cb)
    SetResourceKvp(key, json.encode(data))
    cb(1)
end)

RegisterNUICallback('close', function(_, cb)
    SetNuiFocus(false, false)
    cb(1)
end)

RegisterCommand(Config.Command, function()
    if ready then
        SetNuiFocus(true, true)
        Send('open')
    end
end, false)
