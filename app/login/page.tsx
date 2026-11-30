import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from '@/components/NoPrefetchLink';
import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import { LoginEntryActions } from '@/components/AuthEntryActions';
import { safeReturnTo } from '@/lib/auth/validation';
import { isMockDbEnabled, MOCK_TEST_ACCOUNTS } from '@/lib/mock-db';
import { dashboardPath, getCurrentAccountForAuthEntry } from '@/lib/session';

export const metadata: Metadata = {
  title: 'ورود به حساب کاربری',
  description: 'ورود امن مدیر، وکیل و موکلان به پنل اختصاصی سایت.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const account = await getCurrentAccountForAuthEntry();
  if (account) {
    const { returnTo } = await searchParams;
    const requested = safeReturnTo(returnTo);
    if (account.role === 'CLIENT' && (requested === '/portal' || requested.startsWith('/portal/'))) {
      redirect(requested);
    }
    if (account.role !== 'CLIENT' && (requested === '/admin' || requested.startsWith('/admin/'))) {
      redirect(requested);
    }
    redirect(dashboardPath(account.role));
  }

  const mockAccounts = isMockDbEnabled() ? MOCK_TEST_ACCOUNTS : undefined;

  return (
    <AuthShell
      eyebrow="ورود کاربران"
      title="ورود به حساب کاربری"
      description="ایمیل و رمز عبور خود را وارد کنید تا به پنل متناسب با نقش حساب دسترسی داشته باشید."
    >
      <Suspense
        fallback={
          <div className="space-y-4" aria-hidden="true">
            <div className="h-20 animate-pulse rounded-sm bg-muted" />
            <div className="h-11 animate-pulse rounded-sm bg-muted" />
            <div className="h-11 animate-pulse rounded-sm bg-muted" />
          </div>
        }
      >
        <LoginEntryActions mockAccounts={mockAccounts} />
      </Suspense>

      <div className="mt-5 flex flex-col gap-3 text-sm min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
        <Link href="/forgot-password" className="font-semibold text-accent transition-colors hover:text-primary">
          رمز عبور را فراموش کرده‌ام
        </Link>
        <Link href="/" className="text-muted-foreground transition-colors hover:text-foreground">
          بازگشت به سایت
        </Link>
      </div>
    </AuthShell>
  );
}
