import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = '0.0.0.0';
const app = createApp();

app.listen(PORT, HOST, () => {
  const isMock = process.env.MOCK_MODE === 'true' || !process.env.LLM_API_KEY;
  console.log(`[C4 Server] Listening on ${HOST}:${PORT}`);
  console.log(`[C4 Server] Mode: ${isMock ? 'DEMO / MOCK MODE (No external API keys required)' : `LIVE (${process.env.LLM_PROVIDER || 'gemini'})`}`);
});
