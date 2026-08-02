import { SMSVerificationError } from "./types";

/**
 * Structural communications Seam for delivering verification codes.
 * Guided by: "One adapter = hypothetical seam, two adapters = real seam."
 */
export interface SMSGatewayAdapter {
  readonly name: string;
  sendOTP(normalizedPhone: string, code: string, messageTemplate?: string): Promise<{ success: boolean; messageId?: string }>;
}

/**
 * Production Network Adapter:
 * Dispatches live HTTP requests targeting the external SMS Gateway (Semaphore).
 */
export class SemaphoreNetworkAdapter implements SMSGatewayAdapter {
  readonly name = "SemaphoreNetworkAdapter";
  private readonly apiKey: string;
  private readonly senderName: string;
  private readonly endpoint = "https://api.semaphore.co/api/v4/messages";

  constructor(apiKey?: string, senderName?: string) {
    this.apiKey = apiKey || process.env.SEMAPHORE_API_KEY || "TEST_API_KEY";
    this.senderName = senderName || process.env.SEMAPHORE_SENDER_NAME || "ECOCHAIN";
  }

  async sendOTP(normalizedPhone: string, code: string, messageTemplate?: string): Promise<{ success: boolean; messageId?: string }> {
    const message = messageTemplate 
      ? messageTemplate.replace("{{code}}", code)
      : `Your EcoChain verification code is ${code}. Never share this code with anyone.`;

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apikey: this.apiKey,
          number: normalizedPhone,
          message,
          sendername: this.senderName,
        }),
      });

      if (!response.ok) {
        throw new SMSVerificationError(
          "GATEWAY_UNAVAILABLE",
          `SMS Gateway (Semaphore) rejected request with HTTP ${response.status}.`
        );
      }

      const data = await response.json() as any[];
      const messageId = Array.isArray(data) && data[0]?.message_id ? String(data[0].message_id) : undefined;
      return { success: true, messageId };
    } catch (error: any) {
      if (error instanceof SMSVerificationError) throw error;
      throw new SMSVerificationError(
        "GATEWAY_UNAVAILABLE",
        `Failed to reach SMS Gateway (Semaphore): ${error.message || "Network socket error"}`
      );
    }
  }
}

/**
 * Deterministic Test Adapter:
 * Records dispatched verification messages in-memory for instant assertions in test suites.
 */
export class InMemoryTestAdapter implements SMSGatewayAdapter {
  readonly name = "InMemoryTestAdapter";
  
  public readonly sentMessages: Array<{
    phone: string;
    code: string;
    template?: string;
    timestamp: Date;
    messageId: string;
  }> = [];

  async sendOTP(normalizedPhone: string, code: string, messageTemplate?: string): Promise<{ success: boolean; messageId?: string }> {
    const messageId = `test-msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    this.sentMessages.push({
      phone: normalizedPhone,
      code,
      template: messageTemplate,
      timestamp: new Date(),
      messageId,
    });
    return { success: true, messageId };
  }

  public clear(): void {
    this.sentMessages.length = 0;
  }

  public getLatestForPhone(normalizedPhone: string) {
    return [...this.sentMessages].reverse().find(msg => msg.phone === normalizedPhone);
  }
}
