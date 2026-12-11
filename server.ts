import 'dotenv/config';
import express, { Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf-8')
) as { projectId: string };

const PORT = 3000;

// Guarded Firebase Admin init using projectId only (verifyIdToken requires no IAM roles)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildTribePassEmail(params: {
  displayName: string;
  memberId: string;
  email: string;
  balance: number;
  phone?: string;
}) {
  const safeName = escapeHtml(params.displayName);
  const safeMemberId = escapeHtml(params.memberId);
  const safeEmail = escapeHtml(params.email);
  const safePhone = params.phone ? escapeHtml(params.phone) : '';

  const subject = `Your Digital Tribe Pass (${params.memberId}) — The Tribe`;

  const text = [
    `Welcome to The Tribe, ${params.displayName}!`,
    '',
    'Here is your Digital Tribe Pass:',
    `Tribe Pass ID: ${params.memberId}`,
    `Member Email: ${params.email}`,
    ...(params.phone ? [`Phone Number: ${params.phone}`] : []),
    `Current Balance: ${params.balance} TR!BE Tokens`,
    '',
    'How to use your Tribe Pass:',
    '- Share your Pass ID at our counter at Sundaram Building, Birhata More, Bardhaman.',
    '- Earn 20 TR!BE Tokens for every Rs. 500 spent (on bills Rs. 500+) and 5 Tokens per feedback.',
    '- Redeem collected tokens toward upcoming official TR!BE merchandise.',
    '',
    'Eat. Vibe. Belong.',
    'The Tribe Cafe & Dining | +91 82500 31771',
  ].join('\n');

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F8F8F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#141413;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#523018;padding:24px 28px;color:#FFFFFF;">
          <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85;">The Tribe · Eat. Vibe. Belong.</div>
          <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:600;">Your Digital Tribe Pass</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3F3F46;">
            Hi ${safeName}, welcome to <strong>The Tribe</strong>. Your personal Tribe Pass is active and ready to use on your next visit or order.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8F8F6;border:1px solid #E4E4E7;border-radius:8px;margin-bottom:20px;">
            <tr>
              <td style="padding:18px 20px;">
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#71717A;">Tribe Pass ID</div>
                <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:22px;font-weight:700;color:#141413;margin-top:4px;">${safeMemberId}</div>
                <div style="margin-top:12px;padding-top:12px;border-top:1px solid #E4E4E7;font-size:13px;color:#3F3F46;">
                  <div><strong>TR!BE Tokens:</strong> ${params.balance} Tokens</div>
                  <div style="margin-top:4px;"><strong>Google Email:</strong> ${safeEmail}</div>
                  ${safePhone ? `<div style="margin-top:4px;"><strong>Phone Number:</strong> ${safePhone}</div>` : ''}
                </div>
              </td>
            </tr>
          </table>
          <p style="margin:0 0 10px;font-size:14px;font-weight:600;color:#141413;">How to collect tokens</p>
          <ul style="margin:0 0 20px;padding-left:18px;font-size:13px;line-height:1.6;color:#52525B;">
            <li>Share your Pass ID at billing when dining at Sundaram Building, Perbirhata.</li>
            <li>Collect 20 TR!BE Tokens for every Rs. 500 spent (on bills Rs. 500+) and 5 Tokens for every visit feedback toward upcoming official TR!BE merch.</li>
          </ul>
          <p style="margin:0;font-size:12px;color:#71717A;border-top:1px solid #E4E4E7;padding-top:16px;">
            The Tribe · Sundaram Building, Birhata More, Sadharghat Road, Alisha, Bardhaman 713103 · +91 82500 31771
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();

  return { subject, text, html };
}

async function sendPassEmailViaProvider(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ sent: boolean; configured: boolean; provider?: string; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || '465');
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    (smtpUser ? `The Tribe <${smtpUser}>` : '');

  if (smtpHost && smtpUser && smtpPass) {
    const resolvedPass = smtpHost.toLowerCase().includes('gmail.com')
      ? smtpPass.replace(/\s+/g, '')
      : smtpPass;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 465,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: resolvedPass,
      },
    });

    await transporter.sendMail({
      from: fromAddress || smtpUser,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return { sent: true, configured: true, provider: 'smtp' };
  }

  if (resendKey && fromAddress) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return {
        sent: false,
        configured: true,
        provider: 'resend',
        error: `Email provider returned ${response.status}${detail ? `: ${detail}` : ''}`,
      };
    }

    return { sent: true, configured: true, provider: 'resend' };
  }

  return {
    sent: false,
    configured: false,
    error: 'Email delivery credentials are not configured in server environment secrets.',
  };
}

// Per-user cooldown to prevent repeated automated email blasts (30 seconds)
const lastSentByUid = new Map<string, number>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  let lastVerifyCheckAt = 0;
  let lastVerifyResult: { configured: boolean; provider?: string; smtpReady?: boolean; errorCode?: string } | null = null;

  app.get('/api/email-status', async (req: Request, res: Response) => {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const fromAddress =
      process.env.SMTP_FROM?.trim() ||
      process.env.EMAIL_FROM?.trim() ||
      (process.env.SMTP_USER?.trim() ? `The Tribe <${process.env.SMTP_USER.trim()}>` : '');
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT || '465');
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();

    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
    const hasResend = Boolean(resendKey && fromAddress);

    if (!hasSmtp && !hasResend) {
      res.json({ configured: false });
      return;
    }

    if (req.query.verify === '1' && hasSmtp && smtpUser && smtpPass) {
      const now = Date.now();
      if (lastVerifyResult && now - lastVerifyCheckAt < 60_000) {
        res.json(lastVerifyResult);
        return;
      }

      const resolvedPass = smtpHost.toLowerCase().includes('gmail.com')
        ? smtpPass.replace(/\s+/g, '')
        : smtpPass;

      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: Number.isFinite(smtpPort) ? smtpPort : 465,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: resolvedPass },
        });
        await transporter.verify();
        lastVerifyResult = { configured: true, provider: 'smtp', smtpReady: true };
      } catch (err: unknown) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code || 'SMTP_ERROR')
            : 'SMTP_ERROR';
        lastVerifyResult = { configured: true, provider: 'smtp', smtpReady: false, errorCode: code };
      }
      lastVerifyCheckAt = now;
      res.json(lastVerifyResult);
      return;
    }

    res.json({
      configured: true,
      provider: hasSmtp ? 'smtp' : 'resend',
    });
  });

  app.post('/api/send-tribe-pass-email', async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Authorization Bearer token.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    let decoded;
    try {
      decoded = await adminAuth.verifyIdToken(idToken);
    } catch {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }

    const verifiedEmail = typeof decoded.email === 'string' ? decoded.email.trim() : '';
    if (!verifiedEmail || !decoded.email_verified) {
      res.status(400).json({ error: 'A verified Google email address is required.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const memberId = typeof body.memberId === 'string' ? body.memberId.trim() : '';
    const displayName =
      typeof body.displayName === 'string' && body.displayName.trim().length > 0
        ? body.displayName.trim().slice(0, 80)
        : verifiedEmail.split('@')[0] || 'Tribe Member';
    const balance =
      typeof body.balance === 'number' && Number.isFinite(body.balance) && body.balance >= 0
        ? Math.min(1000000, Math.round(body.balance))
        : 50;
    const phone =
      typeof body.phone === 'string' ? body.phone.trim().slice(0, 24) : '';
    const force = body.force === true;

    if (!/^TRB-7131-[A-Z0-9]+$/.test(memberId)) {
      res.status(400).json({ error: 'Valid Tribe Pass ID is required.' });
      return;
    }

    const now = Date.now();
    const lastSent = lastSentByUid.get(decoded.uid) || 0;
    if (!force && now - lastSent < 30_000) {
      res.json({
        sent: false,
        configured: true,
        skippedCooldown: true,
        recipient: verifiedEmail,
      });
      return;
    }

    try {
      const content = buildTribePassEmail({
        displayName,
        memberId,
        email: verifiedEmail,
        balance,
        phone: phone || undefined,
      });

      const outcome = await sendPassEmailViaProvider({
        to: verifiedEmail,
        ...content,
      });

      if (outcome.sent) {
        lastSentByUid.set(decoded.uid, now);
      }

      res.json({
        sent: outcome.sent,
        configured: outcome.configured,
        recipient: verifiedEmail,
        provider: outcome.provider,
        message: outcome.error,
      });
    } catch (error) {
      console.error('Error sending Tribe Pass email:', error);
      res.status(500).json({
        sent: false,
        configured: true,
        error: 'Failed to send Tribe Pass email. Please check email server settings.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Tribe server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
