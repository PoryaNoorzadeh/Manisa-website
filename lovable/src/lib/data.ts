import hero from "@/assets/hero.jpg.asset.json";
import sw from "@/assets/switch.jpg.asset.json";
import hub from "@/assets/hub.jpg.asset.json";
import app from "@/assets/app.jpg.asset.json";

export const images = { hero: hero.url, switch: sw.url, hub: hub.url, app: app.url };

export type Product = {
  slug: string; name: string; short: string; description: string; price: number;
  compareAt?: number; category: string; image: string; features: string[]; stock: number;
};

export const products: Product[] = [
  { slug: "smart-switch-9", name: "کلید هوشمند ۹ خروجی", short: "کنترل مستقل ۹ خروجی با نور پس‌زمینه رنگی", description: "کلید هوشمند مانیسا با ۹ خروجی مستقل، نور پس‌زمینه قابل تنظیم برای هر اتاق و آپدیت خودکار از راه دور. قاب شیشه سکوریت و لمس فوق‌حساس.", price: 4800000, compareAt: 5400000, category: "کلید و پریز", image: sw.url, features: ["۹ خروجی مستقل", "نور پس‌زمینه RGB", "آپدیت OTA", "شیشه سکوریت"], stock: 25 },
  { slug: "smart-hub", name: "هاب مرکزی مانیسا", short: "مغز متفکر خانه شما", description: "هاب مرکزی برای اتصال همه تجهیزات و اجرای سناریوها حتی بدون اینترنت. پشتیبانی از وای‌فای و شبکه محلی.", price: 7900000, category: "هاب و کنترلر", image: hub.url, features: ["کار بدون اینترنت", "تا ۱۲۸ وسیله", "سناریوی نامحدود", "رمزنگاری کامل"], stock: 15 },
  { slug: "smart-switch-3", name: "کلید هوشمند ۳ پل", short: "طراحی شیشه‌ای و لمسی", description: "کلید لمسی سه پل با قاب شیشه‌ای سکوریت و اتصال وای‌فای.", price: 2650000, category: "کلید و پریز", image: sw.url, features: ["۳ پل لمسی", "نصب روی قوطی استاندارد", "زمان‌بندی"], stock: 40 },
  { slug: "mini-hub", name: "مینی‌هاب", short: "هاب جمع‌وجور برای آپارتمان‌ها", description: "نسخه کوچک هاب مرکزی برای واحدهای کوچک با همه قابلیت‌های اصلی.", price: 4200000, compareAt: 4700000, category: "هاب و کنترلر", image: hub.url, features: ["تا ۳۲ وسیله", "مصرف بسیار کم", "راه‌اندازی ۲ دقیقه‌ای"], stock: 30 },
];

export type Post = { slug: string; title: string; excerpt: string; content: string; category: string; date: string; image: string; read: string };
export const posts: Post[] = [
  { slug: "manisa-app-update", title: "نسخه جدید اپلیکیشن مانیسا منتشر شد", excerpt: "صفحه خانه بازطراحی شد و دریافت وضعیت تجهیزات سریع‌تر از همیشه است.", content: "در نسخه جدید اپلیکیشن مانیسا، صفحه «خانه من» به‌طور کامل بازطراحی شده است. حالا می‌توانید اتاق‌ها را سریع‌تر جابه‌جا کنید، وضعیت همه وسیله‌ها را یکجا ببینید و رنگ نور پس‌زمینه کلیدها را برای هر اتاق جداگانه انتخاب کنید.\n\nهمچنین سرعت دریافت وضعیت تجهیزات تا سه برابر بهبود یافته و سناریوها اکنون با یک لمس اجرا می‌شوند.", category: "اخبار", date: "۱۲ آذر ۱۴۰۵", image: hero.url, read: "۳ دقیقه" },
  { slug: "ota-updates", title: "آپدیت از راه دور؛ تجهیزاتی که هر روز بهتر می‌شوند", excerpt: "تجهیزات مانیسا بدون نیاز به نصاب، به‌صورت خودکار به‌روز می‌شوند.", content: "تمام تجهیزات مانیسا از به‌روزرسانی از راه دور پشتیبانی می‌کنند. هر بار که قابلیت تازه‌ای اضافه می‌کنیم، وسیله‌های شما در پس‌زمینه و بدون قطعی آن را دریافت می‌کنند.", category: "فناوری", date: "۵ آذر ۱۴۰۵", image: sw.url, read: "۴ دقیقه" },
  { slug: "energy-saving", title: "۵ سناریوی هوشمند برای کاهش مصرف برق", excerpt: "با چند سناریوی ساده، قبض برق خود را تا ۳۰٪ کاهش دهید.", content: "خاموش شدن خودکار چراغ‌ها هنگام خروج از خانه، زمان‌بندی پریزها، استفاده از سنسور حرکت در راهروها، تنظیم پرده‌ها با نور روز و گزارش مصرف ماهانه؛ پنج راه ساده برای خانه‌ای کم‌مصرف‌تر.", category: "راهنما", date: "۲۸ آبان ۱۴۰۵", image: hub.url, read: "۵ دقیقه" },
];

export const fa = (n: number) => n.toLocaleString("fa-IR");
export const toman = (n: number) => `${fa(n)} تومان`;
