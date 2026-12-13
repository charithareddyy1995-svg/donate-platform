import type { AuthUser, Listing, ListingType, MatchedListing } from "../types/listing";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "detail" in data && typeof data.detail === "string"
        ? data.detail
        : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export function fetchListings(params?: {
  type?: ListingType;
  category?: string;
  q?: string;
}): Promise<Listing[]> {
  const query = new URLSearchParams();
  if (params?.type) query.set("type", params.type);
  if (params?.category) query.set("category", params.category);
  if (params?.q) query.set("q", params.q);
  const qs = query.toString();
  return request<Listing[]>(qs ? `/listings?${qs}` : "/listings");
}

export function fetchMyListings(token: string, type: ListingType): Promise<MatchedListing[]> {
  return request<MatchedListing[]>(`/listings/mine?type=${type}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function fetchMyClaims(token: string): Promise<MatchedListing[]> {
  return request<MatchedListing[]>("/listings/claims", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createListing(
  token: string,
  payload: {
    type: ListingType;
    title: string;
    category: string;
    area: string;
    city: string;
    private_address: string;
    pickup_window: string;
    donor_lat?: number;
    donor_lng?: number;
  },
): Promise<Listing> {
  return request<Listing>("/listings", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function claimListing(token: string, listingId: number): Promise<MatchedListing> {
  return request<MatchedListing>(`/listings/${listingId}/claim`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function shareLiveLocation(
  token: string,
  listingId: number,
  lat: number,
  lng: number,
): Promise<MatchedListing> {
  return request<MatchedListing>(`/listings/${listingId}/location`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ lat, lng }),
  });
}

export function sendOtpCode(identifier: string): Promise<{ message: string; dev_otp: string }> {
  return request<{ message: string; dev_otp: string }>("/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ identifier }),
  });
}

export function registerAccount(payload: {
  identifier: string;
  password: string;
  name: string;
  otp?: string;
}): Promise<AuthUser> {
  return request<AuthUser>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: {
  identifier: string;
  password?: string;
  otp?: string;
}): Promise<AuthUser> {
  return request<AuthUser>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resetPassword(payload: {
  identifier: string;
  otp: string;
  new_password: string;
}): Promise<{ message: string }> {
  return request<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser(token: string): Promise<{ email: string; name: string }> {
  return request<{ email: string; name: string }>("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
