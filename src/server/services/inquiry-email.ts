// Sends each price/stand request to the team inbox through Resend's HTTP API.
// The request is still saved in the inquiries table, so a mail failure never loses a lead.

interface InquiryDetails {
  name: string;
  shop: string;
  phone: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function sendInquiryEmail(inquiry: InquiryDetails): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const to = process.env.INQUIRY_TO_EMAIL?.trim() || process.env.SUPPORT_EMAIL?.trim() || 'support@premdivyan.dev';
  const from = process.env.INQUIRY_FROM_EMAIL?.trim() || 'Taptogrow <onboarding@resend.dev>';

  const name = oneLine(inquiry.name);
  const shop = oneLine(inquiry.shop);
  const phone = oneLine(inquiry.phone);

  const text = [
    'New stand request from the website',
    '',
    `Name: ${name}`,
    `Business name: ${shop}`,
    `Phone: ${phone}`,
    '',
    'Call the owner to plan the QR stand and visit the shop.',
  ].join('\n');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#1C1C1C;line-height:1.5">
      <h2 style="margin:0 0 12px">New stand request</h2>
      <p style="margin:0 0 16px">Someone wants a Taptogrow QR stand.</p>
      <table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
        <tr><td style="color:#5E5E5E">Name</td><td><strong>${escapeHtml(name)}</strong></td></tr>
        <tr><td style="color:#5E5E5E">Business name</td><td><strong>${escapeHtml(shop)}</strong></td></tr>
        <tr><td style="color:#5E5E5E">Phone</td><td><a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ''))}"><strong>${escapeHtml(phone)}</strong></a></td></tr>
      </table>
      <p style="margin:16px 0 0">Call the owner to plan the QR stand and visit the shop.</p>
    </div>
  `.trim();

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `New stand request: ${shop} (${name})`,
        text,
        html,
      }),
      // Never let a slow mail API hold the visitor's form request open.
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Inquiry email failed:', response.status, detail);
    }
  } catch (error) {
    console.error('Inquiry email failed:', error);
  }
}
