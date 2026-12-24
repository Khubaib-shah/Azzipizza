import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Context from "@shared/context/dataContext";
import { baseUri } from "@shared/config/api";
import { Check, ShoppingBag, Truck, MapPin, Clock, ArrowRight } from "lucide-react";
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

  const shortOrderId = orderId ? `#${String(orderId).slice(-6).toUpperCase()}` : "";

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
    const lines = [
      `Nuovo Ordine ${shortOrderId}`,
      `Nome: ${orderData?.name || customerName || "Cliente"}`,
    ];

    if (orderData?.phoneNumber) {
      lines.push(`Telefono: ${orderData.phoneNumber}`);
    }

    lines.push(
      `Tipo: ${orderType === "takeaway" ? "Asporto (Ritiro in pizzeria)" : "Consegna a domicilio"}`
    );

    if (orderType !== "takeaway" && orderData?.deliveryAddress?.street) {
      const addr = [
        orderData.deliveryAddress.street,
        orderData.deliveryAddress.city,
        orderData.deliveryAddress.zipCode,
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(`Indirizzo: ${addr}`);
      if (orderData?.doorbellName) {
        lines.push(`Campanello: ${orderData.doorbellName}`);
      }
    }

    if (
      orderData?.deliveryTime &&
      String(orderData.deliveryTime).trim().toLowerCase() !== "asap"
    ) {
      lines.push(`Orario richiesto: ${orderData.deliveryTime}`);
    }

    if (Array.isArray(orderData?.items) && orderData.items.length > 0) {
      lines.push("", "Prodotti:");
      orderData.items.forEach((item) => {
        const name = item.name || item.menuItem?.name || "Prodotto";
        const extras = item.selectedIngredients?.length
          ? ` (+${item.selectedIngredients.map((i) => i.name).join(", ")})`
          : "";
        lines.push(`- ${item.quantity}x ${name}${extras}`);
      });
    }

    if (orderData?.paymentMethod) {
      lines.push("", `Pagamento: ${String(orderData.paymentMethod).toUpperCase()}`);
    }

    const total = Number(
      orderData?.totalPrice ?? orderData?.totalAmount ?? orderData?.total ?? 0
    );
    if (total > 0) {
      lines.push(`Totale: €${total.toFixed(2)}`);
    }

    if (orderData?.orderNotes || orderData?.customizations) {
      lines.push(`Note: ${orderData.orderNotes || orderData.customizations}`);
    }

    return `https://wa.me/${PIZZERIA_WHATSAPP}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }, [orderData, shortOrderId, customerName, orderType]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-5 py-10">
      <div className="max-w-md w-full text-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-10 h-10 border-3 border-red-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-sm text-slate-500 font-medium">
              Conferma dell'ordine in corso...
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            {/* Animated Delivery / Pickup Hero Visual */}
            <div className="mx-auto mb-6 flex flex-col items-center">
              <div className="relative h-20 w-44 flex items-center justify-center overflow-hidden">
                {/* Road / Track line */}
                <div className="absolute bottom-3 inset-x-4 h-[2px] bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full w-1/2 bg-red-500/60 rounded-full"
                    animate={{ x: ["-100%", "220%"] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.8,
                      ease: "linear",
                    }}
                  />
                </div>

                {/* Moving Vehicle / Pickup Bag */}
                {orderType === "takeaway" ? (
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: "easeInOut",
                    }}
                    className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600"
                  >
                    <ShoppingBag className="size-7" strokeWidth={2} />
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, type: "spring", stiffness: 400, damping: 20 }}
                      className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white"
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </motion.span>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ x: [-14, 14, -14], y: [0, -2, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.8,
                      ease: "easeInOut",
                    }}
                    className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600"
                  >
                    <Truck className="size-7" strokeWidth={2} />
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, type: "spring", stiffness: 400, damping: 20 }}
                      className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white"
                    >
                      <Check className="size-3.5" strokeWidth={3} />
                    </motion.span>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Title & Subtitle */}
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Ordine confermato!
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Grazie,{" "}
              <span className="font-semibold text-slate-900 capitalize">
                {customerName || "Cliente"}
              </span>
              . Il tuo ordine è in preparazione.
            </p>

            {/* Clean Divider Details (No heavy outer box) */}
            <div className="my-7 border-y border-slate-100 py-4 space-y-3 text-left">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Codice ordine</span>
                <span className="font-mono font-bold text-slate-900 tracking-wide">
                  {shortOrderId}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="size-4 text-red-600" />
                  {orderType === "takeaway" ? "Pronto per il ritiro" : "Consegna stimata"}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {orderType === "takeaway" ? "15-25 min" : "35-40 min"}
                </span>
              </div>

              {orderType === "takeaway" && (
                <div className="flex items-center justify-between text-sm gap-3">
                  <span className="text-slate-500 flex items-center gap-1.5 shrink-0">
                    <MapPin className="size-4 text-red-600" />
                    Ritiro
                  </span>
                  <span className="font-medium text-slate-800 text-right">
                    Via Frassinago 16b, Bologna
                  </span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaWhatsapp size={19} />
                Invia l'ordine su WhatsApp
              </a>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                Torna al menu
                <ArrowRight className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="w-full pt-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Hai bisogno di aiuto? Contattaci
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default OrderSuccess;
