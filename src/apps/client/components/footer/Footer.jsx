import { Link } from "react-router-dom";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { MapPin, Phone, Mail, Clock, ChevronRight } from "lucide-react";
import logo from "../../assets/logo-pizza.png";

function Footer() {
  return (
    <footer className="bg-[#FFFBF5] border-t border-amber-200/80">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img
                src={logo}
                alt="Azzipizza"
                className="h-11 w-11 object-contain"
              />
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Azzipizza
                </h3>
                <p className="text-red-600 text-xs font-semibold">
                  Mica Pizza e Fichi
                </p>
              </div>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              Authentic Italian pizza crafted with passion, using traditional
              methods and the finest ingredients.
            </p>
            <div className="flex gap-2">
              <a
                href="https://www.instagram.com/azzipizzamicapizzaefichi"
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 w-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors"
                aria-label="Instagram"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href="https://wa.me/393713985810"
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 w-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
                aria-label="WhatsApp"
              >
                <FaWhatsapp size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-slate-900">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {[
                { to: "/", label: "Home" },
                { to: "/#full-menu", label: "Our Menu" },
                { to: "/about", label: "About Us" },
                { to: "/contact", label: "Contact" },
                { to: "/cart", label: "Cart" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-600 hover:text-red-600 flex items-center gap-1.5 text-sm font-medium transition-colors"
                  >
                    <ChevronRight className="size-3.5 text-red-500" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-slate-900">
              Contact Us
            </h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-red-600 shrink-0" />
                <a
                  href="tel:393713985810"
                  className="text-slate-600 hover:text-red-600 text-sm tabular-nums transition-colors"
                >
                  +39 371 398 5810
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="size-4 text-red-600 mt-0.5 shrink-0" />
                <a
                  href="mailto:azzipizzamicapizzaefichi@gmail.com"
                  className="text-slate-600 hover:text-red-600 text-sm break-all transition-colors"
                >
                  azzipizzamicapizzaefichi@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="size-4 text-red-600 mt-0.5 shrink-0" />
                <a
                  href="https://maps.app.goo.gl/R5K5RN5gCXK7TSox9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-red-600 text-sm transition-colors"
                >
                  Via Frassinago, 16b 40123 Bologna BO, Italy
                </a>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-slate-900">
              Opening Hours
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <Clock className="size-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-sm tabular-nums">
                  <p className="text-slate-800 font-semibold">
                    Tuesday - Sunday
                  </p>
                  <p className="text-slate-600">6:00 PM - 11:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-amber-200/80 my-6"></div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 text-sm">
          <p className="text-slate-500">
            © {new Date().getFullYear()} Azzipizza. All rights reserved.
          </p>
          <div className="flex gap-5 text-slate-600">
            <Link to="/privacy-policy" className="hover:text-red-600 font-medium transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="hover:text-red-600 font-medium transition-colors">
              Terms of Service
            </Link>
          </div>
          <p className="text-slate-500">
            Developed by{" "}
            <a
              href="http://thekhubaib.me"
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:underline font-semibold"
            >
              Khubaib Shah
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
