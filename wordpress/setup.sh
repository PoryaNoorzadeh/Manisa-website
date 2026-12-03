#!/bin/sh
set -eu
: "${WP_ADMIN_PASSWORD:?Set WP_ADMIN_PASSWORD}"
: "${WP_ADMIN_EMAIL:?Set WP_ADMIN_EMAIL}"
i=0
until wp core version --path=/var/www/html >/dev/null 2>&1 && wp db check --path=/var/www/html >/dev/null 2>&1; do
 i=$((i+1)); [ "$i" -lt 60 ] || exit 1; sleep 3
done
cd /var/www/html
if ! wp core is-installed; then
 wp core install --url="${WP_URL:-http://localhost:8080}" --title="مانیسا" --admin_user="${WP_ADMIN_USER:-manisa-admin}" --admin_password="$WP_ADMIN_PASSWORD" --admin_email="$WP_ADMIN_EMAIL" --skip-email
fi
wp language core install fa_IR --activate
wp theme install blocksy --activate
wp plugin install woocommerce --activate
wp language plugin install woocommerce fa_IR || true
wp option update blog_public 0
wp option update woocommerce_currency IRT
wp option update woocommerce_default_country IR
wp option update woocommerce_calc_taxes no
wp option update woocommerce_enable_guest_checkout yes
wp option update woocommerce_enable_myaccount_registration yes
wp rewrite structure '/%postname%/' --hard
echo 'Staging ready. Configure WooCommerce, theme branding, and test payment manually.'
