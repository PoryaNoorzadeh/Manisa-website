# Manisa Website

Persian-first smart-home website for Manisa. The Lovable-based TanStack Start app is in [`lovable/`](lovable/).

## Run the website

Use Node.js 22.18 or later and npm.

```sh
cd lovable
npm ci
npm run dev
```

Run `npm run typecheck`, `npm test`, and `npm run build` to verify the app. Use `npm start` to run the production build.

The public app includes the product catalog, blog, about and demo contact pages, and a lighting demo. The [operator guide](docs/ADMIN_AND_RELEASES.md) covers the protected administration panel, persistent storage, submitting signed releases, and the pilot update API. Online checkout is deferred.

The earlier Next.js and WordPress prototypes are kept in the repository. The existing GitHub Pages workflow builds only the Next.js prototype. See the [product roadmap](docs/PRD.md) and [access control goals](docs/ACCESS_CONTROL.md) for the broader scope.

Run `npm run build:public` from `lovable/` to build the public storefront as static files in `.output/public`. The **Deploy UpWeb Production** workflow publishes that directory from `main` when manually approved. It uses the catalog and articles from source. Administration, persistent data and the update API run with the Node.js build described in the [operator guide](docs/ADMIN_AND_RELEASES.md).
