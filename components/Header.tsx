'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowLeft, CircleUserRound, Mail, Menu, Phone, X } from 'lucide-react';
import Link from '@/components/NoPrefetchLink';
import AccountEntryLink from '@/components/AccountEntryLink';
import Seal from './Seal';
import { Button } from '@/components/ui/button';
import type { Firm } from '@/types/content';

const DESKTOP_NAV = [
  { href: '/', label: 'خانه' },
  { href: '/practice-areas', label: 'حوزه‌های حقوقی' },
  { href: '/lawyer-ahvaz', label: 'وکیل در اهواز' },
  { href: '/online-legal-consultation', label: 'مشاوره آنلاین' },
  { href: '/fees', label: 'تعرفه‌ها' },
  { href: '/blog', label: 'مجله حقوقی' },
  { href: '/contact', label: 'تماس' },
];

const MOBILE_NAV = [
  ...DESKTOP_NAV,
  { href: '/about', label: 'درباره دفتر' },
  { href: '/faq', label: 'سوالات متداول' },
];

export default function Header({ firm }: { firm: Firm }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!menuOpen && dialog.open) {
      dialog.close();
    }
  }, [menuOpen]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="site-header">
      <div className="site-header__utility hidden xl:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-2.5">
          <div className="flex items-center gap-6">
            <a href={firm.phoneHref} className="header-meta-link"><Phone size={13} aria-hidden="true" /><span dir="ltr">{firm.phone}</span></a>
            <a href={`mailto:${firm.email}`} className="header-meta-link"><Mail size={13} aria-hidden="true" /><span dir="ltr">{firm.email}</span></a>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/faq" className="header-meta-link">پرسش‌های متداول</Link>
            <Link href="/about" className="header-meta-link">درباره دفتر</Link>
            <AccountEntryLink className="header-meta-link font-bold"><CircleUserRound size={14} aria-hidden="true" /> حساب کاربری</AccountEntryLink>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-6">
        <div className="site-header__main flex items-center gap-2 sm:gap-4">
          <Link href="/" prefetch className="site-brand shrink-0" aria-label="صفحه اصلی">
            <Seal size={42} />
            <div className="site-brand__copy">
              <div className="site-brand__name">{firm.name}</div>
              <div className="site-brand__meta">وکیل پایه یک دادگستری</div>
            </div>
          </Link>

          <nav className="header-desktop-nav" aria-label="منوی اصلی">
            {DESKTOP_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link key={item.href} href={item.href} prefetch aria-current={active ? 'page' : undefined} className="header-desktop-nav-link">
                  <span className="relative z-10">{item.label}</span>
                  {active && <span className="header-nav-active-pill" aria-hidden="true" />}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions mr-auto flex shrink-0 items-center gap-2">
            <Button asChild size="sm" className="header-desktop-cta">
              <Link href="/online-legal-consultation" prefetch>صحبت با وکیل <ArrowLeft size={15} aria-hidden="true" /></Link>
            </Button>
            <AccountEntryLink className="header-icon-button header-account-button inline-flex" aria-label="حساب کاربری">
              <CircleUserRound size={20} aria-hidden="true" />
            </AccountEntryLink>

            <div className="header-menu-trigger">
              <button
                type="button"
                className="header-icon-button inline-flex"
                aria-label="باز کردن منو"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-dialog"
                onClick={() => setMenuOpen(true)}
              >
                <Menu size={21} aria-hidden="true" />
              </button>

              <dialog
                ref={dialogRef}
                id="mobile-nav-dialog"
                aria-labelledby="mobile-nav-title"
                className="mobile-nav-dialog"
                onClose={() => setMenuOpen(false)}
                onClick={(event) => {
                  if (event.target === dialogRef.current) setMenuOpen(false);
                }}
              >
                <div className="flex h-full flex-col bg-white text-foreground">
                  <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-5 py-5 text-right">
                    <div className="flex items-center gap-3">
                      <Seal size={38} />
                      <div>
                        <h2 id="mobile-nav-title" className="text-sm font-extrabold text-foreground">{firm.name}</h2>
                        <p className="mt-1 text-xs text-muted-foreground">دفتر خدمات حقوقی</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="header-icon-button inline-flex"
                      aria-label="بستن منو"
                      onClick={() => setMenuOpen(false)}
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <nav className="flex-1 overflow-y-auto p-4" aria-label="منوی موبایل">
                    <div className="space-y-1.5">
                      {MOBILE_NAV.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          prefetch
                          data-active={isActive(item.href)}
                          className="mobile-nav-link"
                          onClick={() => setMenuOpen(false)}
                        >
                          <span>{item.label}</span>
                          <ArrowLeft size={15} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                    <div className="my-5 h-px bg-sky-100" />
                    <Button asChild className="w-full">
                      <Link href="/online-legal-consultation" onClick={() => setMenuOpen(false)}>
                        شروع مشاوره حقوقی <ArrowLeft size={16} aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="mt-3 w-full">
                      <AccountEntryLink onClick={() => setMenuOpen(false)}>
                        <CircleUserRound size={17} aria-hidden="true" /> ورود به حساب کاربری
                      </AccountEntryLink>
                    </Button>
                  </nav>
                </div>
              </dialog>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
