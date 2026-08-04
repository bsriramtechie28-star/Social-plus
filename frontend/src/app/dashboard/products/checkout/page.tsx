"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Loader2, Lock, MapPin, Truck } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { api } from "@/lib/api";
import {
  getShippingFields,
  loadDeliveryProfile,
  mergeShippingFields,
  saveDeliveryProfile,
} from "@/lib/delivery-profile";
import type { ProductCartItem } from "@/lib/types";

const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;

interface ShippingForm {
  full_name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

const EMPTY_SHIPPING: ShippingForm = {
  full_name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "US",
};

function CheckoutForm({ orderId }: { orderId: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setError(null);

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard/products/cart?success=1&order=${orderId}`,
      },
    });

    if (submitError) {
      setError(submitError.message || "Payment failed");
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-6">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard size={18} className="text-purple-400" />
          <h2 className="font-semibold text-white">Payment Method</h2>
        </div>
        <p className="mb-4 text-xs text-gray-500">
          Card, Apple Pay, and Google Pay are accepted for hardware orders.
        </p>
        <PaymentElement options={{ layout: "tabs" }} />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!stripe || paying}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-4 text-lg font-bold text-white shadow-lg shadow-purple-500/25 transition-all hover:from-purple-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {paying ? <Loader2 size={20} className="animate-spin" /> : <Lock size={18} />}
        {paying ? "Processing..." : "Pay for hardware"}
      </button>
    </form>
  );
}

export default function ProductCheckoutPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shipping, setShipping] = useState<ShippingForm>(EMPTY_SHIPPING);
  const [shippingSubmitted, setShippingSubmitted] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const stored = loadDeliveryProfile();
    if (stored) {
      setShipping(getShippingFields(stored));
    }

    api.get<ProductCartItem[]>("/product-cart/")
      .then((items) => {
        setCartCount(items.reduce((count, item) => count + item.quantity, 0));
        if (items.length === 0) {
          setError("Your gear cart is empty.");
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load hardware cart");
      })
      .finally(() => setLoading(false));
  }, []);

  const startCheckout = (shippingAddress: ShippingForm) => {
    if (!stripePromise) {
      setError("Payment is unavailable because the Stripe publishable key is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    api.post<{ client_secret: string; order_id: number }>("/product-orders/checkout", {
      shipping_address: { ...shippingAddress, line2: shippingAddress.line2 || undefined },
    })
      .then((res) => {
        setClientSecret(res.client_secret);
        setOrderId(res.order_id);
      })
      .catch((err) => {
        setError(err.message || "Failed to create hardware checkout session");
      })
      .finally(() => setLoading(false));
  };

  const handleShippingSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!shipping.full_name || !shipping.line1 || !shipping.city || !shipping.state || !shipping.postal_code) {
      setError("Please fill in all required shipping fields");
      return;
    }

    saveDeliveryProfile(mergeShippingFields(shipping, loadDeliveryProfile()));
    setShippingSubmitted(true);
    startCheckout(shipping);
  };

  const inputClass =
    "w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-gray-500 transition-all focus:border-purple-500/50 focus:outline-none focus:ring-1 focus:ring-purple-500/25";

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-[#0a0a12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <AppBackButton
              fallbackHref="/dashboard/products/cart"
              className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
              iconClassName="text-gray-400"
            />
            <div className="flex items-center gap-3">
              <Lock size={18} className="text-purple-400" />
              <div>
                <h1 className="text-xl font-bold">Hardware checkout</h1>
                <p className="text-xs text-white/45">{cartCount} item{cartCount === 1 ? "" : "s"} ready to ship</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-6 py-8">
        {!shippingSubmitted && !loading && !error ? (
          <form onSubmit={handleShippingSubmit} className="space-y-6">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-6">
              <div className="mb-1 flex items-center gap-2">
                <MapPin size={18} className="text-purple-400" />
                <h2 className="font-semibold text-white">Shipping Address</h2>
              </div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="text-xs text-gray-500">Required for laptop, monitor, and accessory delivery.</p>
                <Link href="/dashboard/delivery" className="text-xs font-medium text-purple-300 hover:text-purple-200">
                  Manage delivery profile
                </Link>
              </div>

              <div className="mb-4 flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 p-3">
                <Truck size={14} className="flex-shrink-0 text-blue-400" />
                <p className="text-xs text-blue-400">Flat shipping rate: $12.99</p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={shipping.full_name}
                  onChange={(event) => setShipping({ ...shipping, full_name: event.target.value })}
                  className={inputClass}
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 1 *"
                  value={shipping.line1}
                  onChange={(event) => setShipping({ ...shipping, line1: event.target.value })}
                  className={inputClass}
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (optional)"
                  value={shipping.line2}
                  onChange={(event) => setShipping({ ...shipping, line2: event.target.value })}
                  className={inputClass}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City *"
                    value={shipping.city}
                    onChange={(event) => setShipping({ ...shipping, city: event.target.value })}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="State *"
                    value={shipping.state}
                    onChange={(event) => setShipping({ ...shipping, state: event.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Postal Code *"
                    value={shipping.postal_code}
                    onChange={(event) => setShipping({ ...shipping, postal_code: event.target.value })}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Country"
                    value={shipping.country}
                    onChange={(event) => setShipping({ ...shipping, country: event.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-4 text-lg font-bold text-white shadow-lg shadow-purple-500/25 transition-all hover:from-purple-500 hover:to-blue-500"
            >
              Continue to Payment
            </button>
          </form>
        ) : null}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-20">
            <Loader2 size={32} className="animate-spin text-purple-500" />
            <p className="text-sm text-gray-500">Preparing hardware checkout...</p>
          </div>
        ) : null}

        {error && !loading ? (
          <div className="py-20 text-center">
            <p className="mb-4 text-red-400">{error}</p>
            <Link href="/dashboard/products/cart" className="text-purple-400 hover:text-purple-300">
              Back to gear cart
            </Link>
          </div>
        ) : null}

        {clientSecret && orderId && !loading && !error && stripePromise ? (
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: "night",
                variables: {
                  colorPrimary: "#8b5cf6",
                  colorBackground: "#0a0a12",
                  colorText: "#e5e7eb",
                  colorDanger: "#ef4444",
                  fontFamily: "inherit",
                  borderRadius: "12px",
                },
              },
            }}
          >
            <CheckoutForm orderId={orderId} />
          </Elements>
        ) : null}

        {clientSecret && orderId && !loading && !error && !stripePromise ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            Stripe is not configured in the frontend right now. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and reload the app.
          </div>
        ) : null}
      </div>
    </div>
  );
}
