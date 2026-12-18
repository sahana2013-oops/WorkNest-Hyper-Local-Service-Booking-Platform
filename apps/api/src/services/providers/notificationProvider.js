export async function sendEmail({ to, subject, html, text }) {
  const isResend = Boolean(process.env.RESEND_API_KEY);

  if (isResend) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'WorkNest <notifications@worknest.in>',
          to: Array.isArray(to) ? to : [to],
          subject,
          html: html || `<p>${text}</p>`,
          text,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return { ok: true, id: data.id, provider: 'resend' };
      }
    } catch (err) {
      console.warn('[EMAIL] Resend call failed, falling back to console:', err.message);
    }
  }

  // Zero-Key Autonomous Console Logger Fallback
  console.log(`[EMAIL DISPATCH] [To: ${to}] [Subject: ${subject}] ${text || ''}`);
  return { ok: true, id: `mock_email_${Date.now()}`, provider: 'console' };
}

export default {
  sendEmail,
};
