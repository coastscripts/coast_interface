fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'coast_interface'
author 'Coast Scripts'
description 'Notifications and progress bar'
version '1.0.2'

shared_script 'config.lua'
client_scripts {
    'client/nui.lua',
    'client/notify.lua',
    'client/progress.lua',
    'client/bridge.lua',
}
server_scripts {
    'server.lua',
    'setup.lua',
}

ui_page 'web/index.html'

files {
    'bridge.lua',
    'locales/*.json',
    'web/index.html',
    'web/style.css',
    'web/icons.js',
    'web/sound.js',
    'web/notify.js',
    'web/progress.js',
    'web/panel.js',
    'web/*.woff2',
}
