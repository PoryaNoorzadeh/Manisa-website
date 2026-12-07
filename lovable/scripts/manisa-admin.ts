import { randomInt } from "node:crypto";
import {
  bootstrapAdmin,
  readAuthKey,
  adminOrigin,
  recoverPrimaryAdmin,
} from "../src/server/auth.ts";
import { requireDatabase } from "../src/server/database.ts";
import { idSchema, releaseIdPart, releaseKind, usernameSchema } from "../src/lib/admin-model.ts";
import { createUpdateClient, revokeUpdateClient } from "../src/server/updates.ts";
import { readSmsIrConfig, sendSmsIrCode } from "../src/server/sms-ir.ts";

const [command, ...args] = process.argv.slice(2);

try {
  switch (command) {
    case "bootstrap":
    case "recover-primary": {
      if (!readAuthKey() || !adminOrigin())
        throw new Error("Configure MANISA_AUTH_KEY and MANISA_ADMIN_ORIGIN first.");
      const username = usernameSchema.parse(args[0]);
      const operation = command === "bootstrap" ? bootstrapAdmin : recoverPrimaryAdmin;
      const code = operation(requireDatabase(), username);
      console.log("Admin login: " + adminOrigin() + "/admin/login");
      console.log("Username: " + username);
      console.log("One-time activation code (24 hours): " + code);
      break;
    }
    case "create-update-client": {
      const kind = releaseKind.parse(args[0]);
      const target = releaseIdPart.parse(args[1]);
      const variant = releaseIdPart.parse(args[2]);
      const label = args[3]?.trim();
      if (!label || label.length > 100)
        throw new Error("Provide a client label (1–100 characters).");
      const client = createUpdateClient(requireDatabase(), { kind, target, variant }, label);
      console.log("Client ID: " + client.id);
      console.log("Bearer token (stored once): " + client.token);
      break;
    }
    case "revoke-update-client": {
      revokeUpdateClient(requireDatabase(), idSchema.parse(args[0]));
      console.log("Update client revoked.");
      break;
    }
    case "check-sms": {
      console.log(
        "SMS.ir sandbox: " +
          (readSmsIrConfig("sandbox") ? "configured" : "missing sandbox API key"),
      );
      console.log(
        "SMS.ir live: " +
          (readSmsIrConfig("live") ? "configured" : "missing or invalid live settings"),
      );
      break;
    }
    case "test-sms": {
      if (args.length > 1 || (args[0] !== undefined && args[0] !== "--live")) {
        throw new Error("Usage: npm run operator -- test-sms [--live]");
      }
      const mode = args[0] === "--live" ? "live" : "sandbox";
      const config = readSmsIrConfig(mode);
      if (!config) throw new Error(`Configure the SMS.ir ${mode} account first.`);
      const recipient = process.env["MANISA_SMS_TEST_RECIPIENT"];
      if (!recipient)
        throw new Error("Set MANISA_SMS_TEST_RECIPIENT to a number authorized for testing.");
      const code = String(randomInt(1000000)).padStart(6, "0");
      const messageId = await sendSmsIrCode(config, recipient, code);
      console.log(`SMS.ir ${mode} Verify accepted the request. Message ID: ${messageId}`);
      break;
    }
    default:
      throw new Error(
        "Usage: npm run operator -- bootstrap USER | recover-primary USER | create-update-client KIND TARGET VARIANT LABEL | revoke-update-client UUID | check-sms | test-sms [--live]",
      );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : "Management command failed.");
  process.exitCode = 1;
}
