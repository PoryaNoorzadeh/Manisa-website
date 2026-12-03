#!/bin/sh
set -eu
cd /var/www/html
wp core is-installed
page() {
 slug="$1"; title="$2"; body="$3"
 id=$(wp post list --post_type=page --name="$slug" --field=ID | head -n 1)
 if [ -z "$id" ]; then
 wp post create --post_type=page --post_status=publish --post_name="$slug" --post_title="$title" --post_content="$body" --porcelain
 else
 printf '%s\n' "$id"
 fi
}
home=$(page home 'خانه' '<!-- wp:group {"layout":{"type":"constrained"}} --><div class="wp-block-group"><!-- wp:heading {"level":1} --><h1 class="wp-block-heading">خانه، هوشمندتر از همیشه.</h1><!-- /wp:heading --><!-- wp:paragraph --><p>روشنایی خانه، به سادگی یک لمس. کلید هوشمند مانیسا با Wi-Fi و Matter.</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="?post_type=product">مشاهده محصولات</a></div><!-- /wp:button --></div><!-- /wp:buttons --><!-- wp:heading --><h2 class="wp-block-heading">محصولات مانیسا</h2><!-- /wp:heading --><!-- wp:shortcode -->[products limit="4" columns="2"]<!-- /wp:shortcode --><!-- wp:heading --><h2 class="wp-block-heading">خانه در دستان شما</h2><!-- /wp:heading --><!-- wp:paragraph --><p>کنترل روشنایی و شخصی‌سازی نور پس‌زمینه با اپلیکیشن مانیسا.</p><!-- /wp:paragraph --></div><!-- /wp:group -->')
about=$(page about 'درباره مانیسا' '<!-- wp:paragraph --><p>مانیسا بر طراحی محصولات خانه هوشمند با تجربه کاربری ساده تمرکز دارد.</p><!-- /wp:paragraph -->')
support=$(page support 'پشتیبانی' '<!-- wp:heading --><h2 class="wp-block-heading">پرسش‌های متداول</h2><!-- /wp:heading --><!-- wp:details --><details class="wp-block-details"><summary>Matter چیست؟</summary><!-- wp:paragraph --><p>استاندارد ارتباطی محصولات خانه هوشمند است. سازگاری به قابلیت‌های دستگاه بستگی دارد.</p><!-- /wp:paragraph --></details><!-- /wp:details -->')
journal=$(page journal 'مجله مانیسا' '')
wp option update show_on_front page
wp option update page_on_front "$home"
wp option update page_for_posts "$journal"
if ! wp menu list --field=name | grep -Fxq 'Manisa'; then
 wp menu create Manisa
 for id in "$home" "$about" "$journal" "$support"; do wp menu item add-post Manisa "$id"; done
 shop=$(wp option get woocommerce_shop_page_id || true)
 if [ -n "$shop" ] && [ "$shop" -gt 0 ] 2>/dev/null; then wp menu item add-post Manisa "$shop"; fi
fi
echo 'Native pages seeded. Assign menu location and configure theme in Customizer.'
