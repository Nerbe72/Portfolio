$ErrorActionPreference = 'Stop'
$config = Join-Path $PSScriptRoot 'wrangler.toml'
if (!(Test-Path -LiteralPath $config)) { throw 'Missing visits/wrangler.toml. Configure D1 first.' }
$secret = Read-Host 'Paste personal Discord BOT token (hidden)' -AsSecureString
$token = [System.Net.NetworkCredential]::new('', $secret).Password
try {
    if (!$token -or $token -match '\s|://') { throw 'Expected a bot token.' }
    $app = Invoke-RestMethod -Uri 'https://discord.com/api/v10/oauth2/applications/@me' -Headers @{Authorization="Bot $token"} -MaximumRedirection 0
    if (!$app.owner.id -or $app.team) { throw 'Use a personal Discord application.' }
    Write-Host "Bot app: $($app.name). DM recipient: $($app.owner.username)"
    if ($app.id -ne '1584729498559979593') { throw 'Expected the Portfolio Visits bot.' }
    $guilds = Invoke-RestMethod -Uri 'https://discord.com/api/v10/users/@me/guilds' -Headers @{Authorization="Bot $token"} -MaximumRedirection 0
    if (!($guilds | Where-Object { $_.name -eq 'BOT' })) {
        Start-Process "https://discord.com/oauth2/authorize?client_id=$($app.id)&scope=bot&permissions=0"
        Read-Host 'Add the bot to BOT in Discord, then press Enter' | Out-Null
        $guilds = Invoke-RestMethod -Uri 'https://discord.com/api/v10/users/@me/guilds' -Headers @{Authorization="Bot $token"} -MaximumRedirection 0
    }
    if (!($guilds | Where-Object { $_.name -eq 'BOT' })) { throw 'Bot not found in BOT.' }
    $token | npx.cmd --yes wrangler@4.176.2 secret put DISCORD_BOT_TOKEN --config $config
    if ($LASTEXITCODE -ne 0) { throw 'Could not register the bot token with Cloudflare.' }
} finally {
    $secret.Dispose()
    Remove-Variable token, secret
}
