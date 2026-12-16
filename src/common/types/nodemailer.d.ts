declare module 'nodemailer' {
  interface MailOptions {
    from?: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  }
  interface Transporter {
    sendMail(options: MailOptions): Promise<unknown>;
  }
  const nodemailer: {
    createTransport(options: {
      service: string;
      auth: { user: string; pass: string };
    }): Transporter;
  };
  export default nodemailer;
}
