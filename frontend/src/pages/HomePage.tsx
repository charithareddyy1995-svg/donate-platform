import { useState } from "react";

import type { Page } from "../components/Navbar";
import { TRANSLATIONS, type Lang } from "../i18n";

interface HomePageProps {
  lang: Lang;
  onNavigate: (page: Page) => void;
}

export function HomePage({ lang, onNavigate }: HomePageProps) {
  const t = TRANSLATIONS[lang];
  const [policyModal, setPolicyModal] = useState<string | null>(null);

  return (
    <>
      <main className="shell">
        <section className="mission-card">
          <span className="motto-pill">{t.motto}</span>
          <h1>{t.heroTitle}</h1>
          <p className="mission-story">{t.heroBody}</p>
        </section>

        <section>
          <h2 className="section-heading">{t.howHeading}</h2>
          <div className="how-stack">
            {t.steps.map((step) => (
              <article key={step.title} className="how-row">
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="action-box">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onNavigate("donate")}
          >
            {t.donateBtn}
          </button>

          <button
            type="button"
            className="btn btn-sage btn-block"
            onClick={() => onNavigate("request")}
          >
            {t.requestBtn}
          </button>

          <div className="sub-links">
            <button type="button" className="link-btn" onClick={() => onNavigate("my-donations")}>
              {t.myDonations}
            </button>
            <span>|</span>
            <button type="button" className="link-btn" onClick={() => onNavigate("my-requests")}>
              {t.myRequests}
            </button>
            <span>|</span>
            <button type="button" className="link-btn" onClick={() => onNavigate("my-claims")}>
              My Pickups
            </button>
          </div>

          <button
            type="button"
            className="btn btn-block"
            style={{ marginTop: 4 }}
            onClick={() => onNavigate("feed")}
          >
            {t.browseFeed}
          </button>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <strong style={{ color: "#ffffff" }}>DONATE – From your heart to their hands ❤️</strong>
          <div className="footer-links">
            <button
              type="button"
              onClick={() =>
                setPolicyModal(
                  "Safety Guidelines: Meet in well-lit public places. Never share OTPs or bank details. Food donations must be fresh and properly packed."
                )
              }
            >
              Safety Guidelines
            </button>
            <button
              type="button"
              onClick={() =>
                setPolicyModal(
                  "Terms of Use: Every item on DONATE must be 100% free. Selling or commercial promotion is strictly prohibited."
                )
              }
            >
              Terms of Use
            </button>
            <button
              type="button"
              onClick={() =>
                setPolicyModal(
                  "Privacy Policy: Phone numbers and exact pickup addresses remain hidden until a match is confirmed."
                )
              }
            >
              Privacy Policy
            </button>
          </div>

          {policyModal && (
            <div style={{ fontSize: 12, color: "#d1d5db", maxWidth: 520, margin: "0 auto" }}>
              {policyModal}{" "}
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                style={{ color: "#fca5a5", background: "none", border: "none", cursor: "pointer" }}
              >
                Close
              </button>
            </div>
          )}

          <div className="footer-copy">© 2026 DONATE Platform. All rights reserved.</div>
        </div>
      </footer>
    </>
  );
}
