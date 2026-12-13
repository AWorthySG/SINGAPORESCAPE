// Scheduled-only Cloudflare Worker, once per five minutes. No public route,
// player identities, database binding or user credentials. The game server
// owns the queue, progression and notifications. One key per environment.
export default {
  async scheduled(_event, env) {
    for (let batch = 0; batch < 5; batch++) {
      const result = await fetch('https://adventure.a-worthy.com/api/away?scheduled=1', {
        method: 'POST', redirect: 'error', headers: { Authorization: 'Bearer ' + env.AWAY_SCHEDULE_KEY },
      });
      if (!result.ok) throw new Error('Away scheduler returned ' + result.status);
      if (!(await result.json()).more) break;
    }
  },
};
