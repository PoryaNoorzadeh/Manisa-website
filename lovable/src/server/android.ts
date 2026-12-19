import { execFile } from "node:child_process";
import { isAbsolute } from "node:path";
import { promisify } from "node:util";
import { sha256Schema, type ReleaseManifest } from "../lib/admin-model.ts";
import { InputError } from "./database.ts";

const run = promisify(execFile);

export async function verifyAndroidArtifact(filename: string, manifest: ReleaseManifest) {
  const signers = process.env["MANISA_ANDROID_SIGNERS"];
  const apksigner = process.env["MANISA_APKSIGNER_PATH"];
  const aapt2 = process.env["MANISA_AAPT2_PATH"];
  if (!signers || !apksigner || !aapt2 || !isAbsolute(apksigner) || !isAbsolute(aapt2)) {
    throw new InputError("اعتبارسنجی اندروید هنوز برای این محیط تنظیم نشده است.", 503);
  }
  const fingerprint: unknown = JSON.parse(signers)?.[manifest.target];
  if (!sha256Schema.safeParse(fingerprint).success) {
    throw new InputError("گواهی امضای این بستهٔ اندروید در تنظیمات ثبت نشده است.", 409);
  }
  const options = { timeout: 15000, maxBuffer: 1024 * 1024 };
  try {
    const { stdout: signatures } = await run(
      apksigner,
      ["verify", "--print-certs", filename],
      options,
    );
    const matches = [
      ...signatures.matchAll(/^Signer #\d+ certificate SHA-256 digest: ([a-f0-9]{64})\s*$/gim),
    ];
    if (matches.length !== 1 || matches[0]?.[1]?.toLowerCase() !== fingerprint) {
      throw new InputError("گواهی امضای فایل APK با کلید ثبت‌شده مطابقت ندارد.");
    }
    const { stdout: badging } = await run(aapt2, ["dump", "badging", filename], options);
    const pkg = /^package: name='([^']+)' versionCode='([^']+)' versionName='([^']+)'/m.exec(
      badging,
    );
    if (
      pkg?.[1] !== manifest.target ||
      pkg[2] !== String(manifest.build) ||
      pkg[3] !== manifest.version
    ) {
      throw new InputError("شناسهٔ بسته، شمارهٔ ساخت یا نسخهٔ APK با پیش‌نویس مطابقت ندارد.");
    }
  } catch (error) {
    if (error instanceof InputError) throw error;
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      throw new InputError("ابزارهای اعتبارسنجی APK روی سرور نصب نشده‌اند.", 503);
    }
    throw new InputError("فایل APK در اعتبارسنجی اندروید پذیرفته نشد.");
  }
}
