import { useEffect, useState } from "react";

import { claimListing, fetchCurrentUser, fetchListings } from "./api/client";
import { Navbar, type Page } from "./components/Navbar";
import type { Lang } from "./i18n";
import { HomePage } from "./pages/HomePage";
import { ListingFormPage } from "./pages/ListingFormPage";
import { LoginPage } from "./pages/LoginPage";
import { MyListingsPage } from "./pages/MyListingsPage";
import type { AuthUser, Listing } from "./types/listing";

const TOKEN_KEY = "donate_access_token";

function getPageFromHash(): Page {
  const hash = window.location.hash.replace("#", "") as Page;
  const valid: Page[] = [
    "home",
    "login",
    "donate",
    "request",
    "my-donations",
    "my-requests",
    "my-claims",
    "feed",
  ];
  return valid.includes(hash) ? hash : "home";
}

export default function App() {
  const [page, setPage] = useState<Page>(() => getPageFromHash());
  const [pendingPage, setPendingPage] = useState<Page | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [feedItems, setFeedItems] = useState<Listing[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    fetchCurrentUser(token)
      .then((profile) => setUser({ ...profile, access_token: token }))
      .catch(() => localStorage.removeItem(TOKEN_KEY));
  }, []);

  useEffect(() => {
    function onPopState() {
      setNotice("");
      setPage(getPageFromHash());
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (page !== "feed") return;
    fetchListings()
      .then(setFeedItems)
      .catch((err: unknown) => setNotice(err instanceof Error ? err.message : "Failed to load feed"));
  }, [page]);

  function goToPage(next: Page) {
    if (next !== page) {
      window.history.pushState({ page: next }, "", next === "home" ? "#" : `#${next}`);
      setPage(next);
    }
  }

  function handleNavigate(next: Page) {
    setNotice("");
    const needsAuth =
      next === "donate" ||
      next === "request" ||
      next === "my-donations" ||
      next === "my-requests" ||
      next === "my-claims";
    if (needsAuth && !user) {
      setPendingPage(next);
      goToPage("login");
      return;
    }
    goToPage(next);
  }

  function handleLoginSuccess(loggedIn: AuthUser) {
    localStorage.setItem(TOKEN_KEY, loggedIn.access_token);
    setUser(loggedIn);
    const destination = pendingPage ?? "home";
    setPendingPage(null);
    goToPage(destination);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setPendingPage(null);
    setNotice("");
    goToPage("home");
  }

  async function handleClaim(item: Listing) {
    setNotice("");
    if (!user) {
      setPendingPage("feed");
      goToPage("login");
      return;
    }
    try {
      const claimed = await claimListing(user.access_token, item.id);
      setNotice(
        `Confirmed "${claimed.title}"! Pickup Window: ${claimed.pickup_window}. Address: ${claimed.private_address}. Open "My Pickups" to track live GPS.`
      );
      setFeedItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: "Claimed" } : x))
      );
    } catch (err: unknown) {
      setNotice(err instanceof Error ? err.message : "Could not claim item");
    }
  }

  return (
    <>
      <Navbar
        userName={user?.name ?? null}
        lang={lang}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {notice && (
        <div className="shell" style={{ paddingBottom: 0 }}>
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "#eaf4ee",
              border: "1px solid #2e6f56",
              fontSize: 14,
            }}
          >
            {notice}
          </div>
        </div>
      )}

      {page === "home" && <HomePage lang={lang} onNavigate={handleNavigate} />}

      {page !== "home" && (
        <main className="shell">
          <div style={{ marginBottom: 14 }}>
            <button type="button" className="link-btn" onClick={() => window.history.back()}>
              ← Back
            </button>
          </div>

          {page === "login" && <LoginPage onSuccess={handleLoginSuccess} />}

          {(page === "donate" || page === "request") && user && (
            <ListingFormPage
              mode={page === "donate" ? "donation" : "request"}
              token={user.access_token}
              onCreated={() => {
                setNotice("Posted successfully!");
                goToPage(page === "donate" ? "my-donations" : "my-requests");
              }}
            />
          )}

          {(page === "my-donations" || page === "my-requests") && user && (
            <MyListingsPage
              mode={page === "my-donations" ? "donation" : "request"}
              token={user.access_token}
            />
          )}

          {page === "my-claims" && user && (
            <MyListingsPage mode="claims" token={user.access_token} />
          )}

          {page === "feed" && (
            <section>
              <h2 className="section-heading">Available Donations &amp; Requests</h2>
              <div className="card-list">
                {feedItems.length === 0 && <p className="meta">Nothing here yet.</p>}
                {feedItems.map((item) => (
                  <article key={item.id} className="card">
                    <div className="thumb">{item.category.slice(0, 6)}</div>
                    <div>
                      <h3 className="card-title">{item.title}</h3>
                      <span className="badge">
                        {item.type.toUpperCase()} · {item.badge}
                      </span>
                      <div className="meta">
                        {item.area}, {item.city} · {item.pickup_window}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={item.status !== "Open"}
                      onClick={() => handleClaim(item)}
                    >
                      {item.status !== "Open"
                        ? item.status
                        : item.type === "donation"
                          ? "Claim"
                          : "I Can Donate"}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {/* Always-Visible Floating Language Switcher */}
      <div className="lang-fab" aria-label="Language switcher">
        <button
          type="button"
          className={`lang-pill ${lang === "en" ? "active" : ""}`}
          onClick={() => setLang("en")}
        >
          English
        </button>
        <button
          type="button"
          className={`lang-pill ${lang === "te" ? "active" : ""}`}
          onClick={() => setLang("te")}
        >
          తెలుగు
        </button>
        <button
          type="button"
          className={`lang-pill ${lang === "hi" ? "active" : ""}`}
          onClick={() => setLang("hi")}
        >
          हिंदी
        </button>
      </div>
    </>
  );
}
