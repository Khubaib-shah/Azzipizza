import { useState } from "react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import socialPhoneImg from "../assets/social-phone.jpg";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const whatsappMessage =
      `Name: ${formData.name}%0A` +
      `Email: ${formData.email}%0A` +
      `Message: ${formData.message}`;

    window.open(`https://wa.me/393713985810?text=${whatsappMessage}`, "_blank");

    setFormData({
      name: "",
      email: "",
      message: "",
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold mb-2.5 !text-white">
            Contattaci
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-amber-100 max-w-2xl mx-auto">
            Siamo qui per te! Domande, feedback o ordini speciali per le tue pizze e fritti da asporto a Bologna.
          </p>
        </div>
      </div>

      {/* Full-Width Map Directly Below Hero */}
      <div className="relative w-full h-[320px] sm:h-[400px] bg-slate-200 border-b border-amber-200/70">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2846.1529902922857!2d11.329174276641153!3d44.49153189780795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x477fd5fe539fb66b%3A0x63cfb4f9ab408962!2sPizzeria%20AZZIPIZZA%20mica%20pizza%20e%20fichi!5e0!3m2!1sen!2s!4v1744142734200!5m2!1sen!2s"
          width="100%"
          height="100%"
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full"
          title="Azzipizza Location Map"
        ></iframe>
      </div>

      {/* Overlapping Contact Info List (Left) & Contact Form (Right) */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 -mt-20 sm:-mt-28 pb-14">
        <div className="grid lg:grid-cols-12 gap-6 items-start mb-12">
          {/* Left: Contact Info List */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="rounded-2xl border border-amber-200/80 bg-white shadow-sm p-5">
              <div className="flex items-start gap-3.5">
                <div className="bg-red-50 p-2.5 rounded-xl border border-red-100 shrink-0">
                  <MapPin className="text-red-600 size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Dove Siamo
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Via Frassinago, 16b<br />
                    40123 Bologna BO, Italy
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Centro Storico · Zona Saragozza
                  </p>
                  <a
                    href="https://www.google.com/maps/place/Pizzeria+AZZIPIZZA+mica+pizza+e+fichi/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-red-600 hover:text-red-700 transition-colors"
                  >
                    <Navigation className="size-3.5" />
                    Ottieni Indicazioni
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-sm p-5">
              <div className="flex items-start gap-3.5">
                <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 shrink-0">
                  <Phone className="text-emerald-600 size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Chiamaci
                  </h3>
                  <a
                    href="tel:393713985810"
                    className="text-sm text-slate-700 hover:text-emerald-600 transition-colors font-semibold tabular-nums"
                  >
                    +39 371 398 5810
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-sm p-5">
              <div className="flex items-start gap-3.5">
                <div className="bg-purple-50 p-2.5 rounded-xl border border-purple-100 shrink-0">
                  <Mail className="text-purple-600 size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Scrivici
                  </h3>
                  <a
                    href="mailto:azzipizzamicapizzaefichi@gmail.com"
                    className="text-sm text-slate-600 hover:text-purple-600 transition-colors break-all"
                  >
                    azzipizzamicapizzaefichi@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white shadow-sm p-5">
              <div className="flex items-start gap-3.5">
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-100 shrink-0">
                  <Clock className="text-amber-600 size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Orari di Apertura
                  </h3>
                  <div className="text-sm text-slate-600 space-y-0.5 tabular-nums">
                    <p>Mar-Dom: 18:00 - 23:00</p>
                    <p>Lunedì: Chiuso</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7 rounded-2xl border border-amber-200/80 bg-white shadow-md p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Invia un Messaggio</h2>
              <p className="text-sm text-slate-500 mt-1">
                Compila il modulo e ti risponderemo subito su WhatsApp.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-1.5">
                  Il Tuo Nome
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Mario Rossi"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-1.5">
                  La Tua Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="mario@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-slate-700 text-sm font-semibold mb-1.5">
                  Il Tuo Messaggio
                </label>
                <textarea
                  name="message"
                  placeholder="Dicci come possiamo aiutarti..."
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all resize-none"
                ></textarea>
              </div>
              <button
                type="submit"
                className="btn-primary w-full flex items-center justify-center gap-2 text-sm sm:text-base active:scale-[0.97]"
              >
                <FaWhatsapp size={20} />
                Invia tramite WhatsApp
              </button>
            </form>
          </div>
        </div>

        {/* Social Media Section */}
        <section className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-10 shadow-xs overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Copy & Action Cards */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-100 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)]">
                  Community · Bologna
                </span>
                <h2 className="!text-2xl sm:!text-3xl font-bold text-slate-900 mt-3">
                  Seguici sui Social
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-xl leading-relaxed">
                  Resta aggiornato sulle nostre nuove pizze da asporto, offerte speciali e novità dal forno!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href="https://www.instagram.com/azzipizzamicapizzaefichi?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 transition-colors hover:border-rose-300"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-amber-400 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-xs">
                      <FaInstagram size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        Instagram
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        @azzipizzamicapizzaefichi
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-rose-600 transition-colors" />
                </a>

                <a
                  href="https://wa.me/393713985810"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 transition-colors hover:border-emerald-300"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-xs">
                      <FaWhatsapp size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        WhatsApp
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        Contattaci subito
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                </a>
              </div>
            </div>

            {/* Right: Realistic Social Phone Photo */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[380px] aspect-[4/3] rounded-2xl overflow-hidden border border-amber-200/80 shadow-md bg-stone-100">
                <img
                  src={socialPhoneImg}
                  alt="Azzipizza on Instagram beside a fresh wood-fired pizza"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contact;
