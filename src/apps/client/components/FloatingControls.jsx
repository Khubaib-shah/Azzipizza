import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronUp, Search, ShoppingCart } from "lucide-react";
import Context from "@shared/context/dataContext";

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function FloatingControls() {
  const { cartItems, cartTotal, isCartDrawerOpen, openCartDrawer } =
    useContext(Context);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const isHiddenRoute =
    location.pathname.startsWith("/checkout") ||
    location.pathname.startsWith("/cart") ||
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/order-success") ||
    location.pathname.startsWith("/payment-");

  const isLanding = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isHiddenRoute) return null;

  const handleSearchClick = () => {
    if (!isLanding) {
      navigate("/#menu-search-section");
      return;
    }
    const sectionEl = document.getElementById("menu-search-section");
    const inputEl = document.getElementById("menu-search-input");
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (inputEl) {
      setTimeout(() => inputEl.focus({ preventScroll: true }), 350);
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Right-Edge Cart Tab (below header/category pills) */}
      <AnimatePresence>
        {cartCount > 0 && !isCartDrawerOpen && (
          <motion.button
            key="right-cart-tab"
            type="button"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            onClick={openCartDrawer}
            aria-label="Open cart drawer"
            className="fixed right-0 top-24 sm:top-28 z-40 bg-red-600 hover:bg-red-700 text-white rounded-l-full shadow-lg pl-3.5 pr-2.5 py-2.5 flex items-center gap-2 active:scale-[0.97] transition-colors duration-150 cursor-pointer"
          >
            <ShoppingCart className="size-4 shrink-0" />
            <span className="hidden md:inline text-xs font-semibold tracking-wide whitespace-nowrap">
              View Cart
            </span>
            <span className="h-6 w-6 rounded-full bg-red-500 border border-white/30 text-white text-xs font-bold flex items-center justify-center tabular-nums shrink-0">
              {cartCount}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Floating Action Bar (Left: Search, Center: View Cart Pill, Right: Back to Top) */}
      <div className="fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="w-full flex items-center justify-between gap-2.5">
          {/* Left Slot: Search Button */}
          <div className="w-11 h-11 shrink-0 flex items-center justify-start">
            <AnimatePresence>
              {isScrolled && isLanding && (
                <motion.button
                  key="floating-search"
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  onClick={handleSearchClick}
                  aria-label="Search menu"
                  className="pointer-events-auto h-11 w-11 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg flex items-center justify-center active:scale-[0.95] transition-colors duration-150 cursor-pointer"
                >
                  <Search className="size-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Center Slot: View Cart Pill */}
          <div className="flex-1 flex items-center justify-center min-w-0">
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.button
                  key="floating-view-cart"
                  type="button"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  onClick={openCartDrawer}
                  className="pointer-events-auto w-full max-w-md bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg px-4 py-2.5 flex items-center justify-between gap-2 active:scale-[0.98] transition-colors duration-150 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center tabular-nums">
                      {cartCount}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wide whitespace-nowrap">
                      View Cart
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums whitespace-nowrap">
                      €{Number(cartTotal || 0).toFixed(2)}
                    </span>
                    <ArrowRight className="size-4 shrink-0" />
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Right Slot: Back to Top Button */}
          <div className="w-11 h-11 shrink-0 flex items-center justify-end">
            <AnimatePresence>
              {isScrolled && (
                <motion.button
                  key="floating-back-to-top"
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  onClick={handleBackToTop}
                  aria-label="Back to top"
                  className="pointer-events-auto h-11 w-11 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg flex items-center justify-center active:scale-[0.95] transition-colors duration-150 cursor-pointer"
                >
                  <ChevronUp className="size-5" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
