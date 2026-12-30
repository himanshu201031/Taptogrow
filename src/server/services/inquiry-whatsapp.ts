// Sends each stand request to the owner's WhatsApp through the CallMeBot API.
// The request is still saved in the inquiries table, so a send failure never loses a lead.

interface InquiryDetails {
  name: string;
  shop: string;
  phone: string;
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function sendInquiryWhatsApp(inquiry: InquiryDetails): Promise<void> {
  const apiKey = process.env.WHATSAPP_APIKEY?.trim();
  if (!apiKey) return;

  const to = process.env.WHATSAPP_TO?.trim() || '+917075785440';

  const text = [
    'New stand request from the website',
    `Name: ${oneLine(inquiry.name)}`,
    `Business name: ${oneLine(inquiry.shop)}`,
    `Phone: ${oneLine(inquiry.phone)}`,
  ].join('\n');

  const url =
    'https://api.callmebot.com/whatsapp.php' +
    `?phone=${encodeURIComponent(to)}` +
    `&text=${encodeURIComponent(text)}` +
    `&apikey=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const detail = await response.text().catch(() => '');
    if (!response.ok || /error/i.test(detail)) {
      console.error('Inquiry WhatsApp failed:', response.status, detail);
    }
  } catch (error) {
    console.error('Inquiry WhatsApp failed:', error);
  }
}
