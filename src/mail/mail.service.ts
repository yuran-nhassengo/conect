import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendEmail(options: { to: string; subject: string; html: string }) {
    return this.transporter.sendMail({
      from: `"Conecta Crédito" <${process.env.MAIL_USER}>`,
      ...options,
    });
  }
}
