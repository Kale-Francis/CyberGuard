const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.GOOGLE_APP_PASSWORD
    },
    // Add timeouts to prevent hanging in serverless environment
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000
});

const canSend = process.env.SMTP_USER && process.env.GOOGLE_APP_PASSWORD;

// ── Shared logo block (using bulletproof HTML table for all email clients) ──
const LOGO_HTML = `
<table border="0" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
  <tr>
    <td align="center" valign="middle" width="38" height="38" style="background-color:#000000; border:2px solid #FF5722; border-radius:7px; text-align:center;">
      <span style="font-family:Arial, sans-serif; font-size:22px; font-weight:900; color:#FF5722; line-height:38px; display:block;">C</span>
    </td>
    <td valign="middle" style="padding-left:12px;">
      <span style="font-family:'Courier New',Courier,monospace; font-weight:900; font-size:16px; letter-spacing:3px; color:#ffffff;">CYBER<span style="color:#FF5722;">GUARD</span></span>
    </td>
  </tr>
</table>
`;

// ── Shared wrapper ───────────────────────────────────────────────────────────
const wrap = (content) => `
<div style="background:#000; min-height:100vh; padding:40px 20px; font-family:'Courier New',Courier,monospace;">
  <div style="max-width:560px; margin:0 auto; background:#0a0a0a; border:1px solid #1a1a1a; border-radius:12px; padding:36px;">
    ${LOGO_HTML}
    ${content}
    <div style="margin-top:36px; padding-top:20px; border-top:1px solid #1a1a1a; font-size:11px; color:#444; line-height:1.6;">
      Secure transmission from <span style="color:#FF5722;">Nexonic Industries</span> · CyberGuard AI · Stay vigilant.
    </div>
  </div>
</div>
`;

// ── 1. Welcome Email ─────────────────────────────────────────────────────────
// Sent immediately on signup. No verification link (separate email handles that).
const sendWelcomeEmail = async (email) => {
    const html = wrap(`
        <h1 style="color:#FF5722; font-size:20px; letter-spacing:2px; margin:0 0 16px 0; border-bottom:1px solid #1a1a1a; padding-bottom:14px;">
            MISSION INITIALIZED
        </h1>
        <p style="color:#ccc; font-size:13px; line-height:1.8; margin:0 0 20px 0;">
            Agent, your identity has been registered in the <strong style="color:#fff;">CyberGuard</strong> mainframe.
            Check your inbox for a separate verification link to activate your clearance.
        </p>
        <div style="background:#111; border-left:3px solid #00C853; border-radius:0 6px 6px 0; padding:16px 20px; margin-bottom:20px;">
            <p style="margin:0 0 6px 0; color:#00C853; font-size:11px; letter-spacing:1px;">▶ SYSTEMS ARMED &amp; READY</p>
            <p style="margin:2px 0; color:#666; font-size:11px;">» Repository Scanning Engine: STANDBY</p>
            <p style="margin:2px 0; color:#666; font-size:11px;">» AI Threat Analysis: STANDBY</p>
            <p style="margin:2px 0; color:#666; font-size:11px;">» Secret Detector: STANDBY</p>
        </div>
        <p style="color:#666; font-size:12px; line-height:1.7; margin:0;">
            Once verified, link your GitHub account in the Command Center to import repositories and run your first threat scan.
        </p>
    `);

    if (!canSend) {
        console.warn(`[CyberGuard] Email skipped (Credentials Missing) → ${email}`);
        return;
    }

    try {
        await transporter.sendMail({
            from: `"CyberGuard" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Mission Initialized | CyberGuard AI',
            html
        });
        console.log(`[CyberGuard] Welcome email → ${email}`);
    } catch (err) {
        console.error(`[CyberGuard] Welcome email failed:`, err.message);
    }
};

// ── 2. Verification Email ────────────────────────────────────────────────────
// Sent with the Supabase-generated signup link.
const sendVerificationEmail = async (email, verificationLink) => {
    const html = wrap(`
        <h1 style="color:#FF5722; font-size:20px; letter-spacing:2px; margin:0 0 16px 0; border-bottom:1px solid #1a1a1a; padding-bottom:14px;">
            VERIFY IDENTITY
        </h1>
        <p style="color:#ccc; font-size:13px; line-height:1.8; margin:0 0 24px 0;">
            Agent <strong style="color:#fff;">${email}</strong>, your clearance request is pending identity verification.
            Click the button below to authenticate and activate your access to the mainframe.
        </p>
        <div style="text-align:center; margin:28px 0;">
            <a href="${verificationLink}"
               style="display:inline-block; background:#FF5722; color:#000; font-family:'Courier New',Courier,monospace; font-weight:900; font-size:13px; letter-spacing:2px; padding:14px 32px; border-radius:6px; text-decoration:none;">
                VERIFY IDENTITY →
            </a>
        </div>
        <div style="background:#111; border-left:3px solid #FF5722; border-radius:0 6px 6px 0; padding:14px 18px; margin-bottom:12px;">
            <p style="margin:0; color:#666; font-size:11px; line-height:1.7;">
                ⚠ This link expires in <strong style="color:#FF5722;">24 hours</strong>.<br>
                If you did not create a CyberGuard account, ignore this message.
            </p>
        </div>
        <p style="color:#444; font-size:11px; word-break:break-all; margin:16px 0 0 0;">
            Or copy this URL: ${verificationLink}
        </p>
    `);

    if (!canSend) {
        console.warn(`[CyberGuard] Verification skipped (Credentials Missing) → ${email}`);
        return;
    }

    try {
        await transporter.sendMail({
            from: `"CyberGuard" <${process.env.SMTP_USER}>`,
            to: email,
            subject: '⚡ Verify Your Identity | CyberGuard AI',
            html
        });
        console.log(`[CyberGuard] Verification email → ${email}`);
    } catch (err) {
        console.error(`[CyberGuard] Verification email failed:`, err.message);
    }
};

// ── 3. Support Email ─────────────────────────────────────────────────────────
// Sent to the system administrator when a user asks for help.
const sendSupportEmail = async (userEmail, message, username) => {
    const html = wrap(`
        <h1 style="color:#FF5722; font-size:20px; letter-spacing:2px; margin:0 0 16px 0; border-bottom:1px solid #1a1a1a; padding-bottom:14px;">
            SUPPORT REQUEST RECEIVED
        </h1>
        <div style="background:#111; border-left:3px solid #FF5722; padding:16px 20px; margin-bottom:20px;">
            <p style="margin:0 0 8px 0; color:#fff; font-size:12px; font-weight:bold;">FROM: ${username || 'Unknown Agent'} (${userEmail})</p>
            <p style="margin:0; color:#ccc; font-size:13px; font-family:monospace; line-height:1.6; white-space:pre-wrap;">
                ${message}
            </p>
        </div>
        <p style="color:#666; font-size:11px;">
            This message was generated from the CyberGuard Dashboard Help System.
        </p>
    `);

    if (!canSend) {
        console.warn(`[CyberGuard] Support email skipped (Credentials Missing)`);
        return;
    }

    try {
        await transporter.sendMail({
            from: `"CyberGuard Support" <${process.env.SMTP_USER}>`,
            to: process.env.SMTP_USER, // Send to yourself
            replyTo: userEmail,       // Set replyTo to the user
            subject: `HELP REQUEST: ${username || userEmail} | CyberGuard`,
            html
        });
        console.log(`[CyberGuard] Support email dispatched from ${userEmail}`);
    } catch (err) {
        console.error(`[CyberGuard] Support email failed:`, err.message);
        throw err;
    }
};

module.exports = { sendWelcomeEmail, sendVerificationEmail, sendSupportEmail };
