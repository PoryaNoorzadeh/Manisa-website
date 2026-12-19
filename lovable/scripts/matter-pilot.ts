import { execFile, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, open, readFile, rm, stat, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import { z } from "zod";
import {
  releaseIdPart,
  releaseManifest,
  signatureInput,
  tokenSchema,
} from "../src/lib/admin-model.ts";
import { configuredOrigin } from "../src/server/auth.ts";
import { isTrustedManifest } from "../src/server/releases.ts";

const execute = promisify(execFile);
const packetMagic = 0x1beef11e;
const fixedHeaderSize = 16;
const maximumHeaderSize = 4096;
const updatePath = /^\/api\/updates\/artifacts\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const absolutePath = z.string().refine(isAbsolute);
const uint16 = z.number().int().min(0).max(0xffff);

const configSchema = z.object({
  origin: z.string().refine((value) => configuredOrigin(value) !== undefined),
  target: releaseIdPart,
  variant: releaseIdPart,
  installedBuild: z.number().int().min(0).max(2_100_000_000),
  vendorId: uint16.min(1),
  productId: uint16.min(1),
  certificationDeclarationVersion: uint16,
  workDirectory: absolutePath,
  otaImageTool: absolutePath,
  provider: absolutePath,
  providerArgs: z.array(z.string()).default([]),
});

const responseSchema = z.object({
  manifest: releaseManifest,
  signature: signatureInput.shape.signature,
  download: z.url(),
});

type MatterPilotConfig = z.infer<typeof configSchema>;
type SignedUpdate = z.infer<typeof responseSchema>;

function childEnvironment() {
  const env = { ...process.env };
  delete env["MANISA_UPDATE_TOKEN"];
  return env;
}

function requestOptions(token: string, seconds: number, signal: AbortSignal): RequestInit {
  return {
    headers: { Authorization: "Bearer " + token, "Accept-Encoding": "identity" },
    redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(seconds * 1000)]),
  };
}

async function checkUpdate(config: MatterPilotConfig, token: string, signal: AbortSignal) {
  const endpoint = new URL("/api/updates/check?build=" + config.installedBuild, config.origin);
  const response = await fetch(endpoint, requestOptions(token, 20, signal));
  if (response.status === 204) return null;
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw new Error("Release service could not authorize this Matter pilot.");
  }
  const bytes: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>)) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error("Oversized update descriptor.");
    bytes.push(chunk);
  }
  const candidate = responseSchema.parse(JSON.parse(Buffer.concat(bytes).toString("utf8")));
  const { manifest, signature } = candidate;
  const download = new URL(candidate.download);
  if (
    manifest.kind !== "firmware" ||
    manifest.target !== config.target ||
    manifest.variant !== config.variant ||
    manifest.build <= config.installedBuild ||
    download.origin !== config.origin ||
    download.username ||
    download.password ||
    download.hash ||
    !updatePath.test(download.pathname) ||
    download.search !== "?build=" + config.installedBuild
  ) {
    throw new Error("The release or download is incompatible with this Matter pilot.");
  }
  if (!(await isTrustedManifest(manifest, signature)))
    throw new Error("Untrusted release signature.");
  return candidate;
}

async function downloadImage(
  file: string,
  candidate: SignedUpdate,
  token: string,
  signal: AbortSignal,
) {
  const response = await fetch(candidate.download, requestOptions(token, 300, signal));
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw new Error("The release service no longer offers this image.");
  }
  const hash = createHash("sha256");
  let size = 0;
  await pipeline(
    Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>),
    new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        size += chunk.length;
        if (size > candidate.manifest.size) {
          callback(new Error("Downloaded image exceeds its signed size."));
          return;
        }
        hash.update(chunk);
        callback(null, chunk);
      },
    }),
    createWriteStream(file, { flags: "wx", mode: 0o600 }),
  );
  if (size !== candidate.manifest.size || hash.digest("hex") !== candidate.manifest.sha256) {
    throw new Error("Downloaded image does not match the signed release.");
  }
}

async function verifyMatterImage(
  config: MatterPilotConfig,
  file: string,
  manifest: SignedUpdate["manifest"],
  signal: AbortSignal,
) {
  const image = await open(file, "r");
  const fixed = Buffer.alloc(fixedHeaderSize);
  let length: number;
  try {
    const { bytesRead } = await image.read(fixed);
    if (
      bytesRead !== fixed.length ||
      fixed.readUInt32LE(0) !== packetMagic ||
      fixed.readBigUInt64LE(4) !== BigInt(manifest.size)
    ) {
      throw new Error("Invalid Matter OTA fixed header.");
    }
    length = fixed.readUInt32LE(12);
    if (!length || length > maximumHeaderSize || length + fixedHeaderSize >= manifest.size) {
      throw new Error("Invalid Matter OTA header size.");
    }
  } finally {
    await image.close();
  }

  const { stdout } = await execute(config.otaImageTool, ["show", file], {
    signal,
    timeout: 10000,
    maxBuffer: 32 * 1024,
    env: childEnvironment(),
  });
  const fields = new Map<number, string>();
  for (const match of stdout.matchAll(/^  \[(\d+)\] [^:\r\n]+: (.+)$/gm)) {
    const tag = Number(match[1]);
    if (fields.has(tag)) throw new Error("Duplicate Matter OTA header field.");
    fields.set(tag, match[2]!.trim());
  }
  const number = (tag: number) => {
    const value = fields.get(tag);
    const match = /^(\d+) \(0x[0-9a-f]+\)$/.exec(value ?? "");
    return match ? Number(match[1]) : NaN;
  };
  const expectedSize = manifest.size - (fixedHeaderSize + length);
  const min = fields.has(5) ? number(5) : 0;
  const max = fields.has(6) ? number(6) : manifest.build - 1;
  if (
    number(0) !== config.vendorId ||
    number(1) !== config.productId ||
    number(2) !== manifest.build ||
    fields.get(3) !== manifest.version ||
    number(4) !== expectedSize ||
    number(8) !== 1 ||
    !Number.isInteger(min) ||
    !Number.isInteger(max) ||
    min > config.installedBuild ||
    config.installedBuild > max ||
    max >= manifest.build
  ) {
    throw new Error(
      "Matter VID/PID, software version, SHA-256 or applicable build range does not match.",
    );
  }
  const payloadHash = createHash("sha256");
  for await (const chunk of createReadStream(file, { start: fixedHeaderSize + length })) {
    payloadHash.update(chunk);
  }
  if (payloadHash.digest("hex") !== fields.get(9))
    throw new Error("Matter payload digest is invalid.");
  return {
    vendorId: config.vendorId,
    productId: config.productId,
    softwareVersion: manifest.build,
    softwareVersionString: manifest.version,
    cDVersionNumber: config.certificationDeclarationVersion,
    softwareVersionValid: true,
    minApplicableSoftwareVersion: min,
    maxApplicableSoftwareVersion: max,
    otaURL: file,
  };
}

function requirePrivateDirectory(mode: number) {
  if ((mode & 0o077) !== 0) throw new Error("The working directory must be private (mode 0700).");
}

async function stopChild(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null || child.pid === undefined) return;
  await new Promise<void>((done) => {
    const timer = setTimeout(() => child.kill("SIGKILL"), 3000);
    child.once("exit", () => {
      clearTimeout(timer);
      done();
    });
    child.kill("SIGTERM");
  });
}

function sameOffer(a: SignedUpdate, b: SignedUpdate | null) {
  return a.download === b?.download && a.signature === b.signature;
}

async function supervise(config: MatterPilotConfig, token: string, verifyOnly: boolean) {
  const workInfo = await stat(config.workDirectory);
  if (!workInfo.isDirectory()) throw new Error("Invalid working directory.");
  requirePrivateDirectory(workInfo.mode);
  // Accept ordinary SDK flags, but keep the candidate source under this process's control.
  if (config.providerArgs.some((arg) => /^--(?:filepath|otaImageList)(?:=|$)|^-[fo]/.test(arg))) {
    throw new Error("The Matter candidate list is configured by the pilot.");
  }
  const controller = new AbortController();
  const shutdown = () => controller.abort();
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  let staging: string | undefined;
  let provider: ChildProcess | undefined;
  try {
    const candidate = await checkUpdate(config, token, controller.signal);
    if (!candidate) {
      console.log("No eligible firmware was offered to this pilot.");
      return;
    }
    staging = await mkdtemp(join(config.workDirectory, "ota-"));
    const imagePath = join(staging, "verified.ota");
    await downloadImage(imagePath, candidate, token, controller.signal);
    const entry = await verifyMatterImage(config, imagePath, candidate.manifest, controller.signal);
    const list = join(staging, "candidates.json");
    await writeFile(list, JSON.stringify({ deviceSoftwareVersionModel: [entry] }), { mode: 0o600 });
    if (!sameOffer(candidate, await checkUpdate(config, token, controller.signal))) {
      throw new Error("Release availability changed during preparation.");
    }
    console.log(
      "Verified Matter OTA image " +
        candidate.manifest.version +
        " (build " +
        candidate.manifest.build +
        ").",
    );
    if (verifyOnly) return;
    provider = spawn(config.provider, [...config.providerArgs, "--otaImageList", list], {
      env: childEnvironment(),
      stdio: "inherit",
    });
    const providerExit = new Promise<void>((resolve, reject) => {
      provider!.once("error", reject);
      provider!.once("exit", (code) => {
        if (code === 0 || controller.signal.aborted) resolve();
        else reject(new Error("The Matter OTA Provider exited."));
      });
    });
    const monitor = async () => {
      while (!controller.signal.aborted) {
        await delay(15_000, undefined, { signal: controller.signal });
        if (!sameOffer(candidate, await checkUpdate(config, token, controller.signal))) {
          throw new Error("Release availability changed. The Matter OTA Provider was stopped.");
        }
      }
    };
    await Promise.race([providerExit, monitor()]);
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  } finally {
    controller.abort();
    if (provider) await stopChild(provider);
    if (staging) await rm(staging, { recursive: true, force: true });
    process.removeListener("SIGINT", shutdown);
    process.removeListener("SIGTERM", shutdown);
  }
}

try {
  const [filename, flag] = process.argv.slice(2);
  if (!filename || (flag && flag !== "--verify-only")) {
    throw new Error("Usage: npm run matter:pilot -- CONFIG.json [--verify-only]");
  }
  const token = tokenSchema.parse(process.env["MANISA_UPDATE_TOKEN"]);
  const config = configSchema.parse(JSON.parse(await readFile(filename, "utf8")));
  await supervise(config, token, flag === "--verify-only");
} catch (error) {
  console.error(error instanceof Error ? error.message : "The Matter OTA pilot failed.");
  process.exitCode = 1;
}
