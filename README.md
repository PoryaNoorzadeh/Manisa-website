# Manisa Website

Persian-first smart-home website for Manisa. The Lovable-based TanStack Start app is in [`lovable/`](lovable/).

## Run the website

Use Node.js 22.12 or later and npm.

```sh
cd lovable
npm ci
npm run dev
```

`npm run typecheck` and `npm test` verify the app. Use `npm run build` and `npm start` to run the production build.

The public app includes the product catalog, blog, about and contact pages, and a lighting demo. Set `VITE_MANISA_CONTACT_EMAIL` before starting Vite or building to enable email drafts on the contact page. This setting is public and should contain the official contact address.

During local development, visit `/admin` for the management demo for catalog, content, roles and release drafts. The demo uses sample data in browser memory. The production server returns 404 for those routes. The public catalog has no purchase flow.

The earlier Next.js and WordPress prototypes are kept in the repository. The existing GitHub Pages workflow still builds the Next.js prototype. See the [product requirements](docs/PRD.md) and [access control goals](docs/ACCESS_CONTROL.md) for the longer-term scope.
