import { useContext, useMemo, useState, memo } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "react-toastify";
import Context from "@shared/context/dataContext";
import { getOptimizedImageUrl } from "@shared/utils/cloudinary";
import Modal from "@shared/components/ui/Modal";
import NotchedProjectCard from "@shared/components/ui/NotchedProjectCard";
import {
  calculateDiscountedPrice,
  calculateUnitPrice,
  normalizeDiscountPercent,
} from "@shared/utils/pricing";

const NotchedProductCard = memo(({ product, surface = "var(--color-background, #FFFBF5)" }) => {
  const { addToCart } = useContext(Context);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImageLoaded, setModalImageLoaded] = useState(false);
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [itemNote, setItemNote] = useState("");
  const [quantity, setQuantity] = useState(1);

  const thumbUrl = useMemo(() => getOptimizedImageUrl(product.image, 400), [product.image]);
  const modalUrl = useMemo(() => getOptimizedImageUrl(product.image, 600), [product.image]);

  const preloadModalImage = () => {
    if (!modalUrl) return;
    const img = new Image();
    img.src = modalUrl;
  };

  const discount = normalizeDiscountPercent(product.discount);
  const basePrice = Number(product.price);
  const discountedPrice = useMemo(
    () => calculateDiscountedPrice(basePrice, discount),
    [basePrice, discount]
  );

  const finalPrice = useMemo(
    () => calculateUnitPrice(discountedPrice, selectedToppings),
    [discountedPrice, selectedToppings]
  );
  const modalTotalPrice = finalPrice * quantity;

  const isChefSpecial =
    product.isChefSpecial ||
    product.category?.toLowerCase().includes("special");

  const handleToppingToggle = (e, topping) => {
    setSelectedToppings((prev) => {
      const exists = prev.some((item) => item._id === topping._id);
      return exists
        ? prev.filter((item) => item._id !== topping._id)
        : [...prev, topping];
    });
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    const cartItem = {
      ...product,
      discount,
      originalPrice: basePrice,
      price: finalPrice,
    };
    const trimmedNote = itemNote.trim();
    for (let i = 0; i < quantity; i++) {
      addToCart(cartItem, selectedToppings, trimmedNote);
    }
    toast.success(`${quantity}× ${product.name} added to cart`);
    setSelectedToppings([]);
    setItemNote("");
    setQuantity(1);
  };

  const closeProductModal = () => {
    setIsModalOpen(false);
    setModalImageLoaded(false);
    setSelectedToppings([]);
    setItemNote("");
    setQuantity(1);
  };

  const priceOverlay = (
    <span className="inline-flex items-baseline gap-1 rounded-full bg-white/95 backdrop-blur-sm border border-amber-200/80 px-2 py-0.5 sm:px-2.5 sm:py-1 shadow-xs tabular-nums">
      <span className="text-[10px] sm:text-xs font-bold text-slate-900">
        €{discountedPrice.toFixed(2)}
      </span>
      {discount > 0 && (
        <span className="text-[9px] sm:text-[11px] text-slate-400 line-through">
          €{basePrice.toFixed(2)}
        </span>
      )}
    </span>
  );

  const discountOverlay =
    discount > 0 ? (
      <span className="inline-flex items-center rounded-full bg-red-600 text-white text-[9px] sm:text-[11px] font-bold px-2 py-0.5 shadow-sm ring-2 ring-[#FFFBF5] tabular-nums">
        -{discount}%
      </span>
    ) : null;

  return (
    <>
      <NotchedProjectCard
        title={product.name}
        description={product.description}
        image={thumbUrl}
        imageAlt={product.name}
        topLeftOverlay={priceOverlay}
        topRightOverlay={discountOverlay}
        actionAriaLabel={`Add ${product.name}`}
        surface={surface}
        onMouseEnter={preloadModalImage}
        onTouchStart={preloadModalImage}
        onCardClick={() => setIsModalOpen(true)}
        onActionClick={() => setIsModalOpen(true)}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeProductModal}
        className="!max-w-4xl !overflow-hidden"
      >
        <div className="max-w-4xl w-full bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col md:flex-row max-h-[92vh] shadow-2xl">
          {/* Image Side */}
          <div className="w-full md:w-1/2 h-56 sm:h-64 md:h-auto md:min-h-[540px] relative bg-amber-950/20 shrink-0 overflow-hidden">
            <img
              src={thumbUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <img
              src={modalUrl}
              alt={product.name}
              decoding="async"
              onLoad={() => setModalImageLoaded(true)}
              className={`relative w-full h-full object-cover transition-opacity duration-200 ${
                modalImageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />

            {discount > 0 && (
              <div className="absolute top-5 -left-9 z-10 -rotate-45 bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider px-10 py-1 shadow-lg">
                -{discount}% OFF
              </div>
            )}

            {isChefSpecial && (
              <div className={`absolute left-4 z-10 ${discount > 0 ? "top-14" : "top-4"}`}>
                <span className="bg-amber-400 text-gray-900 text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  Chef's Special
                </span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-5 sm:p-6 pt-16 text-white">
              <h2 className="!text-2xl sm:!text-3xl font-bold !text-white leading-tight capitalize">
                {product.name}
              </h2>
              {product.description && (
                <p className="mt-1.5 text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              )}
            </div>
          </div>

          {/* Right Customization Side */}
          <div className="w-full md:w-1/2 flex flex-col bg-white min-h-0 flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 pt-5 pb-4 sm:px-7 sm:pt-6 space-y-5">
              {product.ingredients?.length > 0 && (
                <div>
                  <div className="mb-3 pr-8">
                    <h3 className="!text-base sm:!text-lg font-bold text-slate-900 leading-tight">
                      Make it yours
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose any extras you like
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {product.ingredients.map((topping) => {
                      const isChecked = selectedToppings.some(
                        (item) => item._id === topping._id
                      );
                      return (
                        <label
                          key={topping._id}
                          className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                            isChecked
                              ? "border-red-500 bg-red-50/70 text-slate-900"
                              : "border-slate-200 hover:border-amber-300 text-slate-700"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => handleToppingToggle(e, topping)}
                              className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                            />
                            <span className="font-medium truncate">{topping.name}</span>
                          </span>
                          <span className="font-semibold text-red-600 tabular-nums shrink-0">
                            +€{Number(topping.price).toFixed(2)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Special instructions
                </label>
                <textarea
                  rows="2"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="eg No oregano, well done, cut in 8 slices..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15 resize-none"
                />
              </div>
            </div>

            {/* Bottom Sticky Qty + Add CTA */}
            <div className="border-t border-amber-100 bg-white px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-amber-200 bg-amber-50/40 p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-700 hover:bg-white transition-colors cursor-pointer"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-700 hover:bg-white transition-colors cursor-pointer"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    handleAddToCart(e);
                    closeProductModal();
                  }}
                  className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 flex items-center justify-between active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer shadow-sm"
                >
                  <span className="text-sm font-bold sm:text-base">Add to cart</span>
                  <span className="text-base font-bold tabular-nums sm:text-lg">
                    €{modalTotalPrice.toFixed(2)}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
});

NotchedProductCard.displayName = "NotchedProductCard";

export default NotchedProductCard;
