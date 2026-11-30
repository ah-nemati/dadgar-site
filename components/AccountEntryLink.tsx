import type { AnchorHTMLAttributes, ReactNode } from 'react';
import Link from '@/components/NoPrefetchLink';

type AccountEntryLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  children: ReactNode;
  returnTo?: string;
  guestHref?: string;
};

export default function AccountEntryLink({
  children,
  returnTo = '/account',
  guestHref = '/login',
  className,
  ...props
}: AccountEntryLinkProps) {
  const baseHref = guestHref === '/signup' ? '/signup' : '/login';
  const href =
    returnTo && returnTo !== '/account'
      ? `${baseHref}?returnTo=${encodeURIComponent(returnTo)}`
      : baseHref;

  return (
    <Link href={href} className={className} {...props}>
      {children}
    </Link>
  );
}
