import { Link } from "@tanstack/react-router";
import { ArrowLeft, Box, RotateCcw, RotateCw, Power } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { SwitchScene } from "./switch-scene";

const colors = [
  { name: "فیروزه‌ای", value: "#61edd7" },
  { name: "کهربایی", value: "#ffd080" },
  { name: "آبی", value: "#83a9ff" },
  { name: "بنفش", value: "#e594f4" },
  { name: "سفید", value: "#f4f8ff" },
] as const;

const formatPercent = new Intl.NumberFormat("fa-IR", { style: "percent" });

export function LightingDemo({ switchListed }: { switchListed: boolean }) {
  const [enabled, setEnabled] = useState(true);
  const [color, setColor] = useState<(typeof colors)[number]>(colors[0]);
  const [brightness, setBrightness] = useState(80);
  const [view, setView] = useState<"static" | "loading" | "ready" | "unavailable">("static");
  const [modelRequested, setModelRequested] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SwitchScene | null>(null);
  const previewButton = useRef<HTMLButtonElement>(null);
  const rotateLeftButton = useRef<HTMLButtonElement>(null);
  const moveFocusToRotation = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const percent = formatPercent.format(brightness / 100);
  const strength = enabled ? brightness / 100 : 0;

  useEffect(() => {
    const node = canvas.current;
    if (!modelRequested || !node) return;

    let cancelled = false;
    void import("./switch-scene")
      .then(({ createSwitchScene }) => {
        if (cancelled) return;

        scene.current = createSwitchScene(node, () => {
          scene.current?.dispose();
          scene.current = null;
          setView("unavailable");
        });
        moveFocusToRotation.current = document.activeElement === previewButton.current;
        setView("ready");
      })
      .catch(() => {
        if (!cancelled) setView("unavailable");
      });

    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [modelRequested]);

  useEffect(() => {
    if (view === "ready") scene.current?.setLight(color.value, strength);
  }, [view, color, strength]);

  useEffect(() => {
    if (view === "ready" && moveFocusToRotation.current) {
      rotateLeftButton.current?.focus({ preventScroll: true });
      moveFocusToRotation.current = false;
    }
  }, [view]);

  function startDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0 || !scene.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function moveDrag(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;

    scene.current?.rotate((event.clientX - previous.x) * 0.012, (event.clientY - previous.y) * 0.01);
    drag.current = { id: previous.id, x: event.clientX, y: event.clientY };
  }

  return (
    <section
      id="lighting-demo"
      aria-labelledby="lighting-title"
      className="storefront-shell storefront-section scroll-mt-24"
    >
      <div className="lighting-demo storefront-dark">
        <div className="lighting-intro">
          <h2 id="lighting-title" className="text-section font-black">نور، به رنگ شما</h2>
          <p className="mt-3 max-w-sm leading-8 text-white/75">
            رنگ و شدت نور پس‌زمینهٔ کلید لمسی را امتحان کنید.
          </p>
        </div>

        <div
          className="lighting-stage"
          data-renderer={view}
          style={{ "--demo-color": color.value, "--demo-intensity": strength } as CSSProperties}
        >
          <div className="lighting-stage-ambient" aria-hidden="true" />
          <div className="lighting-plate" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
          </div>
          <canvas
            ref={canvas}
            aria-hidden="true"
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onLostPointerCapture={() => { drag.current = null; }}
          />
          <div className="lighting-stage-toolbar">
            <span className="text-xs font-medium text-white/65">نمای مفهومی کلید</span>
            <div className="flex items-center gap-1">
              <button
                ref={rotateLeftButton}
                type="button"
                className="lighting-icon-button"
                aria-label="چرخش نمای سه‌بعدی به چپ"
                disabled={view !== "ready"}
                hidden={view !== "ready"}
                onClick={() => scene.current?.rotate(-0.27)}
              >
                <RotateCcw aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className="lighting-icon-button"
                aria-label="چرخش نمای سه‌بعدی به راست"
                disabled={view !== "ready"}
                hidden={view !== "ready"}
                onClick={() => scene.current?.rotate(0.27)}
              >
                <RotateCw aria-hidden="true" className="size-4" />
              </button>
              <button
                ref={previewButton}
                type="button"
                className="lighting-preview-button"
                aria-disabled={modelRequested}
                hidden={view === "ready" || view === "unavailable"}
                onClick={() => {
                  if (modelRequested) return;
                  setView("loading");
                  setModelRequested(true);
                }}
              >
                <Box aria-hidden="true" className="size-4" />
                نمای سه‌بعدی
              </button>
            </div>
          </div>
          <p className="sr-only" role="status">
            {view === "loading" && "نمای سه‌بعدی در حال بارگذاری است."}
            {view === "ready" && "نمای سه‌بعدی آماده است. از دکمه‌های چرخش استفاده کنید."}
          </p>
          {view === "unavailable" && (
            <p role="status" className="lighting-fallback">
              نمای سه‌بعدی در دسترس نیست. تنظیم نور همچنان فعال است.
            </p>
          )}
        </div>

        <div className="lighting-controls">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">رنگ نور</p>
            <button
              type="button"
              aria-label="نور پس‌زمینه"
              aria-pressed={enabled}
              onClick={() => setEnabled((value) => !value)}
              className="lighting-preview-button"
            >
              <Power aria-hidden="true" className="size-4" />
              {enabled ? "روشن" : "خاموش"}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="رنگ نور پس‌زمینه">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-label={option.name}
                aria-pressed={option === color}
                onClick={() => setColor(option)}
                className="lighting-swatch"
              >
                <span aria-hidden="true" style={{ backgroundColor: option.value }} />
              </button>
            ))}
          </div>
          <label className="mt-4 grid text-sm font-bold">
            <span className="flex items-center justify-between gap-3">
              شدت نور
              <span aria-hidden="true" className="tabular-nums text-mint">{percent}</span>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={brightness}
              aria-valuetext={percent}
              onChange={(event) => setBrightness(event.currentTarget.valueAsNumber)}
              className="min-h-9 w-full accent-mint"
            />
          </label>
          {switchListed && (
            <Link
              to="/products/$slug"
              params={{ slug: "smart-switch-9" }}
              className="storefront-text-link mt-3 text-mint"
            >
              جزئیات کلید ۹ خروجی <ArrowLeft aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
