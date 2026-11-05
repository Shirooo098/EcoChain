import { SMSVerificationEngine } from "./sms-verification.module";
import {
  SemaphoreNetworkAdapter,
  InMemoryTestAdapter,
  LocalConsoleAdapter,
  SMSGatewayAdapter,
} from "./gateway.adapter";

export * from "./types";

export * from "./gateway.adapter";

export * from "./sms-verification.module";

/** Automatically select the gateway without changing production's Semaphore path. */
export const createSMSGateway = (
  env: NodeJS.ProcessEnv = process.env,
): SMSGatewayAdapter => {
  if (env.NODE_ENV === "test" || env.VITEST === "true") {
    return new InMemoryTestAdapter();
  }

  if (env.NODE_ENV === "development") return new LocalConsoleAdapter();

  return new SemaphoreNetworkAdapter(undefined, undefined, env);
};

export const smsGateway: SMSGatewayAdapter = createSMSGateway();

/**
 * Default pre-configured singleton instance of the deep SMS Verification Module.
 */
export const smsVerification = new SMSVerificationEngine(smsGateway);
