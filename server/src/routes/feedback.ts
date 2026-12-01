import { Router, Request, Response } from 'express';
import nodemailer from 'nodemailer';

const router = Router();
const RECIPIENT_EMAIL = 'plantgreenineriaedutech@gmail.com';

interface FeedbackPayload {
  name?: string;
  email?: string;
  category?: string;
  rating?: number;
  message: string;
}

export const createFeedbackRouter = () => {
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { name, email, category, rating, message }: FeedbackPayload = req.body;

      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ error: 'Feedback message is required.' });
      }

      if (message.trim().length > 3000) {
        return res.status(400).json({ error: 'Message is too long (max 3000 characters).' });
      }

      const senderName = (name && name.trim()) || 'Find 11 Player';
      const senderEmail = (email && email.trim()) || '';
      const feedbackCategory = category || 'General Feedback';
      const feedbackRating = rating && rating >= 1 && rating <= 5 ? rating : null;
      const starsDisplay = feedbackRating ? '★'.repeat(feedbackRating) + '☆'.repeat(5 - feedbackRating) : 'Not rated';

      const emailSubject = `[Find 11 Feedback] ${feedbackCategory} from ${senderName}`;

      const htmlContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #05160E; color: #ECFDF5; border-radius: 16px; overflow: hidden; border: 2px solid #1F6B46;">
          <div style="background: #0B2418; padding: 24px; border-bottom: 2px solid #1F6B46; text-align: center;">
            <h1 style="margin: 0; color: #4ADE80; font-size: 26px; font-weight: 800; letter-spacing: 1px;">🎨 Find 11 — New Feedback</h1>
            <p style="margin: 6px 0 0; color: #86EFAC; font-size: 14px;">A player submitted feedback through the in-app form</p>
          </div>

          <div style="padding: 28px;">
            <div style="background: #0D291C; border: 1.5px solid #1F6B46; border-radius: 12px; padding: 18px; margin-bottom: 20px;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr>
                  <td style="padding: 6px 0; color: #86EFAC; font-weight: 600; width: 110px;">Player Name:</td>
                  <td style="padding: 6px 0; color: #ECFDF5; font-weight: 700;">${senderName}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #86EFAC; font-weight: 600;">Reply-To:</td>
                  <td style="padding: 6px 0; color: #ECFDF5;">${senderEmail ? `<a href="mailto:${senderEmail}" style="color: #4ADE80; text-decoration: none;">${senderEmail}</a>` : '<span style="color: #6EE7B7; font-style: italic;">Not provided</span>'}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #86EFAC; font-weight: 600;">Category:</td>
                  <td style="padding: 6px 0; color: #ECFDF5;"><span style="background: #14452E; border: 1px solid #22C55E; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;">${feedbackCategory}</span></td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #86EFAC; font-weight: 600;">Rating:</td>
                  <td style="padding: 6px 0; color: #FACC15; font-size: 16px;">${starsDisplay} ${feedbackRating ? `(${feedbackRating}/5)` : ''}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #86EFAC; font-weight: 600;">Submitted At:</td>
                  <td style="padding: 6px 0; color: #9CA3AF; font-size: 12px;">${new Date().toLocaleString('en-US', { timeZoneName: 'short' })}</td>
                </tr>
              </table>
            </div>

            <div style="margin-bottom: 12px;">
              <h3 style="margin: 0 0 8px; color: #86EFAC; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">Feedback Message:</h3>
              <div style="background: #081D13; border: 1.5px solid #1F6B46; border-radius: 12px; padding: 18px; white-space: pre-wrap; line-height: 1.6; color: #FFFFFF; font-size: 15px;">${escapeHtml(message.trim())}</div>
            </div>
          </div>

          <div style="background: #081D13; padding: 16px 24px; border-top: 1px solid #1F6B46; text-align: center; font-size: 12px; color: #6EE7B7;">
            Sent automatically by Find 11 Feedback Service &bull; Target: ${RECIPIENT_EMAIL}
          </div>
        </div>
      `;

      let sent = false;
      let deliveryMethod = 'none';

      // 1. Resend API
      if (process.env.RESEND_API_KEY) {
        try {
          const resendResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: process.env.RESEND_FROM_EMAIL || 'Find 11 Feedback <onboarding@resend.dev>',
              to: [RECIPIENT_EMAIL],
              reply_to: senderEmail || undefined,
              subject: emailSubject,
              html: htmlContent,
            }),
          });

          if (resendResponse.ok) {
            sent = true;
            deliveryMethod = 'resend';
            console.log('✅ Feedback email delivered via Resend to', RECIPIENT_EMAIL);
          } else {
            const errorText = await resendResponse.text();
            console.warn('⚠️ Resend API returned error:', errorText);
          }
        } catch (resendErr) {
          console.error('Failed to send via Resend:', resendErr);
        }
      }

      // 2. SMTP / Nodemailer
      if (!sent && (process.env.SMTP_USER || process.env.GMAIL_USER)) {
        try {
          const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
          const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
          const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
          const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
          const smtpSecure = smtpPort === 465;

          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpSecure,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          });

          await transporter.sendMail({
            from: `"Find 11 Feedback" <${smtpUser}>`,
            to: RECIPIENT_EMAIL,
            replyTo: senderEmail || undefined,
            subject: emailSubject,
            html: htmlContent,
            text: `Feedback from ${senderName} (${senderEmail || 'No email'}):\nCategory: ${feedbackCategory}\nRating: ${starsDisplay}\n\n${message.trim()}`,
          });

          sent = true;
          deliveryMethod = 'smtp';
          console.log('✅ Feedback email delivered via SMTP to', RECIPIENT_EMAIL);
        } catch (smtpErr) {
          console.error('Failed to send via SMTP:', smtpErr);
        }
      }

      // 3. Formspree fallback
      if (!sent && (process.env.FORMSPREE_URL || process.env.FORMSPREE_ID)) {
        try {
          const formspreeUrl = process.env.FORMSPREE_URL || `https://formspree.io/f/${process.env.FORMSPREE_ID}`;
          const formspreeRes = await fetch(formspreeUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({
              name: senderName,
              email: senderEmail,
              category: feedbackCategory,
              rating: feedbackRating,
              message: message.trim(),
              _replyto: senderEmail,
              _subject: emailSubject,
            }),
          });

          if (formspreeRes.ok) {
            sent = true;
            deliveryMethod = 'formspree';
            console.log('✅ Feedback delivered via Formspree');
          }
        } catch (formspreeErr) {
          console.error('Failed to send via Formspree:', formspreeErr);
        }
      }

      // Log in console regardless
      console.log(`📝 [NEW FEEDBACK] from ${senderName} <${senderEmail || 'none'}> [${feedbackCategory}] Rating: ${feedbackRating || 'none'}`);
      console.log(`   Message: ${message.trim().replace(/\n/g, ' ')}`);

      return res.status(200).json({
        success: true,
        message: sent
          ? 'Thank you for your feedback! It has been delivered.'
          : 'Thank you! Your feedback has been received.',
        deliveryMethod,
      });
    } catch (err: any) {
      console.error('Feedback route error:', err);
      return res.status(500).json({ error: 'Failed to process feedback. Please try again.' });
    }
  });

  return router;
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
