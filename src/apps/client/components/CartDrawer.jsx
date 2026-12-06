import { Fragment, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import Context from "@shared/context/dataContext";
import {
  calculateCartPricing,
  calculateDiscountedPrice,
  normalizeDiscountPercent,
} from "@shared/utils/pricing";
import { getOptimizedImageUrl } from "@shared/utils/cloudinary";

export default function CartDrawer() {
  const {
    items,
    cartItems,
    isCartDrawerOpen,
    closeCartDrawer,
    addToCart,
    CartDecrement,
    removeFromCart,
  } = useContext(Context);
  const navigate = useNavigate();

  const pricing = useMemo(() => calculateCartPricing(cartItems), [cartItems]);

  const popularUpsells = useMemo(() => {
    const inCartIds = new Set(cartItems.map((c) => String(c._id)));
    return (items || [])
      .filter((item) => !inCartIds.has(String(item._id)) && item.available !== false)
      .slice(0, 6);
  }, [items, cartItems]);

  const handleAddMore = () => {
    closeCartDrawer();
    const menuEl = document.getElementById("full-menu");
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#full-menu");
    }
  };

  const handleCheckout = () => {
    closeCartDrawer();
    navigate("/checkout");
  };

  const handleQuickAdd = (product) => {
    const discount = normalizeDiscountPercent(product.discount);
    const originalPrice = Number(product.price);
    const discountedPrice = calculateDiscountedPrice(originalPrice, discount);
    addToCart(
      {
        ...product,
        discount,
        originalPrice,
        price: discountedPrice,
      },
      [],
      ""
    );
  };

  return (
    <Transition show={isCartDrawerOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[75]" onClose={closeCartDrawer}>
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200 ease-out data-[closed]:opacity-0"
        />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex w-full max-w-full justify-end">
              <TransitionChild
                as={Fragment}
                enter="transform transition ease-out duration-200"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in duration-150"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <DialogPanel className="pointer-events-auto relative w-full max-w-md">
                  <div className="flex h-full w-full flex-col bg-white shadow-2xl overflow-x-hidden">
                    {/* Top Red Header */}
                    <div className="flex items-center justify-between bg-red-600 px-5 py-4 text-white">
                      <div className="flex items-center gap-2.5">
                        <ShoppingCart className="size-5" />
                        <h2 className="text-base font-bold !text-white tracking-tight">
                          Your Cart
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={closeCartDrawer}
                        aria-label="Close cart"
                        className="h-8 w-8 rounded-full border border-white/40 flex items-center justify-center text-white hover:bg-white/15 active:scale-[0.95] transition-[background-color,transform] duration-150 cursor-pointer"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    {/* Scrollable Body */}
                    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                      {cartItems.length === 0 ? (
                        <div className="py-16 text-center">
                          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                            <ShoppingCart className="size-5" />
                          </div>
                          <p className="text-base font-semibold text-slate-900">
                            Your cart is empty
                          </p>
                          <p className="text-sm text-slate-500 mt-1 mb-5">
                            Add fresh pizzas or warm fritti to get started.
                          </p>
                          <button
                            type="button"
                            onClick={handleAddMore}
                            className="btn-primary text-sm px-5 py-2.5 active:scale-[0.97]"
                          >
                            Browse Menu
                          </button>
                        </div>
                      ) : (
                        <>
                          {/* Cart Item Rows */}
                          <div className="divide-y divide-slate-100">
                            {cartItems.map((item, idx) => {
                              const itemTotal = Number(item.price) * item.quantity;
                              const hasDiscount =
                                Number(item.discount) > 0 &&
                                Number(item.originalPrice) > Number(item.price);

                              return (
                                <div
                                  key={`${item._id}-${idx}`}
                                  className="py-3.5 first:pt-0 flex items-start gap-3"
                                >
                                  <img
                                    src={getOptimizedImageUrl(item.image, 160)}
                                    alt={item.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-50"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold text-slate-900 leading-snug truncate capitalize">
                                      {item.name}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5 tabular-nums">
                                      <span className="text-sm font-bold text-slate-900">
                                        €{itemTotal.toFixed(2)}
                                      </span>
                                      {hasDiscount && (
                                        <span className="text-xs text-slate-400 line-through">
                                          €{(Number(item.originalPrice) * item.quantity).toFixed(2)}
                                        </span>
                                      )}
                                    </div>
                                    {item.selectedIngredients?.length > 0 && (
                                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                                        +{item.selectedIngredients.map((i) => i.name).join(", ")}
                                      </p>
                                    )}
                                  </div>

                                  {/* Qty Controls */}
                                  <div className="flex items-center gap-1.5 shrink-0 self-center">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        item.quantity <= 1
                                          ? removeFromCart(item)
                                          : CartDecrement(item)
                                      }
                                      aria-label={item.quantity <= 1 ? "Remove item" : "Decrease quantity"}
                                      className="h-7 w-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:border-red-300 hover:text-red-600 active:scale-[0.95] transition-colors cursor-pointer"
                                    >
                                      {item.quantity <= 1 ? (
                                        <Trash2 className="size-3.5" />
                                      ) : (
                                        <Minus className="size-3.5" />
                                      )}
                                    </button>
                                    <span className="w-5 text-center text-sm font-bold text-slate-900 tabular-nums">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        addToCart(
                                          item,
                                          item.selectedIngredients || [],
                                          item.customizations || ""
                                        )
                                      }
                                      aria-label="Increase quantity"
                                      className="h-7 w-7 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center active:scale-[0.95] transition-colors cursor-pointer"
                                    >
                                      <Plus className="size-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* + Add more items */}
                          <button
                            type="button"
                            onClick={handleAddMore}
                            className="w-full rounded-xl border border-dashed border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:border-red-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            + Add more items
                          </button>

                          {/* Popular With Your Order */}
                          {popularUpsells.length > 0 && (
                            <div className="pt-2">
                              <p className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                                Popular with your order
                              </p>
                              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                                {popularUpsells.map((product) => {
                                  const discount = normalizeDiscountPercent(product.discount);
                                  const finalPrice = calculateDiscountedPrice(
                                    Number(product.price),
                                    discount
                                  );
                                  return (
                                    <div
                                      key={product._id}
                                      className="w-32 shrink-0 rounded-xl border border-slate-200 bg-white p-2 flex flex-col justify-between"
                                    >
                                      <div className="relative mb-2">
                                        <img
                                          src={getOptimizedImageUrl(product.image, 200)}
                                          alt={product.name}
                                          loading="lazy"
                                          decoding="async"
                                          className="h-20 w-full rounded-lg object-cover bg-slate-50"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleQuickAdd(product)}
                                          aria-label={`Add ${product.name}`}
                                          className="absolute bottom-1.5 right-1.5 h-7 w-7 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-sm active:scale-[0.95] transition-transform cursor-pointer"
                                        >
                                          <Plus className="size-3.5" />
                                        </button>
                                      </div>
                                      <div>
                                        <p className="text-xs font-bold text-slate-900 tabular-nums">
                                          €{finalPrice.toFixed(2)}
                                        </p>
                                        <p className="text-[11px] text-slate-600 truncate mt-0.5 capitalize">
                                          {product.name}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Sticky Bottom Total + Checkout CTA */}
                    {cartItems.length > 0 && (
                      <div className="border-t border-slate-200 bg-white px-5 py-4 space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600 font-medium">Total</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            €{pricing.total.toFixed(2)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCheckout}
                          className="w-full rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-3.5 flex items-center justify-between active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer shadow-sm"
                        >
                          <div className="text-left leading-tight">
                            <span className="block text-[10px] uppercase tracking-wider text-white/80 font-medium">
                              Grand Total
                            </span>
                            <span className="text-base font-bold tabular-nums">
                              €{pricing.total.toFixed(2)}
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-sm font-bold tracking-wide uppercase">
                            Checkout
                            <ArrowRight className="size-4" />
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
