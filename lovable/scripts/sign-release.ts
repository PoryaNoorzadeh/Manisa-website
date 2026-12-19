import { createHash, createPrivateKey, createPublicKey, sign } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import {
  artifactLimit,
  manifestBytes,
  releaseDraft,
  releaseManifest,
} from "../src/lib/admin-model.ts";

const [metadataPath, artifactPath, keyPath] = process.argv.slice(2);
if (!metadataPath || !artifactPath || !keyPath) {
  throw new Error("Usage: npm run sign:release -- METADATA.json ARTIFACT PRIVATE_KEY.pem");
}

const draft = releaseDraft.parse(JSON.parse(await readFile(metadataPath, "utf8")));
const info = await stat(artifactPath);
if (!info.isFile() || info.size < 1 || info.size > artifactLimit)
  throw new Error("Invalid artifact size.");
const privateKey = createPrivateKey(await readFile(keyPath));
if (privateKey.asymmetricKeyType !== "ed25519") throw new Error("An Ed25519 key is required.");
const publicKey = createPublicKey(privateKey).export({ type: "spki", format: "der" });
const keyId = createHash("sha256").update(publicKey).digest("hex");
const hash = createHash("sha256");
let size = 0;
for await (const chunk of createReadStream(artifactPath)) {
  size += chunk.length;
  if (size > artifactLimit) throw new Error("The artifact exceeds the upload limit.");
  hash.update(chunk);
}
const manifest = releaseManifest.parse({ ...draft, sha256: hash.digest("hex"), size, keyId });
const signature = sign(null, manifestBytes(manifest), privateKey).toString("base64");
console.log(JSON.stringify({ manifest, signature }, null, 2));
