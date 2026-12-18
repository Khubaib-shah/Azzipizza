import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shared/components/ui/table";
import { Clock, MapPin, CreditCard, Banknote } from "lucide-react";
import TablePagination from "./TablePagination";

const formatScheduledTime = (deliveryTime) => {
  if (!deliveryTime) return null;
  if (typeof deliveryTime === "string") {
    const trimmed = deliveryTime.trim();
    if (!trimmed || trimmed.toLowerCase() === "asap") return null;
    if (!trimmed.includes("T")) return trimmed;
  }
  const date = new Date(deliveryTime);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const ActiveOrderTable = ({
  filteredOrders,
  handleSelectOrder,
  onStatusChange,
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  onPageSizeChange,
}) => {
  const getStatusSelectClass = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "Preparing":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "Out for Delivery":
      case "Ready for Pickup":
        return "bg-purple-50 text-purple-800 border-purple-200";
      case "Delivered":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "Cancelled":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const formatPaymentLabel = (method) => {
    switch ((method || "cash").toLowerCase()) {
      case "cash":
        return "Cash";
      case "scan":
      case "satispay":
        return "Satispay";
      case "bancomat":
      case "card":
        return "Card";
      case "paypal":
        return "PayPal";
      default:
        return method || "Cash";
    }
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80 border-b border-slate-200">
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-10 text-xs font-medium text-slate-500 pl-4 w-24">
                Order
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 min-w-[160px]">
                Type / Address
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 min-w-[220px]">
                Items
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 min-w-[100px]">
                Scheduled
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 min-w-[95px]">
                Payment
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 text-right">
                Total
              </TableHead>
              <TableHead className="h-10 text-xs font-medium text-slate-500 text-right pr-4 min-w-[155px]">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders
              .filter(
                (order) =>
                  order.orderStatus !== "Delivered" &&
                  order.orderStatus !== "Cancelled"
              )
              .map((order, index) => {
                const placedTime = order.createdAt
                  ? new Date(order.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : null;
                const scheduledTime = formatScheduledTime(order.deliveryTime);
                const isCash = (order.paymentMethod || "cash").toLowerCase() === "cash";
                const dispatchStatus =
                  order.orderType === "takeaway" ? "Ready for Pickup" : "Out for Delivery";

                return (
                  <TableRow
                    key={order._id || `order-${index}`}
                    className="cursor-pointer hover:bg-red-50/40 transition-colors border-b border-slate-100"
                    onClick={() => handleSelectOrder(order)}
                  >
                    {/* Order ID & Placed Time */}
                    <TableCell className="pl-4 py-3 align-middle">
                      <div className="font-mono text-xs text-red-600 font-bold">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                      {placedTime && (
                        <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          {placedTime}
                        </div>
                      )}
                    </TableCell>

                    {/* Type / Address */}
                    <TableCell className="py-3 align-middle">
                      {order.orderType === "takeaway" ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          Takeaway
                        </span>
                      ) : (
                        <div className="flex items-start gap-1.5 text-xs">
                          <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold text-slate-800 leading-snug">
                              {order.deliveryAddress?.street || "Address N/A"}
                            </div>
                            {order.deliveryAddress?.city && (
                              <div className="text-[11px] text-slate-400">
                                {order.deliveryAddress.city}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </TableCell>

                    {/* Items Summary */}
                    <TableCell className="py-3 align-middle">
                      <div className="space-y-1 max-w-xs">
                        {order.items?.map((item, idx) => (
                          <div
                            key={idx}
                            className="text-xs text-slate-800 flex items-baseline gap-1.5"
                          >
                            <span className="font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[11px] tabular-nums shrink-0">
                              {item.quantity}x
                            </span>
                            <span className="font-semibold capitalize">
                              {item.name || item.menuItem?.name || "Pizza"}
                            </span>
                            {item.selectedIngredients?.length > 0 && (
                              <span className="text-[11px] text-slate-400 truncate">
                                +{item.selectedIngredients.map((i) => i.name).join(", ")}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </TableCell>

                    {/* Scheduled Time (Only when scheduled) */}
                    <TableCell className="py-3 align-middle">
                      {scheduledTime ? (
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-1 rounded-md tabular-nums">
                          <Clock className="h-3 w-3 text-red-500" />
                          <span>{scheduledTime}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </TableCell>

                    {/* Payment Method Only */}
                    <TableCell className="py-3 align-middle">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        {isCash ? (
                          <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <CreditCard className="h-3.5 w-3.5 text-blue-600" />
                        )}
                        <span>{formatPaymentLabel(order.paymentMethod)}</span>
                      </div>
                    </TableCell>

                    {/* Total */}
                    <TableCell className="py-3 align-middle text-right font-bold text-slate-900 text-sm tabular-nums">
                      €{parseFloat(order.totalPrice || order.totalAmount || order.total || 0).toFixed(2)}
                    </TableCell>

                    {/* Status Select Dropdown */}
                    <TableCell
                      className="py-3 align-middle text-right pr-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={order.orderStatus}
                        onChange={(e) => onStatusChange?.(order._id, e.target.value)}
                        aria-label={`Order status for ${order._id}`}
                        className={`text-xs font-semibold rounded-lg border px-2.5 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500/20 ${getStatusSelectClass(
                          order.orderStatus
                        )}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Preparing">Preparing</option>
                        <option value={dispatchStatus}>{dispatchStatus}</option>
                        {order.orderStatus !== dispatchStatus &&
                          (order.orderStatus === "Out for Delivery" ||
                            order.orderStatus === "Ready for Pickup") && (
                            <option value={order.orderStatus}>{order.orderStatus}</option>
                          )}
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </div>
      {onPageChange && (
        <TablePagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
};

export default ActiveOrderTable;
