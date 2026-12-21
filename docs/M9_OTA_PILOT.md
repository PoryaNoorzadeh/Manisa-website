# M9 OTA pilot

The [release operator guide](ADMIN_AND_RELEASES.md) covers artifact approval, signed manifests and scoped tokens. Run the Android and Matter pilot tests against a configured update origin before enabling distribution to a broader audience.

## Android

Use the integrated Manisa Android app with a stable APK signer. The package is `com.manisa.manisa_mobile` and the pilot variant is `arm64-v8a`. The app uses the configured release trust keys; the APK is signed separately with the device's existing app signing identity. Enroll a test device with the controlled-signed baseline, provision its individual token and publish a higher build to that client. The app validates the downloaded APK and passes it to Android for consent. See the app repository's M9 test guide for the installed-device acceptance checks.

## Matter

Supply a Matter OTA image produced by the device vendor or board build, including any platform-specific firmware signature or secure-boot envelope. Use the actual Basic Information VID, PID, installed software build, hardware variant and certification declaration version from the intended requestor. The signed release build and version name must equal the image header. The pilot supports Matter images with the full SHA-256 payload digest.

Publish a signed firmware release for the model and variant, and provision a dedicated token for that pilot. Give the lab operator the corresponding trusted Ed25519 public key and install the official `ota_image_tool.py` and `chip-ota-provider-app` from the matched connectedhomeip SDK. The Manisa app currently pins SDK v1.5.1.0.

Create a private working directory and supply an operator configuration. The following values are illustrative:

```json
{
  "origin": "https://updates.example.test",
  "target": "switch-9",
  "variant": "rev-a",
  "installedBuild": 39,
  "vendorId": 65521,
  "productId": 32769,
  "certificationDeclarationVersion": 1,
  "workDirectory": "/srv/manisa-ota/staging",
  "otaImageTool": "/opt/connectedhomeip/src/app/ota_image_tool.py",
  "provider": "/opt/connectedhomeip/out/ota-provider/chip-ota-provider-app",
  "providerArgs": []
}
```

Set `MANISA_UPDATE_TOKEN` and `MANISA_RELEASE_TRUST_DIR` on the lab host. Run `npm run matter:pilot -- pilot.json --verify-only` from `lovable/` to verify the signed manifest, the image, the VID/PID, the version and the applicable build range. Run again without `--verify-only` to supervise the official Matter provider with the verified candidate list. Provider storage arguments are configured in `providerArgs`. The wrapper checks availability every 15 seconds and stops the provider if the offer changes, expires through a revocation, or cannot be verified. Its candidate files are removed at exit.

Commission the provider and exactly the intended requestor on an isolated pilot fabric. Grant the requestor access to the OTA Provider cluster and use the SDK's OTA Requestor flow to announce the provider. The website-to-provider token controls staging; access to the image over Matter is governed by the fabric ACL. Keep the pilot provider scoped to the intended requestor, especially if hardware revisions share VID/PID.

Capture the device's software version before and after the update, restart it, and verify basic device commands. Exercise an interrupted transfer and verify the vendor's recovery behavior. Test pause and credential revocation before broadening the rollout. These checks require the real requestor and a compatible firmware image. The test image used to verify the wrapper contains a harmless placeholder payload and is unsuitable for installation.

- [Matter Provider and image list documentation, v1.5.1.0](https://github.com/project-chip/connectedhomeip/blob/v1.5.1.0/examples/ota-provider-app/linux/README.md)
- [Matter Requestor documentation, v1.5.1.0](https://github.com/project-chip/connectedhomeip/blob/v1.5.1.0/examples/ota-requestor-app/linux/README.md)

## Switch lab boundary

From `lovable/`, run `npm test -- src/test/admin-release.test.ts` with Node >=22.18.
The GET tests use loopback, a temporary database, ephemeral credentials and plain text.
Never stage this fixture on a provider. The test models TLS termination and does not
test DNS, certificates or a production proxy.

Reserve `https://updates.manisa-co.com` for the update origin. Before deployment confirm
the hosting plan can run one persistent Node process with node:sqlite, a private
writable data directory outside the web root that survives redeploys, backups,
a separate subdomain with TLS and forwarding of Host and Authorization. Expose only
the two update GET routes there. Keep administration on a private origin.
Leave the static website unchanged.

Future push is disabled. Require explicit revocable opt-in tied to one allowlisted
lab installation and one enrolled switch. On approved rollout, recheck eligibility
and consent, deduplicate per installation, switch and build, and send only a refresh
hint to that installation. Never include a credential, URL or image. Cancel pending
hints on pause, revocation or opt-out. Recheck live Matter identity, installed build
and signed HTTPS offer in the foreground before showing a prompt. Require manual
confirmation and revalidation again before announcing a supervised provider.
