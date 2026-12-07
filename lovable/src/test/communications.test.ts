import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { openDatabase } from "@/server/database";
import { readWebmail, saveWebmail } from "@/server/webmail";
import { readSmsIrConfig, sendSmsIrCode } from "@/server/sms-ir";

describe("organizational webmail", () => {
  const owner = { id: "owner", username: "owner", superAdmin: true, permissions: [] };
  const editor = { id: "editor", username: "editor", superAdmin: false, permissions: [] };

  it("adds webmail to an existing database while preserving account data", async () => {
    const directory = await mkdtemp(join(tmpdir(), "manisa-webmail-test-"));
    const path = join(directory, "manisa.sqlite");
    try {
      using prior = new DatabaseSync(path);
      prior.exec(`
        CREATE TABLE admins (id TEXT PRIMARY KEY, username TEXT NOT NULL);
        INSERT INTO admins VALUES ('owner', 'owner');
        CREATE TABLE audit (id TEXT PRIMARY KEY, actor TEXT, action TEXT, subject TEXT, created_at INTEGER);
        PRAGMA user_version=1;
      `);
      using db = openDatabase(path);
      expect(readWebmail(db, owner)).toBe("");
      expect(() => readWebmail(db, editor)).toThrow();
      expect(() => saveWebmail(db, editor, "https://example.test")).toThrow();
      for (const url of [
        "http://example.test",
        "javascript:alert(0)",
        "https://user:pass@example.test",
        "https://example.test/?token=xyz",
        "https://example.test/#secret",
        "https://example.test/%63psess987/",
      ]) {
        expect(() => saveWebmail(db, owner, url)).toThrow();
      }
      saveWebmail(db, owner, "https://webmail.example.test:2096/");
      expect(db.prepare("SELECT subject FROM audit").get()?.["subject"]).toBe(
        "webmail.example.test:2096",
      );
      using reopened = openDatabase(path);
      expect(readWebmail(reopened, owner)).toBe("https://webmail.example.test:2096/");
      expect(reopened.prepare("SELECT username FROM admins").get()?.["username"]).toBe("owner");
      saveWebmail(reopened, owner, "");
      expect(readWebmail(reopened, owner)).toBe("");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe("SMS.ir Verify", () => {
  it("uses the Sandbox settings separately and sends the expected template payload", async () => {
    const env = { MANISA_SMSIR_SANDBOX_KEY: "sandbox-test", MANISA_SMSIR_TEMPLATE_ID: "48" };
    const sandbox = readSmsIrConfig("sandbox", env)!;
    expect(readSmsIrConfig("live", env)).toBeUndefined();
    const send = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ status: 1, data: { messageId: 31 } }));
    await expect(sendSmsIrCode(sandbox, "+۹۸۹۱۲۳۴۵۶۷۸۹", "000041", send)).resolves.toBe(31);
    const [url, options] = send.mock.calls[0]!;
    expect(url).toBe("https://api.sms.ir/v1/send/verify");
    expect(options).toMatchObject({
      method: "POST",
      redirect: "error",
      headers: { "X-API-KEY": "sandbox-test" },
    });
    expect(JSON.parse(String(options?.body))).toEqual({
      mobile: "9123456789",
      templateId: 123456,
      parameters: [{ name: "CODE", value: "000041" }],
    });
    await expect(sendSmsIrCode(sandbox, "02112345678", "123456", send)).rejects.toThrow();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("requires a real template id for live mode and sanitizes provider errors", async () => {
    const env = { MANISA_SMSIR_API_KEY: "live-test", MANISA_SMSIR_CODE_PARAMETER: "Code" };
    expect(readSmsIrConfig("live", env)).toBeUndefined();
    const config = readSmsIrConfig("live", { ...env, MANISA_SMSIR_TEMPLATE_ID: "942" })!;
    expect(config).toEqual({ apiKey: "live-test", templateId: 942, codeParameter: "Code" });
    const send = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ status: 113, message: "provider response" }))
      .mockResolvedValueOnce(Response.json({ message: "provider response" }, { status: 429 }));
    await expect(sendSmsIrCode(config, "09123456789", "123456", send)).rejects.toThrow(
      "SMS.ir Verify did not accept the message.",
    );
    await expect(sendSmsIrCode(config, "09123456789", "123456", send)).rejects.toThrow(
      "SMS.ir Verify rejected the request (HTTP 429).",
    );
  });
});
