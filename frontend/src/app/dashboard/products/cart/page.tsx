"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { api } from "@/lib/api";
import { getProductImageUrl, handleProductImageError } from "@/lib/storefront-media";
import type { ProductCartItem, ProductOrder } from "@/lib/types";

const PRODUCT_SHIPPING_FEE_CENTS = 1299;

export default function ProductCartPage() {
  const [items, setItems] = useState<ProductCartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [successOrder, setSuccessOrder] = useState<ProductOrder | null>(null);
  const [confirmingOrder, setConfirmingOrder] = useState(false);

  const loadCart = async () => {
    const payload = await api.get<ProductCartItem[]>("/product-cart/");
    setItems(payload);
  };

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const params = new URLSearchParams(window.location.search);
      const isSuccess = params.get("success") === "1" || params.get("redirect_status") === "succeeded";
      const orderIdParam = params.get("order");
      const orderId = orderIdParam ? Number(orderIdParam) : null;
      const hasValidOrderId = orderId !== null && Number.isFinite(orderId);
      if (isSuccess) {
        window.history.replaceState(window.history.state, "", "/dashboard/products/cart");
      }

      try {
        if (isSuccess && hasValidOrderId) {
          setConfirmingOrder(true);
          await new Promise((resolve) => window.setTimeout(resolve, 900));
          const confirmed = await api.post<ProductOrder>(`/product-orders/${orderId}/confirm`);
          if (!cancelled) {
            setSuccessOrder(confirmed);
          }
        }
      } catch {
        // Keep the page usable even if order confirmation arrives before Stripe settles.
      } finally {
        if (!cancelled) setConfirmingOrder(false);
      }

      try {
        await loadCart();
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void boot();

    return () => {
      cancelled = true;
    };
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price_cents * item.quantity, 0),
    [items]
  );
  const shipping = items.length > 0 ? PRODUCT_SHIPPING_FEE_CENTS : 0;
  const total = subtotal + shipping;

  const removeItem = async (itemId: number) => {
    await api.delete(`/product-cart/${itemId}`);
    await loadCart();
  };

  return (
    <div className="min-h-screen bg-[#eaeded] text-[#0f1111]">
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-4">
          <AppBackButton
            fallbackHref="/dashboard/products"
            className="rounded-lg border border-slate-200 p-2 transition-colors hover:bg-slate-50"
            iconClassName="text-slate-600"
          />
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
              <ShoppingCart size={18} />
            </div>
            <div>
              <h1 className="text-xl font-semibold">Gear Cart</h1>
              <p className="text-xs text-slate-500">Your saved laptops, hardware, and setup picks.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {successOrder ? (
          <div className="mb-6 rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 text-emerald-600" size={22} />
              <div>
                <h2 className="text-lg font-semibold text-[#0f1111]">Hardware order placed</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Payment went through. Your gear order total was $
                  {((successOrder.total_cents + (successOrder.shipping_fee_cents || 0)) / 100).toFixed(2)}.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {loading || confirmingOrder ? (
          <div className="flex justify-center py-24">
            <Loader2 size={30} className="animate-spin text-[#b12704]" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-semibold">
              {successOrder ? "Your gear order is complete." : "Your gear cart is empty."}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {successOrder
                ? "Pick more hardware or books whenever you want to build the next setup."
                : "Add a laptop, monitor, or desk setup to start checkout."}
            </p>
            <Link
              href="/dashboard/products"
              className="mt-4 inline-flex rounded-full border border-[#fcd200] bg-[#ffd814] px-5 py-3 text-sm font-semibold text-[#0f1111] transition hover:bg-[#f7ca00]"
            >
              Browse hardware shop
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:items-center"
                >
                  <div className="flex h-28 items-center justify-center overflow-hidden rounded-2xl bg-white p-3">
                    <img
                      src={getProductImageUrl(item.product)}
                      alt={item.product.title}
                      className="h-full w-full object-contain"
                      onError={(event) => handleProductImageError(event, item.product.category)}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#0f1111]">{item.product.title}</h3>
                    <p className="mt-1 text-sm font-medium text-slate-500">{item.product.brand}</p>
                    <p className="mt-2 text-sm text-slate-600">Quantity: {item.quantity}</p>
                    <p className="mt-2 text-base font-semibold text-[#0f1111]">
                      ${((item.product.price_cents * item.quantity) / 100).toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeItem(item.id)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-slate-500 transition hover:bg-slate-50 hover:text-[#0f1111]"
                    aria-label="Remove product"
                  >
                    <Trash2 size={16} />
                  </button>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Summary</p>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-4">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#0f1111]">${(subtotal / 100).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Shipping</span>
                  <span className="font-semibold text-[#0f1111]">${(shipping / 100).toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-200 pt-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-[#0f1111]">Total</span>
                    <span className="text-3xl font-semibold text-[#0f1111]">${(total / 100).toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Secure checkout handles shipping details and payment on-platform.
              </p>
              <Link
                href="/dashboard/products/checkout"
                className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-[#fcd200] bg-[#ffd814] px-5 py-3 text-sm font-semibold text-[#0f1111] transition hover:bg-[#f7ca00]"
              >
                Checkout hardware
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
