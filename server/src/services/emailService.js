import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { buildContactEmailTemplate } from '../templates/contactNotification.js';

export async function sendContactNotificationEmail(inquiry) {
  const template = buildContactEmailTemplate({
    name: inquiry.name,
    email: inquiry.email,
    subject: inquiry.subject,
    message: inquiry.message,
    submittedAt: inquiry.createdAt?.toISOString?.() || new Date().toISOString(),
  });

  // 1. Resend API integration when API key is configured
  if (env.email.providerApiKey && !env.isTest) {
    try {
      const resend = new Resend(env.email.providerApiKey);
      await resend.emails.send({
        from: env.email.from,
        to: env.email.to,
        replyTo: inquiry.email,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });
      return 'sent';
    } catch (error) {
      console.error('[Email Resend Error]', error?.message || error);
      return 'failed';
    }
  }

  // 2. SMTP fallback via Nodemailer if SMTP credentials are configured
  if (env.email.smtpHost && env.email.smtpUser && env.email.smtpPass && !env.isTest) {
    try {
      const transporter = nodemailer.createTransport({
        host: env.email.smtpHost,
        port: env.email.smtpPort,
        secure: env.email.smtpPort === 465,
        auth: {
          user: env.email.smtpUser,
          pass: env.email.smtpPass,
        },
      });

      await transporter.sendMail({
        from: env.email.from,
        to: env.email.to,
        replyTo: inquiry.email,
        subject: template.subject,
        text: template.text,
        html: template.html,
      });
      return 'sent';
    } catch (error) {
      console.error('[Email SMTP Error]', error?.message || error);
      return 'failed';
    }
  }

  // 3. No external email credentials configured (e.g., local dev / CI)
  return 'skipped';
}

