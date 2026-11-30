function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildContactEmailTemplate({ name, email, subject, message, submittedAt }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const timestamp = escapeHtml(submittedAt || new Date().toISOString());

  return {
    subject: `[Portfolio Inquiry] ${subject}`,
    text: [
      `New Portfolio Inquiry`,
      `From: ${name} <${email}>`,
      `Subject: ${subject}`,
      `Submitted: ${submittedAt || new Date().toISOString()}`,
      ``,
      message,
    ].join('\n'),
    html: `
      <div style="font-family: Inter, Arial, sans-serif; background:#0B0C0E; color:#F3F2ED; padding:24px; border:1px solid #242933;">
        <p style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#C8FF29; margin:0 0 12px;">
          Portfolio Contact Submission
        </p>
        <h2 style="margin:0 0 16px; font-size:18px; color:#F3F2ED;">${safeSubject}</h2>
        <p style="margin:4px 0; font-size:14px; color:#A6ACB8;"><strong>From:</strong> ${safeName} (${safeEmail})</p>
        <p style="margin:4px 0 16px; font-size:12px; color:#707784;"><strong>Received:</strong> ${timestamp}</p>
        <div style="background:#121418; border:1px solid #242933; padding:16px; font-size:14px; line-height:1.6; color:#F3F2ED;">
          ${safeMessage}
        </div>
      </div>
    `,
  };
}

