exports('BridgeNotify', function(data)
    if not Config.Bridge.Notify then
        return false
    end
    Notify(data)
    return true
end)

exports('BridgeProgress', function(data)
    if not Config.Bridge.Progress then
        return false
    end
    Send('progress', { label = data.label, duration = math.max(data.duration, 100) })
    return true
end)

exports('BridgeProgressEnd', function(finished, resource, callback)
    Send(finished and 'progressFinish' or 'progressCancel', callback and { resource = resource, callback = callback } or nil)
    return true
end)
