"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  X,
  ChevronRight,
  Phone,
  Mail,
  HelpCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";

const SupportButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.16 }}
            className="w-72 bg-white shadow-xl border border-slate-200 overflow-hidden rounded-2xl"
          >
            <div className="p-5 border-b border-gray-200 flex items-center justify-between bg-amber-50">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-red-600" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-900">
                  Azzipizza Support
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4 text-gray-500 hover:text-red-600 transition-colors" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <p className="text-xs text-gray-600 leading-relaxed font-medium italic">
                "Mamma Mia! Need help with order? We are here for you."
              </p>

              <div className="flex flex-col gap-2 pt-2">
                <a
                  href="tel:393713985810"
                  className="flex items-center justify-between group p-3 border border-gray-200 rounded-xl hover:border-red-600 hover:bg-red-50 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-red-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-900">
                      Call Pizzeria
                    </span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-red-600 group-hover:translate-x-1 transition-transform" />
                </a>
                <a
                  href="https://wa.me/393713985810"
                  className="flex items-center justify-between group p-3 border border-gray-200 rounded-xl hover:border-red-600 hover:bg-red-50 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <FaWhatsapp class="w-4 h-4 text-red-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-900">
                      Chat on Whatsapp
                    </span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-red-600 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full py-3 bg-gray-50 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-red-600 hover:bg-gray-100 transition-colors border-t border-gray-200 cursor-pointer"
            >
              Dismiss Support
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="WhatsApp Support"
        className={`h-11 w-11 rounded-full flex items-center justify-center shadow-lg border border-slate-200 active:scale-[0.95] transition-[background-color,transform] duration-150 cursor-pointer ${
          isOpen
            ? "bg-red-600 text-white border-red-600"
            : "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600"
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <FaWhatsapp className="w-5 h-5" />
        )}
      </button>
    </div>
  );
};

export default SupportButton;
