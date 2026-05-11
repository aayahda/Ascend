"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { format } from "date-fns";

interface SidebarProps {
  profile: {
    id: string;
    email: string;
    display_name: string;
    avatar_url: string | null;
  };
  partner:
    | { id: string; email: string; display_name: string | null; avatar_url: string | null }
    | null;
}

export default function Sidebar({ profile, partner }: SidebarProps) {
  const pathname = usePathname();
  const today = format(new Date(), "EEE · MMM d · yyyy").toUpperCase();
  const initial = (profile.display_name?.[0] ?? "A").toUpperCase();
  const partnerInitial = (partner?.display_name?.[0] ?? partner?.email?.[0] ?? "?").toUpperCase();

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand__mark">A</div>
        <div>
          <div className="sidebar-brand__name">ASCEND</div>
          <div className="sidebar-brand__tag">
            {partner ? `${profile.display_name} & ${partner.display_name ?? "partner"}` : profile.display_name}
          </div>
        </div>
      </div>

      <div className="sidebar-date">{today}</div>

      <nav className="sidebar-nav">
        <NavItem href="/app"          icon="⭐" label="Today"      pathname={pathname} exact />
        <NavItem href="/app/calendar" icon="📅" label="Calendar"   pathname={pathname} />
        <NavItem href="/app/manage"   icon="⚙️" label="Manage"     pathname={pathname} />
      </nav>

      <div className="sidebar-partner">
        <div className="font-mono text-xs uppercase opacity-60 mb-2">Paired with</div>
        {partner ? (
          <>
            <div className="flex items-center gap-3">
              <div className="partner-avatar">{partnerInitial}</div>
              <div>
                <div className="font-black">{partner.display_name ?? "Partner"}</div>
                <div className="text-xs opacity-70">{partner.email}</div>
              </div>
            </div>
            {/* Shared streak placeholder — wired in Task 7 */}
            <div className="card card--pink mt-4 text-center" style={{ padding: 12 }}>
              <div className="font-mono text-xs uppercase opacity-70">Shared streak</div>
              <div className="font-extrabold mt-2" style={{ fontSize: "1.6rem" }}>🔥 0</div>
            </div>
          </>
        ) : (
          <Link href="/app/manage" className="card card--mint block text-center" style={{ padding: 12 }}>
            <div className="font-mono text-xs uppercase opacity-70">No partner yet</div>
            <div className="font-bold mt-1">Pair with someone →</div>
          </Link>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="text-xs opacity-60 truncate">{profile.email}</div>
        <form action="/auth/signout" method="POST" className="mt-2">
          <button type="submit" className="btn" style={{ fontSize: "0.8rem", padding: "8px 14px" }}>
            Sign out
          </button>
        </form>
      </div>

      {/* keep TS happy — initial is unused otherwise */}
      <span hidden>{initial}</span>
    </aside>
  );
}

function NavItem({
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
    <Link href={href} className={`nav-item${active ? " is-active" : ""}`}>
      <span className="nav-item__icon">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
