/** Traefik sends /api to the API in production. Locally, Next.js does the same. */
export const API_URL = process.env.API_URL ?? 'http://127.0.0.1:4100';
