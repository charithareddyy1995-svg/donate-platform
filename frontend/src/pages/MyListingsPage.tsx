import { useEffect, useState } from "react";

import { fetchMyClaims, fetchMyListings, shareLiveLocation } from "../api/client";
import type { ListingType, MatchedListing } from "../types/listing";

interface MyListingsPageProps {
  mode: ListingType | "claims";
  token: string;
}

export function MyListingsPage({ mode, token }: MyListingsPageProps) {
  const [items, setItems] = useState<MatchedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const loader = mode === "claims" ? fetchMyClaims(token) : fetchMyListings(token, mode);

    loader
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load items");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, token]);

  function handleUpdateLiveGps(listingId: number) {
    if (!navigator.geolocation) {
      setStatusMsg("GPS not supported on this browser.");
      return;
    }
    setStatusMsg("Updating live GPS location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const updated = await shareLiveLocation(
            token,
            listingId,
            pos.coords.latitude,
            pos.coords.longitude
          );
          setItems((prev) => prev.map((x) => (x.id === listingId ? updated : x)));
          setStatusMsg("Live location updated! The other person can now track your pin.");
        } catch (err: unknown) {
          setStatusMsg(err instanceof Error ? err.message : "Failed to update location");
        }
      },
      () => setStatusMsg("Location permission denied.")
    );
  }

  function mapUrl(item: MatchedListing, target: "donor" | "claimer"): string | null {
    const lat = target === "donor" ? item.donor_lat : item.claimer_lat;
    const lng = target === "donor" ? item.donor_lng : item.claimer_lng;
    if (lat != null && lng != null) {
      return `https://google.com{lat},${lng}`;
    }
    if (target === "donor" && item.private_address) {
      return `https://google.com{encodeURIComponent(item.private_address)}`;
    }
    return null;
  }

  return (
    <section>
      <h2 className="section-heading">
        {mode === "donation"
          ? "My Donations"
          : mode === "request"
            ? "My Requests"
            : "Items I Claimed / Fulfilling"}
      </h2>

      {statusMsg && (
        <div
          style={{
            padding: 10,
            marginBottom: 12,
            borderRadius: 10,
            background: "#eaf4ee",
            border: "1px solid #2e6f56",
            fontSize: 13,
          }}
        >
          {statusMsg}
        </div>
      )}

      {loading && <p className="meta">Loading...</p>}
      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
      {!loading && !error && items.length === 0 && <p className="meta">Nothing here yet.</p>}

      <div className="card-list">
        {items.map((item) => {
          const donorMap = mapUrl(item, "donor");
          const claimerMap = mapUrl(item, "claimer");

          return (
            <article key={item.id} className="how-row" style={{ display: "grid", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{item.title}</h3>
                <span className="badge">{item.status}</span>
              </div>

              <div className="meta">
                {item.category} · {item.area}, {item.city} · Window: <strong>{item.pickup_window}</strong>
              </div>

              {item.status === "Claimed" && mode !== "claims" && (
                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: "#fdf6e7",
                    border: "1px solid #e2c792",
                    fontSize: 13,
                  }}
                >
                  🔔 <strong>Notification:</strong> Someone (<strong>{item.claimed_by}</strong>) claimed
                  your item! Please keep it handy for <strong>{item.pickup_window}</strong>.
                </div>
              )}

              {item.status === "Claimed" && (
                <div style={{ fontSize: 13, display: "grid", gap: 6 }}>
                  <div>
                    <strong>Pickup Address:</strong> {item.private_address}
                  </div>
                  <div>
                    <strong>Donor Contact:</strong> {item.owner_contact} |{" "}
                    <strong>Receiver/Helper Contact:</strong> {item.claimed_by}
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-sage"
                      onClick={() => handleUpdateLiveGps(item.id)}
                    >
                      📡 Share My Live GPS
                    </button>

                    {donorMap && (
                      <a
                        href={donorMap}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                        style={{ textDecoration: "none" }}
                      >
                        🗺️ Track Pickup Location
                      </a>
                    )}

                    {claimerMap && (
                      <a
                        href={claimerMap}
                        target="_blank"
                        rel="noreferrer"
                        className="btn"
                        style={{ textDecoration: "none" }}
                      >
                        🚚 Track Helper Live Pin
                      </a>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
