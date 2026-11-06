import { z } from "zod";

const time24h = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const kioskInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(300),
  openTime: time24h,
  closeTime: time24h,
}).strict().refine((kiosk) => kiosk.closeTime > kiosk.openTime, {
  message: "Closing time must be after opening time.",
});
