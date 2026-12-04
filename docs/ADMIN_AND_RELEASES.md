# Administration and releases

The TanStack Start site runs as a Node server. Start with one instance on a durable volume. SQLite holds accounts, hashed sessions, catalog, articles, release metadata and the audit log. Signed binaries are stored by SHA-256 under the same volume. Back up the database using SQLite's backup facility and include the artifacts, trusted public keys, and the MFA encryption key in the operator's backup plan.

## Start the admin panel

Set these server environment variables before running the production build:

| Variable | Value |
|---|---|
| `MANISA_DATA_DIR` | An absolute, private directory owned by the process user, mode `0700`. Keep it outside public directories. |
| `MANISA_ADMIN_ORIGIN` | The exact HTTPS origin for administration, with no trailing slash. Local loopback HTTP is supported for development. |
| `MANISA_AUTH_KEY` | A persistent cryptographically random 32-byte key encoded as 64 hex characters. Store it in the server's secret manager. |

The hosting ingress must terminate HTTPS and preserve the requested host. Serve the admin UI and its server-function and artifact requests on the same origin. The public website uses the same content database. A local checkout with no database configured can show the built-in catalog and blog.

Run `npm run operator -- bootstrap USERNAME` in `lovable/` with the same environment. Open `/admin/login`, select account activation and enter the one-time code. Set a password of at least 14 characters and add the displayed key to a TOTP authenticator with a 30-second interval and six digits. Each login requires both the password and a fresh code. Admin invitations expire in 24 hours and work once. Share them privately through your existing account onboarding channel.

The primary administrator invites staff and assigns catalog, editorial, upload and approval permissions. Editing permissions or disabling an account revokes its active sessions. A primary administrator can reset staff login and issue a new invitation. A trusted server operator can run `npm run operator -- recover-primary USERNAME` to revoke the primary account’s sessions, password and TOTP registration and mint a fresh invitation. Catalog and articles support saving drafts or updating public content. Prices and stock can be recorded internally. Administrative actions are visible in the audit log. Contact submissions stay in the demo form and commerce is deferred.

## Prepare and publish a release

Set `MANISA_RELEASE_TRUST_DIR` to an absolute directory of trusted Ed25519 public keys. Name each PEM `<keyId>.pem`, using the hex SHA-256 of the DER SubjectPublicKeyInfo. Generate and keep private signing keys on an offline operator machine. For Android, set `MANISA_ANDROID_SIGNERS` to a JSON object mapping package IDs to lower-case SHA-256 fingerprints of their allowed APK signing certificates. Set `MANISA_APKSIGNER_PATH` and `MANISA_AAPT2_PATH` to absolute paths for the official Android SDK tools. The server verifies the APK signer, package name, version and build code.

1. Choose the exact device model and hardware revision, or Android package and variant. Prepare a JSON file with the same values entered in the draft.

   ```json
   {
     "kind": "firmware",
     "target": "switch-9",
     "variant": "rev-a",
     "version": "2.5.0",
     "build": 20500,
     "notes": "Release notes"
   }
   ```

2. On the signing machine, run `npm run sign:release -- metadata.json artifact.bin private-key.pem` from `lovable/`. This returns the signed metadata and signature. Copy the file, `manifest.keyId` and `signature` to the draft's upload form. The maximum artifact size is 150 MiB. Configure the ingress upload limit accordingly.
3. An administrator with release approval permission publishes the verified artifact to an initial percentage of eligible clients. They can change the percentage, pause availability, resume, or revoke the release. Revocation is permanent. A revoked build cannot be reused. To recover, publish a corrected artifact as a higher build.
4. Keep retired public keys available while their releases are distributed. Removing a trust file or pausing or revoking a release stops new downloads. Clients still need to verify signatures and enforce their own anti-rollback rules before installing.

Use a separate pilot update origin via `MANISA_UPDATES_ORIGIN`. The update API is disabled until this origin is set. Issue one scoped token per pilot client using `npm run operator -- create-update-client firmware switch-9 rev-a LABEL`. Record the token securely at provisioning. `npm run operator -- revoke-update-client UUID` removes access.

Clients send `Authorization: Bearer TOKEN` to `GET /api/updates/check?build=INSTALLED_BUILD` on the update origin. A response is either 204 or a JSON object with `manifest`, `signature` and the authenticated `download` URL. The download requires the same credential. The server uses the provisioned target and a stable rollout cohort, selects a higher build and checks eligibility again at download time. The signature covers UTF-8 compact JSON with properties in this order:

`schema` (1), `kind`, `target`, `variant`, `version`, `build`, `notes`, `sha256`, `size`, `keyId`.

The pilot API is a generic signed delivery interface. The Manisa app repository does not yet specify its production update protocol, and firmware Matter OTA integration requires hardware validation. Before enabling production delivery, agree on the real device IDs and build conventions, verify the client trust key and package identities, and test installation and recovery on supported hardware and Android builds.
