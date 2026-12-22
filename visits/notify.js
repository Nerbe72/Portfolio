export async function openInbox(env) {
  const token = env.DISCORD_BOT_TOKEN?.trim()
  if (!token) throw new Error('Missing bot token')
  async function discord(path, body) {
    const response = await fetch('https://discord.com/api/v10/'+path, {
      method: body ? 'POST' : 'GET',
      headers: {Authorization:'Bot '+token, 'Content-Type':'application/json'},
      body: body ? JSON.stringify(body) : undefined,
      redirect:'error',
    })
    if (!response.ok) throw new Error('Discord HTTP '+response.status)
    return response.json()
  }
  // Only the owner of this personal application can receive visit reports.
  const app = await discord('oauth2/applications/@me')
  const recipient = app.owner?.id
  if (app.team || !/^\d{17,20}$/.test(recipient)) throw new Error('Personal Discord app required')
  const channel = await discord('users/@me/channels', {recipient_id:recipient})
  if (channel.type !== 1 || !/^\d{17,20}$/.test(channel.id)) throw new Error('Expected a direct message channel')
  return message => discord('channels/'+channel.id+'/messages', {
    content:message, allowed_mentions:{parse:[]},
  })
}
