import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { animate } from "motion/mini";
import { useEffect, useRef } from "react";
import { images } from "@/lib/data";

export function HomeHero() {
  const photo = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = photo.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!image || reducedMotion.matches) return;

    const animation = animate(image, { transform: ["scale(1.055)", "scale(1)"] }, {
      duration: 1.15,
      ease: [0.2, 0.65, 0.3, 1],
    });
    const respectPreference = () => {
      if (reducedMotion.matches) animation.cancel();
    };
    reducedMotion.addEventListener("change", respectPreference);
    return () => {
      reducedMotion.removeEventListener("change", respectPreference);
      animation.cancel();
    };
  }, []);

  return (
    <section className="storefront-shell pt-4 sm:pt-7" aria-labelledby="home-title">
      <div className="storefront-hero storefront-dark grid overflow-hidden">
        <div className="storefront-hero-copy">
          <p className="flex items-center gap-3 text-sm font-bold text-mint">
            <span className="h-px w-8 bg-mint/60" aria-hidden="true" />
            خانهٔ هوشمند مانیسا
          </p>
          <h1 id="home-title" className="storefront-hero-title mt-5 font-black leading-[1.16]">
            خانه‌ای که
            <span className="block text-mint">شما را می‌شناسد</span>
          </h1>
          <p className="mt-5 max-w-sm text-base leading-8 text-white/75 md:text-lg">
            روشنایی، پرده‌ها و تجهیزات سازگار خانه را از یک اپلیکیشن فارسی مدیریت کنید.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/products" className="storefront-action">
              مشاهدهٔ محصولات <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
            <a href="#lighting-demo" className="storefront-text-link text-white hover:text-mint">
              تجربهٔ نور <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>
        <div className="storefront-hero-media">
          <img
            ref={photo}
            src={images.hero}
            alt="کلید لمسی روشن در ورودی یک نشیمن"
            width={1672}
            height={941}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
