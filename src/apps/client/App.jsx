import { Outlet, useLocation } from "react-router-dom";
import { ContextProvider } from "@shared/context/dataContext";
import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import { ToastContainer } from "react-toastify";
import { Suspense } from "react";
import LoadingSpinner from "@shared/components/ui/LoadingSpinner";
import ErrorBoundary from "./components/ErrorBoundary";
import { AnimatePresence } from "framer-motion";
import PageTransition from "./components/PageTransition";

import TrackOrder from "./components/TrackOrder";
import InstallPrompt from "./components/InstallPrompt";
import CartDrawer from "./components/CartDrawer";
import FloatingControls from "./components/FloatingControls";

function App() {
  const location = useLocation();

  const shouldHideHeaderFooter =
    location.pathname.startsWith("/order-success/") ||
    location.pathname === "/payment-error/" ||
    location.pathname === "/payment-success/" ||
    location.pathname === "/payment-cancelled/";

  return (
    <ErrorBoundary>
      <ContextProvider>
        <div className="min-h-screen flex flex-col">
          {!shouldHideHeaderFooter && <Header />}
          <main className="bg-gray-100 flex-grow relative">
            <Suspense fallback={<LoadingSpinner fullScreen />}>
              <AnimatePresence mode="wait">
                <PageTransition key={location.pathname}>
                  <Outlet />
                </PageTransition>
              </AnimatePresence>
            </Suspense>
          </main>
          <ToastContainer
            position="top-right"
            autoClose={4000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
            toastClassName="toast-premium"
            bodyClassName="toast-body-premium"
            progressClassName="toast-progress-premium"
          />
          <TrackOrder />
          <FloatingControls />
          <CartDrawer />
          <InstallPrompt />

          {!shouldHideHeaderFooter && <Footer />}
        </div>
      </ContextProvider>
    </ErrorBoundary>
  );
}

export default App;
