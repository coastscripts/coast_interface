local resource = 'coast_interface'
local interface = exports[resource]
local sendTable, sendString = SendNUIMessage, SendNuiMessage
local owner = GetCurrentResourceName()
local strict = GetResourceMetadata(owner, 'nui_callback_strict_mode', 0) == 'true'
local settle = 300
local run, showing = 0, false

local function try(name, ...)
    if GetResourceState(resource) ~= 'started' then
        return false
    end
    local ok, shown = pcall(function(...)
        return interface[name](interface, ...)
    end, ...)
    return ok and shown == true
end

local function notify(data)
    return try('BridgeNotify', data)
end

local function progress(label, duration, callback, retry)
    if callback and strict then
        return false
    end
    duration = (tonumber(duration) or 3000) + (callback and settle or 0)
    if not try('BridgeProgress', { label = label, duration = duration }) then
        return false
    end
    run = run + 1
    showing = true
    local id = run
    SetTimeout(duration, function()
        if id ~= run then
            return
        end
        showing = false
        if not try('BridgeProgressEnd', true, owner, callback) and retry then
            retry()
        end
    end)
    return true
end

local function cancel()
    if not showing then
        return false
    end
    run = run + 1
    showing = false
    try('BridgeProgressEnd', false)
    return true
end

local function route(message)
    if type(message) ~= 'table' then
        return false
    end
    local action, data = message.action, message.data

    if action == 'notify' then
        if type(data) == 'table' then
            return notify({
                id = data.id,
                title = data.title,
                message = data.description,
                type = data.type,
                duration = data.duration or 3000,
                icon = type(data.icon) == 'table' and data.icon[2] or data.icon,
                color = data.iconColor,
            })
        end
        if message.text then
            return notify({
                title = message.caption and message.text or nil,
                message = message.caption or message.text,
                type = message.type,
                duration = message.length,
                icon = message.icon,
            })
        end
    elseif (action == 'progress' or action == 'circleProgress') and type(data) == 'table' then
        return progress(data.label, data.duration, 'progressComplete', function()
            data.duration = 100
            sendTable(message)
        end)
    elseif action == 'progress' and message.duration then
        return progress(message.label, message.duration, 'FinishAction', function()
            message.duration = 100
            sendTable(message)
        end)
    elseif action == 'progressCancel' or action == 'cancel' then
        return cancel()
    elseif message.type == 'Progressbar' then
        return progress(message.message, message.length)
    elseif message.type == 'Close' then
        return cancel()
    elseif message.message and message.length and not action then
        return notify({
            title = message.title ~= 'New Notification' and message.title or nil,
            message = message.message,
            type = message.type,
            duration = message.length,
        })
    end
    return false
end

function SendNUIMessage(message)
    if not route(message) then
        sendTable(message)
    end
end

function SendNuiMessage(text)
    local ok, message = pcall(json.decode, text)
    if not ok or not route(message) then
        sendString(text)
    end
end
