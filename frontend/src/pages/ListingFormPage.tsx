import { useState } from "react";

import { createListing } from "../api/client";
import type { ListingType } from "../types/listing";

interface ListingFormPageProps {
  mode: ListingType;
  token: string;
  onCreated: () => void;
}

const CATEGORIES = ["Books", "Clothes", "Food", "Essentials", "Electronics", "Furniture"];

export function ListingFormPage({ mode, token, onCreated }: ListingFormPageProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [area, setArea] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [privateAddress, setPrivateAddress] = useState("");
  const [pickupWindow, setPickupWindow] = useState("Today, 5:00 PM - 7:00 PM");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handlePinLocation() {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not supported in this browser");
      return;
    }
    setGpsStatus("Capturing current GPS location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus("Live GPS pin attached!");
      },
      () => setGpsStatus("Location permission denied—address text will still be used.")
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createListing(token, {
        type: mode,
        title,
        category,
        area,
        city,
        private_address: privateAddress,
        pickup_window: pickupWindow,
        donor_lat: coords?.lat,
        donor_lng: coords?.lng,
      });
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save listing");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="action-box" style={{ maxWidth: 460, margin: "0 auto" }}>
      <h2 style={{ margin: 0, color: "#1e4d3b" }}>
        {mode === "donation" ? "Post a Donation" : "Post a Request"}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        <input
          required
          minLength={3}
          placeholder="Item title (e.g., 10th grade text books)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Area (e.g., Kokapet)"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />
        <input
          required
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />
        <input
          required
          placeholder="Scheduled Pickup Window (e.g., Today, 5:00 PM - 7:00 PM)"
          value={pickupWindow}
          onChange={(e) => setPickupWindow(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />
        <input
          required
          minLength={5}
          placeholder="Exact pickup address (hidden until matched)"
          value={privateAddress}
          onChange={(e) => setPrivateAddress(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />

        <button type="button" className="btn btn-sage" onClick={handlePinLocation}>
          📍 Share Exact Pickup GPS Pin (Optional)
        </button>
        {gpsStatus && <p className="meta" style={{ margin: 0 }}>{gpsStatus}</p>}

        {error && <p style={{ margin: 0, color: "#b91c1c", fontSize: 13 }}>{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Posting..." : mode === "donation" ? "Publish Donation" : "Publish Request"}
        </button>
      </form>
    </section>
  );
}
