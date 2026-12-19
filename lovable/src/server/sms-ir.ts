import { z } from "zod";

const apiKey = z
  .string()
  .trim()
  .min(1)
  .max(256)
  .regex(/^[!-~]+$/);
const templateId = z
  .string()
  .trim()
  .regex(/^[1-9]\d{0,9}$/)
  .transform(Number)
  .pipe(z.number().int().max(2147483647));
const parameter = z
  .string()
  .trim()
  .regex(/^[A-Za-z][A-Za-z0-9_]{0,24}$/);
const delivery = z.object({
  status: z.literal(1),
  data: z.object({ messageId: z.number().int().positive() }),
});

type SmsIrConfig = { apiKey: string; templateId: number; codeParameter: string };

export function readSmsIrConfig(
  mode: "sandbox" | "live",
  env: NodeJS.ProcessEnv = process.env,
): SmsIrConfig | undefined {
  const configured = apiKey.safeParse(
    env[mode === "sandbox" ? "MANISA_SMSIR_SANDBOX_KEY" : "MANISA_SMSIR_API_KEY"],
  );
  if (!configured.success) return undefined;
  if (mode === "sandbox") {
    return { apiKey: configured.data, templateId: 123456, codeParameter: "CODE" };
  }

  const template = templateId.safeParse(env["MANISA_SMSIR_TEMPLATE_ID"]);
  const codeParameter = parameter.safeParse(env["MANISA_SMSIR_CODE_PARAMETER"] ?? "CODE");
  if (!template.success || !codeParameter.success) return undefined;
  return { apiKey: configured.data, templateId: template.data, codeParameter: codeParameter.data };
}

function smsIrMobile(value: string) {
  const digits = value.trim().replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
  const localPart = /^(?:0|\+98|0098)?(9\d{9})$/.exec(digits)?.[1];
  if (!localPart) throw new Error("Provide a valid Iranian mobile number.");
  return localPart;
}

export async function sendSmsIrCode(
  config: SmsIrConfig,
  recipient: string,
  code: string,
  request: typeof fetch = fetch,
) {
  const mobile = smsIrMobile(recipient);
  if (!/^\d{6}$/.test(code)) throw new Error("Provide a six-digit verification code.");
  let response: Response;
  try {
    response = await request("https://api.sms.ir/v1/send/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-API-KEY": config.apiKey,
      },
      body: JSON.stringify({
        mobile,
        templateId: config.templateId,
        parameters: [{ name: config.codeParameter, value: code }],
      }),
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error("The SMS.ir Verify service could not be reached.");
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error(`SMS.ir Verify rejected the request (HTTP ${response.status}).`);
  }

  const result = delivery.safeParse(await response.json().catch(() => undefined));
  if (!result.success) throw new Error("SMS.ir Verify did not accept the message.");
  return result.data.data.messageId;
}
