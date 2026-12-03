# Access control and release policy
Deny by default; enforce permissions server-side on every request.
| Capability | Customer | Admin with permission | Super admin |
|---|---|---|---|
| Own profile and orders | Yes | Own only | Own only |
| Catalog and pricing | No | catalog.write | Yes |
| Order operations | No | orders.manage | Yes |
| Blog and pages | No | content.publish | Yes |
| Admin invitations and role changes | No | No | Yes |
| Release draft upload | No | releases.upload | Yes |
| Release approval and rollout | No | releases.approve | Yes |
Require MFA for privileged accounts, audit role changes, revoke sessions after privilege removal. Prevent self-escalation and removal of last super admin. Release artifacts immutable, signed and checksum verified; validate hardware compatibility and version, stage rollout, support halt and recovery. No signing keys in website repository. Production deployment requires threat model and integration tests.
Figma drafts: https://www.figma.com/design/nXk2uKzvP3UICh6WkgYUij (public/account nodes 3:25–3:84; admin/release nodes 3:95–3:156). These are layout drafts, not implemented controls.
