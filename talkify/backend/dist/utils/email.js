"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendWelcomeEmail = exports.sendOTPEmail = exports.generateOTP = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const hasSmtpCredentials = () => {
    return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
};
// Create transporter
const createTransporter = () => {
    const port = parseInt(process.env.SMTP_PORT || '587');
    return nodemailer_1.default.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};
// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
exports.generateOTP = generateOTP;
// Send OTP email
const sendOTPEmail = async (email, otp, name) => {
    try {
        if (!hasSmtpCredentials()) {
            console.warn('⚠️ SMTP credentials missing. OTP email skipped in local mode.');
            console.log(`🔐 Dev OTP for ${email}: ${otp}`);
            return true;
        }
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.FROM_NAME || 'Talkify AI'}" <${process.env.FROM_EMAIL || 'noreply@talkify.ai'}>`,
            to: email,
            subject: 'Your Talkify Verification Code',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Talkify Verification</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0B0D10; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background: #12151C; border-radius: 16px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #29BFFF 0%, #4F8CFF 100%); padding: 40px 20px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 28px; }
            .content { padding: 40px 30px; color: #F4F6FF; }
            .otp-box { background: rgba(41, 191, 255, 0.1); border: 2px solid #29BFFF; border-radius: 12px; padding: 30px; text-align: center; margin: 30px 0; }
            .otp-code { font-size: 48px; font-weight: bold; color: #29BFFF; letter-spacing: 8px; font-family: monospace; }
            .footer { padding: 20px 30px; text-align: center; color: #A7B0C8; font-size: 12px; border-top: 1px solid rgba(255,255,255,0.1); }
            .button { display: inline-block; background: linear-gradient(135deg, #29BFFF 0%, #4F8CFF 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎙️ Talkify</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 10px 0 0 0;">AI-Powered Language Learning</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0;">Hello ${name || 'there'}! 👋</h2>
              <p>Thank you for joining Talkify! To complete your registration, please use the verification code below:</p>
              
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
                <p style="margin: 15px 0 0 0; color: #A7B0C8; font-size: 14px;">This code expires in 10 minutes</p>
              </div>
              
              <p>If you didn't request this code, you can safely ignore this email.</p>
              
              <p style="margin-top: 30px;">Happy learning!<br><strong>The Talkify Team</strong></p>
            </div>
            <div class="footer">
              <p>© 2026 Talkify AI. All rights reserved.</p>
              <p>This is an automated email, please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `
        };
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to ${email}`);
        return true;
    }
    catch (error) {
        console.error('❌ Error sending OTP email:', error);
        return false;
    }
};
exports.sendOTPEmail = sendOTPEmail;
// Send welcome email
const sendWelcomeEmail = async (email, name) => {
    try {
        if (!hasSmtpCredentials()) {
            console.warn('⚠️ SMTP credentials missing. Welcome email skipped in local mode.');
            return true;
        }
        const transporter = createTransporter();
        const mailOptions = {
            from: `"${process.env.FROM_NAME || 'Talkify AI'}" <${process.env.FROM_EMAIL || 'noreply@talkify.ai'}>`,
            to: email,
            subject: 'Welcome to Talkify! 🎉',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', sans-serif; background: #0B0D10; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background: #12151C; border-radius: 16px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #29BFFF 0%, #4F8CFF 100%); padding: 40px; text-align: center; }
            .content { padding: 40px; color: #F4F6FF; }
            .feature { background: rgba(255,255,255,0.05); padding: 20px; border-radius: 12px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="color: white; margin: 0;">Welcome to Talkify! 🎙️</h1>
            </div>
            <div class="content">
              <h2>Hi ${name || 'there'}! 👋</h2>
              <p>We're thrilled to have you on board. Get ready to transform your language learning journey with AI!</p>
              
              <div class="feature">
                <h3>🎯 Personalized Learning</h3>
                <p style="color: #A7B0C8;">AI-powered lessons tailored to your level and goals.</p>
              </div>
              
              <div class="feature">
                <h3>🔊 Voice Cloning</h3>
                <p style="color: #A7B0C8;">Practice with your own voice or native speaker voices.</p>
              </div>
              
              <div class="feature">
                <h3>🌐 Real-time Translation</h3>
                <p style="color: #A7B0C8;">Translate and learn in 50+ languages instantly.</p>
              </div>
              
              <p style="margin-top: 30px;">Start your first lesson today!</p>
              <p><strong>The Talkify Team</strong></p>
            </div>
          </div>
        </body>
        </html>
      `
        };
        await transporter.sendMail(mailOptions);
        return true;
    }
    catch (error) {
        console.error('Error sending welcome email:', error);
        return false;
    }
};
exports.sendWelcomeEmail = sendWelcomeEmail;
//# sourceMappingURL=email.js.map