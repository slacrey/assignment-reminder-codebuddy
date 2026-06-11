import nodemailer from 'nodemailer';
import { Notifier, NotificationMessage } from './types';

export class EmailNotifier implements Notifier {
  channel = 'email';
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.qq.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    });
  }

  async send(message: NotificationMessage): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: message.to,
        subject: message.subject,
        text: message.body,
      });
      console.log(`[Email] Sent to ${message.to}`);
      return true;
    } catch (error) {
      console.error(`[Email] Failed to send to ${message.to}:`, error);
      return false;
    }
  }
}
