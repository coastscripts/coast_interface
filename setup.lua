local resources = { 'ox_lib', 'qb-core', 'progressbar', 'esx_notify', 'esx_progressbar' }
local line = "client_script '@coast_interface/bridge.lua'"

RegisterCommand('coast_setup', function(source)
    if source ~= 0 then
        return
    end
    if GetCurrentResourceName() ~= 'coast_interface' then
        print('^1The folder must be named coast_interface.^0')
        return
    end
    local found = false
    for i = 1, #resources do
        local name = resources[i]
        local manifest = GetResourceState(name) ~= 'missing' and LoadResourceFile(name, 'fxmanifest.lua')
        if manifest then
            found = true
            if manifest:find('@coast_interface/bridge.lua', 1, true) then
                print(('^2%s^0 is connected.'):format(name))
            else
                print(('^3%s^0 is not connected. Add this line to the end of %s/fxmanifest.lua'):format(name, GetResourcePath(name)))
                print('    ' .. line)
            end
        end
    end
    if not found then
        print('No supported framework found. The exports in README.md work without one.')
    end
end, true)
