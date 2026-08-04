"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, Loader2, CreditCard, Truck, MapPin } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { api } from "@/lib/api";
import {
  getShippingFields,
  loadDeliveryProfile,
  mergeShippingFields,
  saveDeliveryProfile,
} from "@/lib/delivery-profile";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import type { CartItem } from "@/lib/types";

const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;
const ORDERS_BACK_KEY = "socialplus.ordersReturnTo";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setError(null);
    window.sessionStorage.setItem(
      ORDERS_BACK_KEY,
      `${window.location.pathname}${window.location.search}`,
    );

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard/orders?success=1&order=${orderId}`,
      },
    });

    if (submitError) {
      setError(submitError.message || "Payment failed");
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="ios-card bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard size={18} className="text-purple-400" />
          <h2 className="font-semibold text-white">Payment Method</h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Card, Apple Pay, and Google Pay are accepted.
        </p>
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || paying}
        className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-lg shadow-purple-500/25 transition-all"
      >
        {paying ? (
          <Loader2 size={20} className="animate-spin" />
        ) : (
          <Lock size={18} />
        )}
        {paying ? "Processing..." : "Pay Now"}
      </button>

    </form>
  );
}

export default function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasPhysical, setHasPhysical] = useState(false);
  const [shipping, setShipping] = useState<ShippingForm>(EMPTY_SHIPPING);
  const [shippingSubmitted, setShippingSubmitted] = useState(false);
  const [, setCartItems] = useState<CartItem[]>([]);

  // First load cart to check for physical items
  useEffect(() => {
    const stored = loadDeliveryProfile();
    if (stored) {
      setShipping(getShippingFields(stored));
    }

    api.get<CartItem[]>("/cart/")
      .then((items) => {
        setCartItems(items);
        const physical = items.some(
          (ci) => ci.book.delivery_type === "physical" || ci.book.delivery_type === "both"
        );
        setHasPhysical(physical);
        if (!physical) {
          // No physical items — go straight to checkout
          startCheckout(null);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load cart");
        setLoading(false);
      });
  }, []);

  const startCheckout = (shippingAddress: ShippingForm | null) => {
    if (!stripePromise) {
      setError("Payment is unavailable because the Stripe publishable key is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    const body = shippingAddress
      ? { shipping_address: { ...shippingAddress, line2: shippingAddress.line2 || undefined } }
      : {};

    api.post<{ client_secret: string; order_id: number }>("/orders/checkout", body)
      .then((res) => {
        setClientSecret(res.client_secret);
        setOrderId(res.order_id);
      })
      .catch((err) => {
        setError(err.message || "Failed to create checkout session");
      })
      .finally(() => setLoading(false));
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipping.full_name || !shipping.line1 || !shipping.city || !shipping.state || !shipping.postal_code) {
      setError("Please fill in all required shipping fields");
      return;
    }
    setError(null);
    saveDeliveryProfile(mergeShippingFields(shipping, loadDeliveryProfile()));
    setShippingSubmitted(true);
    startCheckout(shipping);
  };

  const inputClass =
    "w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition-all text-sm";

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a12]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <AppBackButton
              fallbackHref="/dashboard/cart"
              className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
              iconClassName="text-gray-400"
            />
            <div className="flex items-center gap-3">
              <Lock size={18} className="text-purple-400" />
              <h1 className="text-xl font-bold">Checkout</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-6 py-8 animate-ios-fade-in">
        {/* Shipping Address Form (only for physical items, before payment) */}
        {hasPhysical && !shippingSubmitted && !loading && !error && (
          <form onSubmit={handleShippingSubmit} className="space-y-6">
            <div className="ios-card bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={18} className="text-purple-400" />
                <h2 className="font-semibold text-white">Shipping Address</h2>
              </div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="text-xs text-gray-500">Required for physical books in your order.</p>
                <Link
                  href="/dashboard/delivery"
                  className="text-xs font-medium text-purple-300 hover:text-purple-200"
                >
                  Manage delivery profile
                </Link>
              </div>

              <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <Truck size={14} className="text-blue-400 flex-shrink-0" />
                <p className="text-xs text-blue-400">Flat shipping rate: $5.99</p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={shipping.full_name}
                  onChange={(e) => setShipping({ ...shipping, full_name: e.target.value })}
                  className={inputClass}
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 1 *"
                  value={shipping.line1}
                  onChange={(e) => setShipping({ ...shipping, line1: e.target.value })}
                  className={inputClass}
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (optional)"
                  value={shipping.line2}
                  onChange={(e) => setShipping({ ...shipping, line2: e.target.value })}
                  className={inputClass}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City *"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="State *"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Postal Code *"
                    value={shipping.postal_code}
                    onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                    className={inputClass}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Country"
                    value={shipping.country}
                    onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-lg shadow-purple-500/25 transition-all"
            >
              Continue to Payment
            </button>
          </form>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center gap-3 py-20">
            <Loader2 size={32} className="animate-spin text-purple-500" />
            <p className="text-gray-500 text-sm">Preparing checkout...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error}</p>
            <Link href="/dashboard/cart" className="text-purple-400 hover:text-purple-300">
              Back to Cart
            </Link>
          </div>
        )}

        {/* Stripe Payment Form */}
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
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            Stripe is not configured in the frontend right now. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and reload the app.
          </div>
        ) : null}
      </div>

    </div>
  );
}
