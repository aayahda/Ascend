"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { format } from "date-fns";

interface MobileChromeProps {
  profile: { display_name: string; email: string };
  partner:
    | { id: string; email: string; display_name: string | null; avatar_url: string | null }
    | null;
}

const TITLE_BY_PATH: { match: (p: string) => boolean; title: string }[] = [
  { match: (p) => p === "/app", title: "Today" },
  { match: (p) => p.startsWith("/app/calendar"), title: "Calendar" },
  { match: (p) => p.startsWith("/app/manage"), title: "Manage" },
  { match: (p) => p.startsWith("/app/habits/"), title: "Habit" },
  { match: (p) => p.startsWith("/app/report/"), title: "Report" },
];

export default function MobileChrome({ partner }: MobileChromeProps) {
  const pathname = usePathname();
  const date = format(new Date(), "EEE · MMM d").toUpperCase();
  const title = TITLE_BY_PATH.find((t) => t.match(pathname))?.title ?? "Ascend";
  const partnerInitial = (partner?.display_name?.[0] ?? partner?.email?.[0] ?? "?").toUpperCase();

  return (
    <>
      <header className="mobile-header">
        <div>
          <div className="mobile-header__date">{date}</div>
          <div className="mobile-header__title">{title}</div>
        </div>
        {partner ? (
          <div className="partner-pill">
            <span className="partner-pill__avatar">{partnerInitial}</span>
            {partner.display_name ?? "Partner"}
          </div>
        ) : null}
      </header>

      <nav className="mobile-tabs">
        <MobileTab href="/app"          icon="⭐" label="Today"    pathname={pathname} exact />
        <MobileTab href="/app/calendar" icon="📅" label="Calendar" pathname={pathname} />
        <MobileTab href="/app/manage"   icon="⚙️" label="Manage"   pathname={pathname} />
      </nav>
    </>
  );
}

function MobileTab({
  href,
  icon,
  label,
  pathname,
  exact = false,
}: {
  href: string;
  icon: string;
  label: string;
  pathname: string;
  exact?: boolean;
}) {
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  return (
    <Link href={href} className={`mobile-tab${active ? " is-active" : ""}`}>
      <span className="mobile-tab__icon">{icon}</span>
      {label}
    </Link>
  );
}
