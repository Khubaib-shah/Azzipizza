import { useState, useEffect, useMemo, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getCachedCustomerFcmToken } from "../utils/customerNotifications";

const PIZZERIA_WHATSAPP = "393713985810";

const buildOrderWhatsAppUrl = (savedOrder, orderData) => {
  const shortId = savedOrder?._id
    ? `#${String(savedOrder._id).slice(-6).toUpperCase()}`
    : "";
  const lines = [
    `New Order ${shortId}`,
    `Name: ${orderData.name}`,
    `Phone: ${orderData.phoneNumber}`,
    `Type: ${orderData.orderType === "takeaway" ? "Takeaway (Pickup)" : "Delivery"}`,
  ];

  if (orderData.orderType !== "takeaway" && orderData.deliveryAddress?.street) {
    const addr = [
      orderData.deliveryAddress.street,
      orderData.deliveryAddress.city,
      orderData.deliveryAddress.zipCode,
    ]
      .filter(Boolean)
      .join(", ");
    lines.push(`Address: ${addr}`);
    if (orderData.doorbellName) {
      lines.push(`Bell: ${orderData.doorbellName}`);
    }
  }

  if (orderData.deliveryTime) {
    lines.push(`Scheduled: ${orderData.deliveryTime}`);
  }

  if (Array.isArray(orderData.items) && orderData.items.length > 0) {
    lines.push("", "Items:");
    orderData.items.forEach((item) => {
      const extras = item.selectedIngredients?.length
        ? ` (+${item.selectedIngredients.map((i) => i.name).join(", ")})`
        : "";
      lines.push(`- ${item.quantity}x ${item.name}${extras}`);
    });
  }

  lines.push("", `Payment: ${String(orderData.paymentMethod || "cash").toUpperCase()}`);
  lines.push(`Total: €${Number(orderData.total || 0).toFixed(2)}`);

  if (orderData.customizations) {
    lines.push(`Notes: ${orderData.customizations}`);
  }

  return `https://wa.me/${PIZZERIA_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
};
import {
  User,
  Phone,
  MapPin,
  ShoppingBag,
  CreditCard,
  ChefHat,
  Building,
  Bell,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Banknote,
  Smartphone,
  Lock,
  AlertCircle,
  FileText,
  Flame,
  Pizza,
  Truck,
  Store,
} from "lucide-react";

import Context from "@shared/context/dataContext";
import { baseUri } from "@shared/config/api";
import { saveOrderToLocalStorage } from "@shared/utils/SavedOrderSucces";
import { useRestaurantStatus } from "@shared/utils/useRestaurantStatus";
import { calculateCartPricing } from "@shared/utils/pricing";
import { Button } from "@shared/components/ui/button";
import Modal from "@shared/components/ui/Modal";

const InputRow = ({
  icon: Icon,
  name,
  placeholder,
  value,
  onChange,
  error,
  type = "text",
  className = "",
  ...props
}) => (
  <div className={`relative ${className}`}>
    <div className="relative group">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 transition-colors group-focus-within:text-[var(--color-primary)]">
        <Icon size={16} />
      </div>
      <input
        id={name}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 transition-all focus:outline-none focus:ring-3 focus:ring-amber-500/15 ${error
          ? "border-red-400 bg-red-50/20 focus:border-red-500"
          : "border-slate-200/90 hover:border-slate-300 focus:border-[var(--color-primary)]"
          }`}
        {...props}
      />
    </div>
    {error && (
      <p role="alert" className="mt-1 text-[11px] font-medium text-red-600 flex items-center gap-1">
        <AlertCircle size={11} /> {error}
      </p>
    )}
  </div>
);

export default function Checkout() {
  const { cartItems, clearCart } = useContext(Context);
  const { isOpen: restaurantOpen, isLoading: statusLoading } = useRestaurantStatus();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    street: "",
    city: "Bologna",
    zipCode: "",
    doorbellName: "",
    deliveryTimeType: "asap", // "asap" or "scheduled"
    deliveryTime: "",
    customizations: "",
  });

  const [orderType, setOrderType] = useState("delivery"); // "delivery" or "takeaway"
  const [paymentMethod, setPaymentMethod] = useState("cash"); // "cash", "scan", "bancomat", "paypal"
  const [showSatispayQR, setShowSatispayQR] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const totalItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const pricing = useMemo(() => calculateCartPricing(cartItems), [cartItems]);

  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 40);
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    setFormData((prev) => ({
      ...prev,
      deliveryTime: `${hours}:${minutes}`,
    }));
  }, []);

  const validateDeliveryTime = (time) => {
    if (formData.deliveryTimeType === "asap") return true;
    if (!time) return false;

    const [hour, minute] = time.split(":").map(Number);
    const now = new Date();
    const minAllowed = new Date(now.getTime() + 30 * 60000);

    const selectedTime = new Date();
    selectedTime.setHours(hour, minute, 0, 0);

    if (selectedTime < now) {
      selectedTime.setDate(selectedTime.getDate() + 1);
    }

    return selectedTime >= minAllowed;
  };

  const validateForm = () => {
    const errors = {};
    const phoneRegex = /^\+?[\d\s]{8,15}$/;
    const zipRegex = /^\d{5}$/;

    if (!formData.name.trim()) errors.name = "Full name is required";
    if (!formData.phoneNumber.trim()) {
      errors.phoneNumber = "Phone number is required";
    } else if (!phoneRegex.test(formData.phoneNumber)) {
      errors.phoneNumber = "Enter a valid phone number";
    }

    if (orderType === "delivery") {
      if (!formData.street.trim()) errors.street = "Street & house number are required";
      if (!formData.city.trim()) errors.city = "City is required";
      if (!formData.zipCode.trim() || !zipRegex.test(formData.zipCode)) {
        errors.zipCode = "5-digit postcode required";
      }
      if (!formData.doorbellName.trim()) {
        errors.doorbellName = "Name on doorbell is required";
      }
    }

    if (formData.deliveryTimeType === "scheduled" && !validateDeliveryTime(formData.deliveryTime)) {
      errors.deliveryTime = "Must be at least 30-40 min in advance";
    }

    if (!paymentMethod) {
      errors.paymentMethod = "Please select a payment method";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === "name" || name === "city") {
      sanitizedValue = value.replace(/[^a-zA-ZàèéìòùÀÈÉÌÒÙ\s'-]/g, "");
    } else if (name === "phoneNumber") {
      sanitizedValue = value.replace(/[^0-9+\s]/g, "");
    } else if (name === "zipCode") {
      sanitizedValue = value.replace(/[^0-9]/g, "").slice(0, 5);
    } else if (name === "street" || name === "doorbellName" || name === "customizations") {
      sanitizedValue = value.replace(/[<>]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleOrderSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!statusLoading && !restaurantOpen) {
      toast.error("Restaurant is currently closed and not accepting orders.", {
        position: "top-center",
      });
      return;
    }

    if (!validateForm()) {
      toast.warn("Please complete all required fields.", { position: "top-center" });
      return;
    }

    if (!cartItems?.length) {
      toast.error("Your cart is empty!", { position: "top-center" });
      navigate("/cart");
      return;
    }

    setIsSubmitting(true);

    const formattedItems = cartItems.map((item) => ({
      menuItem: item._id,
      name: item.name,
      price: Number(item.price).toFixed(2),
      quantity: item.quantity,
      selectedIngredients: item.selectedIngredients || [],
      customizations: item.customizations || "",
    }));

    const finalDeliveryTime =
      formData.deliveryTimeType === "asap" ? null : formData.deliveryTime;

    const orderData = {
      items: formattedItems,
      name: formData.name,
      phoneNumber: formData.phoneNumber,
      orderType,
      deliveryAddress:
        orderType === "takeaway"
          ? {
            street: "Takeaway (Via Frassinago 16b)",
            city: "Bologna",
            zipCode: "40123",
          }
          : {
            street: formData.street,
            city: formData.city,
            zipCode: formData.zipCode,
          },
      doorbellName: orderType === "takeaway" ? "Takeaway" : formData.doorbellName,
      deliveryTime: finalDeliveryTime,
      paymentMethod,
      total: Number(pricing.total.toFixed(2)),
      customizations: formData.customizations || "",
      customerFcmToken: getCachedCustomerFcmToken(),
    };

    try {
      if (paymentMethod === "paypal") {
        const response = await baseUri.post("/api/payment/create-payment", orderData);
        if (response.data?.approvalUrl) {
          window.location.href = response.data.approvalUrl;
          return;
        } else {
          toast.error("Failed to initiate PayPal payment.", { position: "top-center" });
          setIsSubmitting(false);
          return;
        }
      }

      const response = await baseUri.post("/api/orders", orderData);
      if (response.status >= 200 && response.status < 300) {
        saveOrderToLocalStorage(response.data);
        localStorage.setItem("showInstallPromptAfterOrder", "true");
        clearCart();
        const whatsappUrl = buildOrderWhatsAppUrl(response.data, orderData);
        toast.success("Order placed! Opening WhatsApp...", { position: "top-center" });
        navigate("/", { replace: true });
        const waWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        if (!waWindow) {
          window.location.href = whatsappUrl;
        }
      }
    } catch (error) {
      console.error("Order submit error:", error);
      toast.error(
        error?.response?.data?.message || "Failed to submit order. Please try again.",
        { position: "top-center" }
      );
    } finally {
      if (paymentMethod !== "paypal") {
        setIsSubmitting(false);
      }
    }
  };

  const paymentOptions = [
    {
      id: "cash",
      label: "Cash",
      description:
        orderType === "takeaway" ? "Pay when you pick up" : "Pay when your order arrives",
      icon: Banknote,
    },
    {
      id: "scan",
      label: "Satispay",
      description: "Pay with the Satispay app",
      icon: Smartphone,
      hasQR: true,
    },
    {
      id: "bancomat",
      label: orderType === "takeaway" ? "Card at pickup" : "Card on delivery",
      description: "Pay by card",
      icon: CreditCard,
    },
    {
      id: "paypal",
      label: "PayPal",
      description: "Pay online with PayPal",
      icon: ShieldCheck,
    },
  ];

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-background)] px-4 py-16 flex items-center justify-center">
        <div className="mx-auto max-w-lg rounded-3xl border border-amber-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-[var(--color-primary)]">
            <ShoppingBag size={28} />
          </div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">
            Your cart is empty
          </h1>
          <p className="mt-2 mb-6 text-sm text-slate-500">
            Add delicious pizzas or warm fritti to proceed with your order.
          </p>
          <Link
            to="/menu"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-md"
          >
            <Pizza size={16} /> Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFBF5] py-4 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-6xl px-3 sm:px-6">
        {/* Closed kitchen alert */}
        {!statusLoading && !restaurantOpen && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 font-medium flex items-center gap-3">
            <ChefHat size={18} className="shrink-0 text-red-600" />
            <span>
              The restaurant is currently closed and not accepting orders right now.
            </span>
          </div>
        )}

        {/* Master 2-Column Checkout Layout */}
        <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* ================= LEFT COLUMN: Clean Details Form ================= */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
              {/* Header + Centered 50-50 Delivery/Takeaway Toggle */}
              <div className="mb-6 border-b border-slate-100 pb-5 space-y-4">
                <div className="text-center sm:text-left">
                  <h1 className="!m-0 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Checkout
                  </h1>
                </div>

                {/* Order Type Toggle: Delivery vs Takeaway (50-50 centered) */}
                <div className="w-full max-w-xs mx-auto flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setOrderType("delivery")}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-semibold transition-colors cursor-pointer ${orderType === "delivery"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    <Truck size={14} />
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("takeaway")}
                    className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs font-semibold transition-colors cursor-pointer ${orderType === "takeaway"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    <Store size={14} />
                    <span>Takeaway</span>
                  </button>
                </div>
              </div>

              {/* Contact */}
              <div className="mb-5">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Your Details
                  </p>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                    *Required
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InputRow
                    icon={User}
                    name="name"
                    placeholder="Full Name (e.g. Mario Rossi)"
                    value={formData.name}
                    onChange={handleChange}
                    error={formErrors.name}
                  />
                  <InputRow
                    icon={Phone}
                    name="phoneNumber"
                    placeholder="Mobile Number"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    error={formErrors.phoneNumber}
                  />
                </div>
              </div>

              {/* Delivery Address OR Pickup Location */}
              {orderType === "takeaway" ? (
                <div className="mb-5 rounded-xl bg-amber-50/70 p-4 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-1.5">
                      <Store size={14} className="text-amber-700" />
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Pickup Location
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      Azzipizza · Via Frassinago 16b, 40123 Bologna
                    </p>
                  </div>
                  <a
                    href="https://www.google.com/maps/place/Pizzeria+AZZIPIZZA+mica+pizza+e+fichi/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-red-400 hover:text-red-600 transition-colors shrink-0"
                  >
                    <MapPin size={14} className="text-red-600" />
                    View on Map
                  </a>
                </div>
              ) : (
                <div className="mb-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Address
                    </p>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">
                      *Required
                    </span>
                  </div>
                  <div className="space-y-3">
                    <InputRow
                      icon={MapPin}
                      name="street"
                      placeholder="Complete Street & House Number"
                      value={formData.street}
                      onChange={handleChange}
                      error={formErrors.street}
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <InputRow
                        icon={Building}
                        name="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={handleChange}
                        error={formErrors.city}
                      />
                      <InputRow
                        icon={MapPin}
                        name="zipCode"
                        placeholder="Postcode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        error={formErrors.zipCode}
                      />
                    </div>
                    <InputRow
                      icon={Bell}
                      name="doorbellName"
                      placeholder="Name on Doorbell"
                      value={formData.doorbellName}
                      onChange={handleChange}
                      error={formErrors.doorbellName}
                    />
                  </div>
                </div>
              )}

              {/* Delivery/Pickup time & notes */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                  {orderType === "takeaway" ? "Pickup Time" : "Delivery Time"}
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-3">
                  <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, deliveryTimeType: "asap" }))
                      }
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${formData.deliveryTimeType === "asap"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                      {orderType === "takeaway" ? "ASAP (~15-25m)" : "ASAP (~35-45m)"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, deliveryTimeType: "scheduled" }))
                      }
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${formData.deliveryTimeType === "scheduled"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                      Schedule
                    </button>
                  </div>

                  <div className={formData.deliveryTimeType === "scheduled" ? "block" : "hidden"}>
                    <input
                      type="time"
                      name="deliveryTime"
                      value={formData.deliveryTime}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-800 shadow-xs focus:border-[var(--color-primary)] focus:outline-none"
                    />
                    {formErrors.deliveryTime && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">
                        {formErrors.deliveryTime}
                      </p>
                    )}
                  </div>
                  <div
                    className={
                      formData.deliveryTimeType === "scheduled"
                        ? "hidden"
                        : "flex items-center text-xs text-slate-500 font-medium px-2"
                    }
                  >
                    <Flame size={14} className="text-amber-500 mr-1.5 shrink-0" />
                    <span>Baked fresh straight from wood oven</span>
                  </div>
                </div>

                <InputRow
                  icon={FileText}
                  name="customizations"
                  placeholder="Notes for kitchen or rider (optional: allergies, gate code...)"
                  value={formData.customizations}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: Sticky Summary & Payment ================= */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 lg:self-start z-20">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              {/* Summary Header */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Order Summary
                </p>
                <Link
                  to="/cart"
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Edit cart
                </Link>
              </div>

              {/* Items List (Compact) */}
              <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 pr-1 space-y-2 custom-scrollbar mb-4">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="pt-2 first:pt-0 flex items-start justify-between gap-2.5 text-xs">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[11px] shrink-0 tabular-nums">
                        {item.quantity}x
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900 leading-snug capitalize">
                          {item.name}
                        </p>
                        {item.selectedIngredients?.length > 0 && (
                          <div className="mt-0.5 space-y-0.5">
                            {item.selectedIngredients.map((ing, i) => (
                              <p key={i} className="text-[10px] text-slate-400">
                                + {ing.name} (€{Number(ing.price).toFixed(2)})
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="font-semibold text-slate-900 shrink-0 tabular-nums">
                      €{(Number(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculation Breakdown */}
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2.5 text-xs text-slate-600 font-medium">
                <div className="flex justify-between tabular-nums">
                  <span>Products · {totalItemCount} items</span>
                  <span className="font-semibold text-slate-900">
                    €{pricing.productSubtotal.toFixed(2)}
                  </span>
                </div>

                {pricing.extrasTotal > 0 && (
                  <div className="flex justify-between tabular-nums">
                    <span>Extras</span>
                    <span className="font-semibold text-slate-900">
                      €{pricing.extrasTotal.toFixed(2)}
                    </span>
                  </div>
                )}

                {pricing.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold tabular-nums">
                    <span>Discount</span>
                    <span>-€{pricing.discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-emerald-600">Free</span>
                </div>

                {/* Grand Total */}
                <div className="border-t border-slate-200/80 pt-2.5 flex items-baseline justify-between">
                  <span className="font-bold text-slate-900 text-sm">Grand Total</span>
                  <span className="text-xl font-bold text-red-600 tabular-nums">
                    €{pricing.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {pricing.discount > 0 && (
                <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-center text-xs font-semibold text-emerald-700 tabular-nums">
                  You saved €{pricing.discount.toFixed(2)} on this order
                </div>
              )}

              {/* Payment Method Section right in the summary panel */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="mb-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <CreditCard size={13} className="text-red-600" /> Payment method
                  </p>
                </div>

                {/* 2x2 Compact Payment Tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  {paymentOptions.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = paymentMethod === opt.id;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(opt.id);
                          if (opt.id === "scan") {
                            setShowSatispayQR(true);
                          }
                        }}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${isSelected
                          ? "border-[var(--color-primary)] bg-red-50/50 ring-1 ring-[var(--color-primary)]/15"
                          : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon size={16} className={`shrink-0 ${isSelected ? "text-[var(--color-primary)]" : "text-slate-500"}`} />
                          <span className="text-xs font-semibold text-slate-900 truncate">
                            {opt.label}
                          </span>
                        </div>
                        <span
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${isSelected
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]"
                            : "border-slate-300 bg-white"
                            }`}
                        >
                          {isSelected && <span className="h-1 w-1 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Satispay QR popup trigger */}
                {paymentMethod === "scan" && (
                  <div className="mt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setShowSatispayQR(true)}
                      className="text-[11px] font-bold text-[var(--color-primary)] underline cursor-pointer"
                    >
                      View Satispay QR code
                    </button>
                  </div>
                )}
              </div>

              {/* Place Order CTA Button */}
              <Button
                type="submit"
                disabled={isSubmitting || (!statusLoading && !restaurantOpen)}
                className="btn-primary w-full h-11 rounded-xl text-sm font-semibold active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-1.5">
                    <svg className="h-4 w-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing order...
                  </span>
                ) : !statusLoading && !restaurantOpen ? (
                  <span>Restaurant Closed</span>
                ) : (
                  <>
                    <span>Place Order · €{pricing.total.toFixed(2)}</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </Button>

              <Link
                to="/#full-menu"
                className="mt-4 py-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-red-600 transition-colors"
              >
                <ArrowLeft size={13} />
                continue to add more items
              </Link>

              {/* Trust Badge */}
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 text-center">
                <Lock size={11} className="text-slate-400" />
                <span>256-Bit SSL Encrypted & Protected</span>
              </div>
            </div>
          </div>
        </form>
      </div >

      {/* Satispay QR Popup Modal */}
      < Modal
        isOpen={showSatispayQR}
        onClose={() => setShowSatispayQR(false)
        }
        className="max-w-sm"
      >
        <div className="p-6 sm:p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[var(--color-primary)]">
            <Smartphone size={22} />
          </div>
          <h3 className="font-serif text-xl font-bold text-slate-900">
            Pay with Satispay
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Scan the QR code below with your Satispay app to complete the payment of{" "}
            <span className="font-bold text-slate-800">€{pricing.total.toFixed(2)}</span>.
          </p>
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <img
              src="/QrCode.jpeg"
              alt="Satispay QR Code"
              className="mx-auto w-52 max-w-full rounded-xl shadow-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowSatispayQR(false)}
            className="mt-5 w-full h-11 rounded-xl bg-gradient-to-br from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white text-xs sm:text-sm font-bold shadow-md shadow-red-600/20 transition-all cursor-pointer"
          >
            Done
          </button>
        </div>
      </Modal >
    </div >
  );
}
