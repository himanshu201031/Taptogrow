import { adminRoute, json } from '@/server/http.ts';
import { listInquiries } from '@/server/services/inquiries.ts';

export const GET = adminRoute(async () => json({ inquiries: await listInquiries() }));
