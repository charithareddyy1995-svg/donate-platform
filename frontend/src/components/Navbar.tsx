import { TRANSLATIONS, type Lang } from "../i18n";

export type Page =
  | "home"
  | "login"
  | "donate"
  | "request"
  | "my-donations"
  | "my-requests"
  | "my-claims"
  | "feed";

interface NavbarProps {
  userName: string | null;
  lang: Lang;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

export function Navbar({ userName, lang, onNavigate, onLogout }: NavbarProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={() => onNavigate("home")}>
          DONATE ❤️
        </button>
        <span className="city-chip">Hyderabad</span>
        {userName ? (
          <button type="button" className="btn" onClick={onLogout}>
            {t.logout} ({userName})
          </button>
        ) : (
          <button type="button" className="btn" onClick={() => onNavigate("login")}>
            {t.login}
          </button>
        )}
      </div>
    </header>
  );
}
