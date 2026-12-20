import serverless from 'serverless-http';
import { createApiApp } from '../../server/app.ts';

// Runs the Express API (appointments, contact, admin, CMS) as a Netlify Function.
// Requests to /api/* are routed here by netlify.toml.
const app = createApiApp();

export const handler = serverless(app);
