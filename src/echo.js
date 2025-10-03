import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

window.Pusher = Pusher

export function makeEcho(authToken) {
  return new Echo({
    broadcaster: 'pusher',
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    wsHost: import.meta.env.VITE_PUSHER_HOST || 'ws-pusher.pusher.com',
    wsPort: Number(import.meta.env.VITE_PUSHER_PORT || 443),
    wssPort: Number(import.meta.env.VITE_PUSHER_PORT || 443),
    forceTLS: true,
    disableStats: true,
    authorizer: (channel) => ({
      authorize: (socketId, callback) => {
        fetch('/broadcasting/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify({ socket_id: socketId, channel_name: channel.name })
        })
          .then(res => res.json())
          .then(data => callback(false, data))
          .catch(err => callback(true, err))
      }
    })
  })
}
