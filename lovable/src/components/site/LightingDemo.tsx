import { Lightbulb, Power } from "lucide-react";
import { useState } from "react";

const colors = [
  { name: "آبی", value: "oklch(0.75 0.15 273)" },
  { name: "کهربایی", value: "oklch(0.82 0.15 72)" },
  { name: "فیروزه‌ای", value: "oklch(0.82 0.14 182)" },
  { name: "بنفش", value: "oklch(0.76 0.15 330)" },
  { name: "سفید", value: "oklch(0.98 0 0)" },
] as const;

export function LightingDemo() {
  const [enabled, setEnabled] = useState(true);
  const [color, setColor] = useState<(typeof colors)[number]>(colors[2]);
  const [brightness, setBrightness] = useState(80);
  const percent = new Intl.NumberFormat("fa-IR", { style: "percent" }).format(brightness / 100);

  return (
    <section
      id="lighting-demo"
      aria-labelledby="lighting-title"
      className="mx-auto mt-24 max-w-7xl scroll-mt-24 px-6"
    >
      <div className="grid overflow-hidden rounded-[2.5rem] bg-night text-primary-foreground md:grid-cols-2">
        <div className="p-7 sm:p-10">
          <Lightbulb aria-hidden="true" className="size-8 text-teal" />
          <h2 id="lighting-title" className="mt-4 text-3xl font-black md:text-4xl">
            نور، به رنگ شما
          </h2>
          <p className="mt-3 max-w-sm leading-7 text-primary-foreground/75">
            رنگ و شدت نور پس‌زمینهٔ کلید را در این پیش‌نمایش تعاملی امتحان کنید.
          </p>
          <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="رنگ نور پس‌زمینه">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-label={option.name}
                aria-pressed={option === color}
                onClick={() => setColor(option)}
                className="grid size-11 place-items-center rounded-full border-2 border-transparent aria-pressed:border-primary-foreground"
              >
                <span
                  aria-hidden="true"
                  className="size-6 rounded-full"
                  style={{ backgroundColor: option.value }}
                />
              </button>
            ))}
          </div>
          <label className="mt-5 grid gap-2 text-sm font-bold">
            <span className="flex items-center justify-between gap-3">
              شدت نور
              <span aria-hidden="true">{percent}</span>
            </span>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={brightness}
              aria-valuetext={percent}
              onChange={(event) => setBrightness(event.currentTarget.valueAsNumber)}
              className="min-h-8 w-full accent-teal"
            />
          </label>
        </div>
        <div className="grid min-h-56 place-items-center bg-primary-foreground/5 p-8">
          <button
            type="button"
            aria-label="نور پس‌زمینه"
            aria-pressed={enabled}
            onClick={() => setEnabled((value) => !value)}
            className="grid size-36 place-items-center rounded-4xl border border-primary-foreground/20 bg-primary shadow-xl transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-teal"
          >
            <span
              className="grid size-20 place-items-center rounded-full border-2 transition"
              style={{
                borderColor: enabled ? color.value : "currentColor",
                color: enabled ? color.value : "inherit",
                opacity: enabled ? brightness / 100 : 0.4,
                boxShadow: enabled ? `0 0 32px ${color.value}` : undefined,
              }}
            >
              <Power aria-hidden="true" className="size-7" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
