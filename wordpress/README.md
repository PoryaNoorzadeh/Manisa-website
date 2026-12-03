# Manisa WordPress staging

Native WordPress + WooCommerce + free Blocksy theme, isolated from the existing Next.js preview. No premium starter site or proprietary plugin is assumed available.

Prerequisites: Docker Compose, outbound access to WordPress.org, local port 8080. Set strong unique DB_PASSWORD and DB_ROOT_PASSWORD in your shell. Run from this directory:

    docker compose up -d db wordpress
    export WP_ADMIN_PASSWORD='replace-with-unique-password'
    export WP_ADMIN_EMAIL='your-real-admin-email'
    docker compose run --rm -e WP_ADMIN_PASSWORD -e WP_ADMIN_EMAIL cli

Open http://localhost:8080/wp-admin/ . Configure WooCommerce pages, shipping and sandbox payment, then import a verified free starter template if available. Set Persian RTL, Manisa colors #171D32 / #4158EB / #F4F5F8 and logo using theme controls. IRT is provisional; verify currency support or use IRR until a vetted toman plugin is installed. No real payment, OTP, public deployment or production security setup is included.

GitHub Pages cannot execute PHP or MariaDB. This stack needs a Docker-capable host or a WordPress hosting account. Existing preview remains unchanged. Do not expose this staging instance publicly without TLS, authentication, backups and security review.
