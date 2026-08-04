export interface DeliveryProfile {
  full_name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone_number: string;
  delivery_notes: string;
}

export type ShippingAddressFields = Pick<
  DeliveryProfile,
  "full_name" | "line1" | "line2" | "city" | "state" | "postal_code" | "country"
>;

export const EMPTY_DELIVERY_PROFILE: DeliveryProfile = {
  full_name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "US",
  phone_number: "",
  delivery_notes: "",
};

const DELIVERY_PROFILE_STORAGE_KEY = "social-plus-delivery-profile";

export function loadDeliveryProfile(): DeliveryProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(DELIVERY_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeliveryProfile>;

    return {
      ...EMPTY_DELIVERY_PROFILE,
      ...parsed,
    };
  } catch {
    return null;
  }
}

export function saveDeliveryProfile(profile: DeliveryProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DELIVERY_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function getShippingFields(profile: DeliveryProfile | null): ShippingAddressFields {
  return {
    full_name: profile?.full_name || "",
    line1: profile?.line1 || "",
    line2: profile?.line2 || "",
    city: profile?.city || "",
    state: profile?.state || "",
    postal_code: profile?.postal_code || "",
    country: profile?.country || "US",
  };
}

export function mergeShippingFields(
  shipping: ShippingAddressFields,
  existingProfile: DeliveryProfile | null,
): DeliveryProfile {
  return {
    ...EMPTY_DELIVERY_PROFILE,
    ...existingProfile,
    ...shipping,
  };
}

export function getDeliveryDestination(profile: DeliveryProfile | null) {
  if (!profile) {
    return {
      primary: "Add delivery address",
      secondary: "Tap to set shipping details",
    };
  }

  const primary = [profile.city, profile.state].filter(Boolean).join(", ") || profile.line1 || "Delivery profile";
  const secondary = [profile.country, profile.postal_code].filter(Boolean).join(" | ") || "Shipping details saved";

  return { primary, secondary };
}
