export type ListingType = "donation" | "request";

export interface Listing {
  id: number;
  type: ListingType;
  title: string;
  category: string;
  badge: string;
  area: string;
  city: string;
  pickup_window: string;
  status: string;
  image_url: string;
}

export interface MatchedListing extends Listing {
  owner_contact: string;
  claimed_by?: string | null;
  private_address: string;
  donor_lat?: number | null;
  donor_lng?: number | null;
  claimer_lat?: number | null;
  claimer_lng?: number | null;
  donor_notified: boolean;
}

export interface AuthUser {
  email: string;
  name: string;
  access_token: string;
}
