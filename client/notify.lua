function Notify(data, kind, duration, title)
    if type(data) ~= 'table' then
        data = { message = data, type = kind, duration = duration, title = title }
    end
    Send('notify', {
        id = data.id,
        title = data.title,
        message = data.message or data.description or data.text,
        type = data.type,
        icon = data.icon,
        color = data.color,
        duration = tonumber(data.duration),
        sound = data.sound,
    })
end

local function dismiss(id)
    Send('dismiss', id)
end

RegisterNetEvent('coast_interface:notify', Notify)
RegisterNetEvent('coast_interface:dismiss', dismiss)

exports('Notify', Notify)
exports('Dismiss', dismiss)
