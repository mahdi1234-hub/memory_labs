import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

export async function sendOTPEmail(email: string, otp: string) {
  const mailOptions = {
    from: `"Memory Labs" <${process.env.SMTP_EMAIL}>`,
    to: email,
    subject: "Your Memory Labs Login Code",
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px; background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%); border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #a78bfa; font-size: 28px; margin: 0; letter-spacing: -0.5px;">Memory Labs</h1>
          <p style="color: #6b7280; font-size: 14px; margin-top: 8px;">Powered by Lyra AI</p>
        </div>
        <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(167,139,250,0.2); border-radius: 12px; padding: 32px; text-align: center;">
          <p style="color: #d1d5db; font-size: 15px; margin: 0 0 24px 0;">Your verification code is:</p>
          <div style="background: rgba(167,139,250,0.1); border: 2px solid rgba(167,139,250,0.3); border-radius: 12px; padding: 20px; margin: 0 auto; max-width: 200px;">
            <span style="color: #a78bfa; font-size: 36px; font-weight: 700; letter-spacing: 8px; font-family: monospace;">${otp}</span>
          </div>
          <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">This code expires in 10 minutes.</p>
        </div>
        <p style="color: #4b5563; font-size: 12px; text-align: center; margin-top: 24px;">If you didn't request this code, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}
