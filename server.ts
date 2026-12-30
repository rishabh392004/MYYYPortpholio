import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { aboutPayload, achievementsPayload, projectsPayload } from './server/portfolioData.ts';
import { getGitHubActivity, getLeetCodeStats } from './server/external.ts';
import { contactSchema, createRateLimiter, sanitizeHeaderText } from './server/validators.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT ?? 3000);

const contactLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 10 * 60 * 1000,
});

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Portfolio-API', 'rishabh-v1');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: 'ok',
      service: 'rishabh-portfolio-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/about', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).json(aboutPayload);
  });

  app.get('/api/projects', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const filtered =
      category && category.toLowerCase() !== 'all'
        ? projectsPayload.filter((p) => p.category.toLowerCase() === category.toLowerCase())
        : projectsPayload;

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).json({
      count: filtered.length,
      category: category || 'All',
      projects: filtered,
    });
  });

  app.get('/api/achievements', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.status(200).json(achievementsPayload);
  });

  app.get('/api/github', async (_req, res) => {
    try {
      const data = await getGitHubActivity();
      res.setHeader('X-Cache', data.cached ? 'HIT' : 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.status(200).json(data);
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        error: 'Unable to fetch GitHub activity right now.',
        profileUrl: 'https://github.com/rishabh392004',
      });
    }
  });

  app.get('/api/leetcode', async (_req, res) => {
    try {
      const data = await getLeetCodeStats();
      res.setHeader('X-Cache', data.cached ? 'HIT' : 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.status(200).json(data);
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        error: 'Unable to fetch LeetCode stats right now.',
        profileUrl: 'https://leetcode.com/u/rishabhgupta39/',
      });
    }
  });

  app.post('/api/contact', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const ip = getClientIp(req);
    const rate = contactLimiter.check(ip);
    res.setHeader('X-RateLimit-Limit', '5');
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));

    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({
        error: 'Too many requests. Please wait before trying again.',
        retryAfterSeconds: rate.retryAfterSeconds,
      });
      return;
    }

    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'body');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        error: 'Validation failed.',
        fields: fieldErrors,
      });
      return;
    }

    const { name, email, message, website } = parsed.data;

    // Honeypot check: quietly acknowledge spam without forwarding email.
    if (website && website.trim().length > 0) {
      res.status(200).json({
        ok: true,
        delivery: 'filtered',
        message: 'Message received.',
      });
      return;
    }

    const safeName = sanitizeHeaderText(name);
    const safeEmail = sanitizeHeaderText(email);
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || aboutPayload.email;
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio API <onboarding@resend.dev>';

    if (resendKey) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            reply_to: safeEmail,
            subject: `Portfolio contact from ${safeName}`,
            text: `Name: ${safeName}\nEmail: ${safeEmail}\n\n${message}`,
          }),
        });

        if (!emailRes.ok) {
          res.status(502).json({
            ok: false,
            delivery: 'provider_error',
            error: 'Email delivery failed. Please email rishabhguptkd@gmail.com directly.',
          });
          return;
        }

        res.status(201).json({
          ok: true,
          delivery: 'email_sent',
          to: toEmail,
          message: 'Your message was delivered via email.',
          receivedAt: new Date().toISOString(),
        });
        return;
      } catch {
        res.status(502).json({
          ok: false,
          delivery: 'provider_error',
          error: 'Could not reach the email provider. Please use the direct email link.',
        });
        return;
      }
    }

    res.status(202).json({
      ok: true,
      delivery: 'draft_ready',
      to: toEmail,
      message:
        'Message validated on the server. Outbound email is not configured on this preview server yet — open the pre-filled email draft below to send it directly.',
      receivedAt: new Date().toISOString(),
    });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  // Handle malformed JSON bodies cleanly.
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio API server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
