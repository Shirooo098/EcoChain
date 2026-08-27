import { apiRequest } from "./client";

export interface DepositPass {
  depositPass: string;
  expiresAt: string;
}
export const createDepositPass = (): Promise<DepositPass> =>
  apiRequest<DepositPass>("/api/v1/user/deposit-pass", { method: "POST" });
