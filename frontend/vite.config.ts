// @ts-nocheck
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function groqMentorServerPlugin(groqApiKey: string): Plugin {
  return {
    name: 'groq-mentor-server-proxy',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/v1/mentor/chat') || req.method !== 'POST') {
          return next();
        }

        let bodyStr = '';
        req.on('data', (chunk) => {
          bodyStr += chunk;
        });

        req.on('end', async () => {
          try {
            const payload = JSON.parse(bodyStr || '{}');
            const apiKey = groqApiKey || process.env.GROQ_API_KEY;

            if (!apiKey) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  error: {
                    message:
                      'GROQ_API_KEY is not configured in server environment (.env).',
                  },
                })
              );
              return;
            }

            const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                model: payload.model || 'openai/gpt-oss-120b',
                messages: payload.messages,
                temperature: payload.temperature ?? 0.2,
                max_tokens: payload.max_tokens ?? 800,
                stream: Boolean(payload.stream),
              }),
            });

            if (!groqRes.ok) {
              const errText = await groqRes.text();
              res.statusCode = groqRes.status;
              res.setHeader('Content-Type', 'application/json');
              res.end(errText);
              return;
            }

            if (payload.stream && groqRes.body) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache, no-transform');
              res.setHeader('Connection', 'keep-alive');

              const reader = groqRes.body.getReader();
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                res.write(Buffer.from(value));
              }
              res.end();
            } else {
              const data = await groqRes.json();
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
            }
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: { message: err.message || 'Server AI mentor proxy failed' },
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const groqApiKey = env.GROQ_API_KEY || process.env.GROQ_API_KEY || '';

  return {
    plugins: [react(), groqMentorServerPlugin(groqApiKey)],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
        },
      },
    },
  };
});
