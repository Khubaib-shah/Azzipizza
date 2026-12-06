import { Fragment } from "react";
import { Dialog, DialogBackdrop, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { Link, useLocation } from "react-router-dom";
import {
  X,
  Home,
  Menu,
  Info,
  Phone,
  ShoppingBag,
  Instagram,
  Facebook,
  Twitter
} from "lucide-react";
import logo from "../../assets/logo-pizza.png";

export default function HeaderModal({ open, setOpen, navItems }) {
  const location = useLocation();

  return (
    <Transition show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[70]" onClose={setOpen}>
        {/* Backdrop */}
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200 ease-out data-[closed]:opacity-0"
        />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <TransitionChild
                as={Fragment}
                enter="transform transition ease-out duration-200"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in duration-150"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <DialogPanel className="pointer-events-auto relative w-screen max-w-sm">
                  <div className="flex h-full flex-col bg-white shadow-xl">
                    {/* Header */}
                    <div className="px-5 py-4 bg-[var(--color-primary)] text-white">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={logo} alt="Logo" className="h-9 w-9 object-contain bg-white/10 rounded-full p-1" />
                          <div>
                            <h2 className="text-lg font-bold !text-white leading-tight">Azzipizza</h2>
                            <p className="text-xs text-white/80">La Tua Pizzeria a Bologna</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-white hover:bg-white/20 active:scale-[0.95] transition-[background-color,transform] duration-150 focus:outline-none cursor-pointer"
                          onClick={() => setOpen(false)}
                        >
                          <span className="sr-only">Close panel</span>
                          <X size={22} />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-5 py-6">
                      {/* Main Navigation */}
                      <div className="space-y-1.5 mb-8">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">Menu</p>
                        {navItems.map((item) => {
                          const isActive = location.pathname === item.path;
                          let Icon = Home;
                          if (item.label.includes("Menu")) Icon = Menu;
                          if (item.label.includes("About")) Icon = Info;
                          if (item.label.includes("Contact")) Icon = Phone;
                          if (item.label.includes("Orders")) Icon = ShoppingBag;

                          return (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={() => setOpen(false)}
                              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-colors duration-150 group ${isActive
                                ? "bg-red-50 text-[var(--color-primary)] font-semibold"
                                : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                            >
                              <Icon
                                size={19}
                                className={`transition-colors ${isActive ? "text-[var(--color-primary)]" : "text-slate-400 group-hover:text-slate-600"}`}
                              />
                              <span className="text-base">{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>

                      {/* CTA */}
                      <div className="mt-6">
                        <Link
                          to="/#full-menu"
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-center w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-sm active:scale-[0.97] transition-[background-color,transform] duration-150"
                        >
                          Order Now
                        </Link>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-100 px-5 py-4 bg-slate-50">
                      <div className="flex justify-center gap-5 mb-2.5">
                        <a
                          href="https://www.instagram.com/azzipizzamicapizzaefichi"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Instagram"
                          className="text-slate-400 hover:text-[var(--color-primary)] transition-colors"
                        >
                          <Instagram size={20} />
                        </a>
                        <a
                          href="tel:393713985810"
                          aria-label="Phone"
                          className="text-slate-400 hover:text-[var(--color-primary)] transition-colors"
                        >
                          <Phone size={20} />
                        </a>
                      </div>
                      <p className="text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Azzipizza. All rights reserved.
                      </p>
                    </div>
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
