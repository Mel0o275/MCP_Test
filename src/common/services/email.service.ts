import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  constructor(private readonly config: ConfigService) {}

  private transporter() {
    const user = this.config.get<string>('EMAIL_USER');
    const password = this.config.get<string>('EMAIL_PASSWORD');
    if (!user || !password)
      throw new Error(
        'EMAIL_USER and EMAIL_PASSWORD are required for email delivery',
      );
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass: password },
    });
  }

  sendOtpEmail(to: string, otp: string) {
    return this.transporter().sendMail({
      from: this.config.get<string>('EMAIL_USER'),
      to,
      subject: 'Your OTP Code',
      text: `Your OTP code is: ${otp}`,
      html: `<p>Use this one-time password to verify your email:</p><strong>${otp}</strong><p>This code expires shortly.</p>`,
    });
  }

  sendResetPasswordEmail(to: string, link: string) {
    return this.transporter().sendMail({
      from: this.config.get<string>('EMAIL_USER'),
      to,
      subject: 'Password Reset Request',
      text: `Copy and paste this link in your browser: ${link}`,
      html: `<p>You requested a password reset.</p><p><a href="${link}">Reset password</a></p><p>This link expires in 1 hour.</p>`,
    });
  }
}
