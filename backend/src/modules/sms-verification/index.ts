import { SMSVerificationEngine } from "./sms-verification.module";
import { SemaphoreNetworkAdapter, InMemoryTestAdapter, SMSGatewayAdapter } from "./gateway.adapter";

export * from "./types";
export * from "./gateway.adapter";
export * from "./sms-verification.module";

/**
 * Automatically select gateway adapter based on environment deployment:
 * Test suites receive deterministic InMemoryTestAdapter; production deployments utilize live SemaphoreNetworkAdapter.
 */
const defaultGateway: SMSGatewayAdapter =
  process.env.NODE_ENV === "test" || process.env.VITEST
    ? new InMemoryTestAdapter()
    : new SemaphoreNetworkAdapter();

/**
 * Default pre-configured singleton instance of the deep SMS Verification Module.
 */
export const smsVerification = new SMSVerificationEngine(defaultGateway);
