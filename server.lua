exports('Notify', function(target, data, kind, duration, title)
    TriggerClientEvent('coast_interface:notify', target, data, kind, duration, title)
end)

exports('Dismiss', function(target, id)
    TriggerClientEvent('coast_interface:dismiss', target, id)
end)
