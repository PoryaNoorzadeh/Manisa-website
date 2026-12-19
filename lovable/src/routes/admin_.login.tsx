import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AdminError, adminHead, cardClass, useAdminAction } from "@/components/admin/Shared";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminSession } from "@/lib/admin-api";

export const Route = createFileRoute("/admin_/login")({
  beforeLoad: async () => {
    const session = await adminSession();
    if (session.admin) throw redirect({ to: "/admin" });
    return session;
  },
  head: () => adminHead("ورود"),
  component: AdminLogin,
});

function AdminLogin() {
  const { configured } = Route.useRouteContext();
  const [activate, setActivate] = useState(false);
  return (
    <main className="mx-auto grid min-h-screen max-w-lg content-center gap-4 px-5 py-10">
      <Link to="/" className="justify-self-start">
        <Logo />
      </Link>
      <section className={cardClass}>
        <h1 className="mb-5 text-2xl font-black">
          {activate ? "فعال‌سازی حساب مدیریت" : "ورود به مدیریت مانیسا"}
        </h1>
        {!configured ? (
          <p role="status" className="text-muted-foreground">
            پنل مدیریت برای این محیط تنظیم نشده است.
          </p>
        ) : (
          <>
            {activate ? <Enrollment /> : <LoginForm />}
            <Button
              type="button"
              variant="link"
              className="mt-4 px-0"
              onClick={() => setActivate(!activate)}
            >
              {activate ? "بازگشت به ورود" : "فعال‌سازی با کد دعوت"}
            </Button>
          </>
        )}
      </section>
    </main>
  );
}

function OtpField() {
  return (
    <label className="grid gap-2">
      کد برنامهٔ تأیید
      <Input
        name="code"
        dir="ltr"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
      />
    </label>
  );
}

function LoginForm() {
  const action = useAdminAction();
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(
          {
            type: "login",
            username: String(fields.get("username")),
            password: String(fields.get("password")),
            code: String(fields.get("code")),
          },
          () => window.location.assign("/admin"),
        );
      }}
    >
      <label className="grid gap-2">
        نام کاربری
        <Input name="username" dir="ltr" autoComplete="username" maxLength={64} required />
      </label>
      <label className="grid gap-2">
        گذرواژه
        <Input
          name="password"
          dir="ltr"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
        />
      </label>
      <OtpField />
      <AdminError text={action.error} />
      <Button type="submit" disabled={action.busy}>
        ورود
      </Button>
    </form>
  );
}

type EnrollmentData = { token: string; username: string; secret: string; setup: string };

function Enrollment() {
  const action = useAdminAction();
  const [enrollment, setEnrollment] = useState<EnrollmentData>();
  return enrollment ? (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        void action.run(
          {
            type: "enroll.finish",
            token: enrollment.token,
            setup: enrollment.setup,
            password: String(fields.get("password")),
            code: String(fields.get("code")),
          },
          () => window.location.assign("/admin"),
        );
      }}
    >
      <p className="text-sm leading-7">
        کلید زیر را برای <bdi>{enrollment.username}</bdi> در برنامهٔ تأیید دومرحله‌ای وارد کنید و کد
        شش‌رقمی آن را بنویسید.
      </p>
      <output dir="ltr" className="break-all rounded-xl bg-muted p-3 font-mono">
        {enrollment.secret}
      </output>
      <label className="grid gap-2">
        گذرواژهٔ جدید
        <Input
          name="password"
          dir="ltr"
          type="password"
          minLength={14}
          maxLength={128}
          autoComplete="new-password"
          required
        />
      </label>
      <OtpField />
      <AdminError text={action.error} />
      <Button type="submit" disabled={action.busy}>
        فعال‌سازی و ورود
      </Button>
    </form>
  ) : (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const token = String(new FormData(event.currentTarget).get("token")).trim().toLowerCase();
        void action.run({ type: "enroll.start", token }, ({ enrollment: data }) => {
          if (data) setEnrollment({ token, ...data });
        });
      }}
    >
      <label className="grid gap-2">
        کد دعوت
        <Input name="token" dir="ltr" autoComplete="off" maxLength={64} required />
      </label>
      <AdminError text={action.error} />
      <Button type="submit" disabled={action.busy}>
        دریافت کلید تأیید
      </Button>
    </form>
  );
}
