// Confirm the production URL against Wrangler deployment output.
const LOCAL = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
export const SERVER_URL = LOCAL ? 'http://localhost:8787' : 'https://groundfront-arena-server.spettro.workers.dev';
