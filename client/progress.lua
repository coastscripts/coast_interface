local active
local loadTimeout = 5000

local groups = {
    move = { 21, 30, 31, 36 },
    car = { 63, 64, 71, 72, 75 },
    combat = { 24, 25, 37, 44, 47, 58, 140, 141, 142, 143, 257, 263, 264 },
    mouse = { 1, 2, 106 },
}

local function waitFor(check)
    local stop = GetGameTimer() + loadTimeout
    while not check() do
        if GetGameTimer() > stop then
            return false
        end
        Wait(0)
    end
    return true
end

local function vector(value)
    return value and vec3(value.x or 0.0, value.y or 0.0, value.z or 0.0) or vec3(0.0, 0.0, 0.0)
end

local function attach(ped, data)
    local model = type(data.model) == 'string' and joaat(data.model) or data.model
    if not IsModelInCdimage(model) then
        return
    end
    RequestModel(model)
    if not waitFor(function() return HasModelLoaded(model) end) then
        return
    end
    local coords = GetEntityCoords(ped)
    local pos, rot = vector(data.pos), vector(data.rot)
    local object = CreateObject(model, coords.x, coords.y, coords.z, true, true, false)
    AttachEntityToEntity(object, ped, GetPedBoneIndex(ped, data.bone or 60309), pos.x, pos.y, pos.z, rot.x, rot.y, rot.z, true, true, false, true, data.rotOrder or 0, true)
    SetModelAsNoLongerNeeded(model)
    return object
end

local function play(ped, anim)
    if anim.scenario then
        TaskStartScenarioInPlace(ped, anim.scenario, 0, anim.playEnter ~= false)
        return true
    end
    if not anim.dict or not DoesAnimDictExist(anim.dict) then
        return false
    end
    RequestAnimDict(anim.dict)
    if not waitFor(function() return HasAnimDictLoaded(anim.dict) end) then
        return false
    end
    TaskPlayAnim(ped, anim.dict, anim.clip, anim.blendIn or 3.0, anim.blendOut or 1.0, anim.duration or -1, anim.flag or 49, anim.playbackRate or 0.0, false, false, false)
    RemoveAnimDict(anim.dict)
    return true
end

local function cleanup(task)
    for i = 1, #task.props do
        if DoesEntityExist(task.props[i]) then
            DeleteEntity(task.props[i])
        end
    end
    if task.playing then
        local anim = task.data.anim
        if anim.scenario then
            ClearPedTasks(task.ped)
        else
            StopAnimTask(task.ped, anim.dict, anim.clip, 1.0)
        end
    end
end

local function interrupted(data)
    local ped = PlayerPedId()
    return not data.useWhileDead and IsEntityDead(ped)
        or not data.allowRagdoll and IsPedRagdoll(ped)
        or not data.allowCuffed and IsPedCuffed(ped)
        or not data.allowFalling and IsPedFalling(ped)
        or not data.allowSwimming and IsPedSwimming(ped)
end

local function start(data)
    local owner = GetInvokingResource()
    while active do
        Wait(50)
    end

    local duration = math.max(tonumber(data.duration) or 0, 100)
    if interrupted(data) then
        return false
    end

    local task = { data = data, owner = owner, ped = PlayerPedId(), props = {} }
    active = task

    if data.anim then
        task.playing = play(task.ped, data.anim)
    end
    if data.prop then
        local list = data.prop.model and { data.prop } or data.prop
        for i = 1, #list do
            task.props[#task.props + 1] = attach(task.ped, list[i])
        end
    end

    local controls = {}
    for name, enabled in pairs(data.disable or {}) do
        if enabled and groups[name] then
            for i = 1, #groups[name] do
                controls[#controls + 1] = groups[name][i]
            end
        end
    end

    Send('progress', {
        label = data.label,
        icon = data.icon,
        color = data.color,
        duration = duration,
        cancel = data.canCancel and true or false,
    })

    local finish = GetGameTimer() + duration
    while not task.cancelled and GetGameTimer() < finish do
        if interrupted(data) then
            task.cancelled = true
        end
        for i = 1, #controls do
            DisableControlAction(0, controls[i], true)
        end
        if data.disable and data.disable.combat then
            DisablePlayerFiring(PlayerId(), true)
        end
        Wait(#controls > 0 and 0 or 50)
    end

    cleanup(task)
    Send(task.cancelled and 'progressCancel' or 'progressFinish')
    active = nil
    return not task.cancelled
end

local function cancel()
    if active then
        active.cancelled = true
    end
end

RegisterCommand('coast_cancel', function()
    if active and active.data.canCancel then
        cancel()
    end
end, false)
RegisterKeyMapping('coast_cancel', 'Cancel progress', 'keyboard', Config.Progress.CancelKey)

AddEventHandler('onResourceStop', function(resource)
    if not active then
        return
    end
    if resource == GetCurrentResourceName() then
        cleanup(active)
    elseif resource == active.owner then
        cancel()
    end
end)

exports('Progress', start)
exports('CancelProgress', cancel)
exports('IsProgressActive', function()
    return active ~= nil
end)
