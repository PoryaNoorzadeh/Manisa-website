import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p dir="ltr" className="text-6xl font-black text-accent">
          ۴۰۴
        </p>
        <h1 className="mt-4 text-2xl font-black">صفحه پیدا نشد</h1>
        <Link to="/" className="mt-6 inline-block font-bold text-accent">
          بازگشت به خانه
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ reset }: ErrorComponentProps) {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-black">صفحه بارگذاری نشد</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-5">
          <button type="button" onClick={reset} className="font-bold text-accent">
            تلاش دوباره
          </button>
          <a href="/" className="font-bold text-accent">
            بازگشت به خانه
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "مانیسا | خانه هوشمند" },
      { name: "description", content: "مانیسا، تجهیزات و نرم‌افزار خانهٔ هوشمند." },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
