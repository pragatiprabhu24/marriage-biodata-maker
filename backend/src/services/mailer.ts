import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface Mail { to: string; subject: string; text: string; html: string }

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

export const mailEnabled = Boolean(transport);

/**
 * Sends an email. Without SMTP configured:
 * - development: prints the message to the server console so the flow can be tested locally;
 * - production: logs that mail is not configured (never the content, which may hold secrets).
 */
export async function sendMail(mail: Mail): Promise<void> {
  if (transport) {
    await transport.sendMail({ from: env.MAIL_FROM, ...mail });
    return;
  }
  if (env.isProd) {
    console.error('[mail] SMTP is not configured; email was not sent.');
    return;
  }
  console.info(`\n[mail:dev] SMTP not configured. Email that would be sent:\n  To: ${mail.to}\n  Subject: ${mail.subject}\n\n${mail.text}\n`);
}
