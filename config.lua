Config = {}

Config.Language = 'tr'
Config.Command = 'notify'

Config.Duration = 5000
Config.MaxVisible = 5

Config.Icons = {
    success = 'check',
    error = 'xmark',
    warning = 'exclamation',
    info = 'info',
}

Config.Colors = {
    success = '#7fe0b0',
    error = '#ff8f94',
    warning = '#ffcf7d',
    info = '#9cc4ff',
}

Config.Defaults = {
    position = 'top-right',
    size = 100,
    glass = 60,
    time = 100,
    sound = 'soft',
    volume = 40,
}

Config.Progress = {
    CancelKey = 'X',
    ShowCancelKey = true,
    Color = '#ff7a86',
    Icon = 'hourglass-half',
    Bottom = 7,
}

Config.Bridge = {
    Notify = true,
    Progress = true,
}
