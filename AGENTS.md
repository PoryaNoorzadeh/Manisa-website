# Manisa website

## Publishing the public site

When the user says «آخرین نسخه مانیسا رو روی سایت منتشر کن» or explicitly asks to publish the latest Manisa website, use the existing GitHub Actions workflow **Deploy UpWeb Production** for `https://manisa-co.com/`.

1. Verify the approved revision and its checks. Bring the approved changes into `main` through the repository's normal pull request process if they are still on another branch.
2. Dispatch `deploy-upweb-production.yml` on `main` with `confirm_publish=true`. The user’s explicit publishing request authorizes that dispatch. The workflow builds the public storefront and uses the repository's configured FTPS credentials to publish to UpWeb.
3. Wait for the run associated with the expected commit to finish. Verify the live homepage, catalog, a product page, blog, and logo over HTTPS. Report the site URL and the GitHub Actions run. Use **Verify UpWeb FTPS** for access diagnostics if the release encounters an authentication or connection error.

The workflow releases the public static site. The Node.js admin panel and device update API have separate deployment requirements.
