import { adminRoute, json } from '@/server/http.ts';
import { getAdminOverviewStats } from '@/server/services/qr-codes.ts';

// ==================== SUPER ADMIN ROUTES ====================
export const GET = adminRoute(async () => json(await getAdminOverviewStats()));
