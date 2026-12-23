import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Context from "@shared/context/dataContext";
import { baseUri } from "@shared/config/api";
import { Check, ShoppingBag, ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const PIZZERIA_WHATSAPP = "393713985810";

const OrderSuccess = () => {
  const { clearCart } = useContext(Context);
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [cleared, setCleared] = useState(false);
  const [orderData, setOrderData] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("delivery");

  useEffect(() => {
    if (orderId) {
      const fetchOrder = async () => {
        try {
          const res = await baseUri.get(`/api/orders/${orderId}`);
          setOrderData(res.data);
          setCustomerName(res.data.name);
          if (res.data.orderType) {
            setOrderType(res.data.orderType);
          }
        } catch (error) {
          console.error("Error fetching order:", error);
        }
      };
      fetchOrder();
    }

    if (!cleared && orderId) {
      setCleared(true);
      setLoading(false);
      clearCart();
      localStorage.setItem("showInstallPromptAfterOrder", "true");
    } else if (!orderId) {
      setLoading(false);
    }
  }, [orderId, clearCart, cleared]);

  const whatsappUrl = useMemo(() => {
    const shortId = orderId ? `#${orderId.slice(-6).toUpperCase()}` : "";
    const lines = [
      `New Order ${shortId}`,
      `Name: ${orderData?.name || customerName || "Customer"}`,
    ];

    if (orderData?.phoneNumber) {
      lines.push(`Phone: ${orderData.phoneNumber}`);
    }

    lines.push(
      `Type: ${orderType === "takeaway" ? "Takeaway (Pickup)" : "Delivery"}`
    );

    if (orderType !== "takeaway" && orderData?.deliveryAddress?.street) {
      const addr = [
        orderData.deliveryAddress.street,
        orderData.deliveryAddress.city,
        orderData.deliveryAddress.zipCode,
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(`Address: ${addr}`);
      if (orderData?.doorbellName) {
        lines.push(`Bell: ${orderData.doorbellName}`);
      }
    }

    if (
      orderData?.deliveryTime &&
      String(orderData.deliveryTime).trim().toLowerCase() !== "asap"
    ) {
      lines.push(`Scheduled: ${orderData.deliveryTime}`);
    }

    if (Array.isArray(orderData?.items) && orderData.items.length > 0) {
      lines.push("", "Items:");
      orderData.items.forEach((item) => {
        const name = item.name || item.menuItem?.name || "Item";
        const extras = item.selectedIngredients?.length
          ? ` (+${item.selectedIngredients.map((i) => i.name).join(", ")})`
          : "";
        lines.push(`- ${item.quantity}x ${name}${extras}`);
      });
    }

    if (orderData?.paymentMethod) {
      lines.push("", `Payment: ${String(orderData.paymentMethod).toUpperCase()}`);
    }

    const total = Number(
      orderData?.totalPrice ?? orderData?.totalAmount ?? orderData?.total ?? 0
    );
    if (total > 0) {
      lines.push(`Total: €${total.toFixed(2)}`);
    }

    if (orderData?.orderNotes || orderData?.customizations) {
      lines.push(`Notes: ${orderData.orderNotes || orderData.customizations}`);
    }

    return `https://wa.me/${PIZZERIA_WHATSAPP}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }, [orderData, orderId, customerName, orderType]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFBF5] px-4 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 max-w-md w-full text-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-10 h-10 border-3 border-red-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-slate-500 font-medium">Finalizing your order...</p>
          </div>
        ) : (
          <div>
            <div className="mx-auto w-12 h-12 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mb-4">
              <Check size={24} strokeWidth={2.5} />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-1">
              Order Confirmed!
            </h1>
            <p className="text-sm font-medium text-slate-600 mb-5 capitalize">
              Thank you, {customerName || "Customer"}. Your order is being prepared.
            </p>

            <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/80 text-left space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-medium uppercase tracking-wider">Order ID</span>
                <span className="font-mono text-slate-800 select-all truncate">{orderId}</span>
              </div>

              <div className="border-t border-slate-200/70 pt-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <ShoppingBag size={13} className="text-red-600" />
                  {orderType === "takeaway" ? "Ready for Pickup" : "Estimated Delivery"}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {orderType === "takeaway" ? "15-25 mins" : "35-40 mins"}
                </span>
              </div>

              {orderType === "takeaway" && (
                <div className="border-t border-slate-200/70 pt-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span className="font-medium text-slate-800">Via Frassinago 16b, Bologna</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaWhatsapp size={18} />
                Send Order on WhatsApp
              </a>

              <button
                onClick={() => navigate("/")}
                className="btn-primary w-full py-3 rounded-xl text-sm font-semibold active:scale-[0.97] flex items-center justify-center gap-2 cursor-pointer"
              >
                Continue Shopping <ArrowRight size={16} />
              </button>

              <button
                onClick={() => navigate("/contact")}
                className="w-full py-2 text-slate-500 hover:text-slate-700 font-medium text-xs transition-colors cursor-pointer"
              >
                Need help? Contact Support
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderSuccess;
