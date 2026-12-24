import { useContext, useEffect, useState, useMemo, useRef, Fragment } from "react";
import { Transition } from "@headlessui/react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { FaStar, FaFire, FaClock, FaShippingFast, FaSearch, FaBars, FaTimes } from "react-icons/fa";
import Context from "@shared/context/dataContext";
import ProductCard from "../components/cards/NotchedProductCard";
import ProductCardSkeleton from "../components/cards/ProductCardSkeleton";
import HeroSection from "../components/heroSection/HeroSection";
import SectionHeader from "../components/SectionHeader";
import CategoryBanner from "../components/CategoryBanner";

import { RestaurantSchema, MenuSchema } from "../components/SchemaMarkup";
import meetOurImg from "/whychooseus.webp";

import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronRight } from "lucide-react";
const testimonials = [
  {
    text: "Pizza arrived hot, crust perfect, and honestly exceeded my expectations completely. great",
    img: "/testimonial/testimonial1.png",
  },
  {
    text: "Family order was perfect, everyone loved the taste and quality was really good. delightful",
    img: "/testimonial/testimonial2.png",
  },
  {
    text: "Delivery was quick, pizza stayed hot and fresh just like straight from oven. amazing taste",
    img: "/testimonial/testimonial3.png",
  },
  {
    text: "Didn’t expect much but it turned out fresh, tasty and really well prepared pizza. perfecto",
    img: "/testimonial/testimonial1.png",
  },
  {
    text: "Small get-together order that impressed everyone with taste and overall quality. fantastic",
    img: "/testimonial/testimonial2.png",
  },
  {
    text: "Super fast delivery and pizza stayed hot, you can tell quality is never compromised. great",
    img: "/testimonial/testimonial3.png",
  },
];
function Landing() {
  const { items, isLoading } = useContext(Context);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [specialOffers, setSpecialOffers] = useState([]);
  const [weeklySpecials, setWeeklySpecials] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#full-menu') {
      setTimeout(() => {
        const element = document.getElementById('full-menu');
        if (element) {
          const offset = 96;
          const topPos = element.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: topPos, behavior: "smooth" });
        }
      }, 100);
    }
  }, [location]);

  const [activeCategory, setActiveCategory] = useState("special-offers");
  const [isFilterSticky, setIsFilterSticky] = useState(false);
  const categoryRefs = useRef({});
  const filterBlockRef = useRef(null);
  const stickySentinelRef = useRef(null);
  const tabsContainerRef = useRef(null);
  const intersectingSectionsRef = useRef(new Map());
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [emblaRef] = useEmblaCarousel(
    {
      loop: true,
      align: "center",
      containScroll: "trimSnaps",
    },
    [
      Autoplay({
        delay: 6000,
        stopOnInteraction: false,
      }),
    ]
  );

  const categoryNames = useMemo(
    () => (items ? [...new Set(items.map((item) => item.category))] : []),
    [items],
  );

  const specialSectionKeys = [
    "special-offers",
    "chef-specials",
    "weekly-specials",
  ];

  const landingTabLabels = {
    "special-offers": "Special Offers",
    "chef-specials": "Chef's Specials",
    "weekly-specials": "Weekly Specials",
  };

  const landingTabs = useMemo(
    () => [...specialSectionKeys, ...categoryNames],
    [categoryNames],
  );

  const isSpecialSectionTab = (category) =>
    specialSectionKeys.includes(category);

  const filteredLandingItems = useMemo(() => {
    if (!items) return [];
    let filtered = [...items];

    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    return filtered;
  }, [items, searchQuery, activeCategory]);

  const landingListing = useMemo(() => {
    const result = {};

    filteredLandingItems.forEach((item) => {
      if (!result[item.category]) {
        result[item.category] = [];
      }
      result[item.category].push(item);
    });

    return result;
  }, [filteredLandingItems]);

  const visibleLandingCategories = useMemo(
    () => Object.keys(landingListing),
    [landingListing],
  );

  const handleLandingCategoryClick = (category) => {
    setActiveCategory(category);
    const offset = 96;

    const el = categoryRefs.current[category];
    if (el) {
      const topPos = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: topPos, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const sentinel = stickySentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsFilterSticky(!entry.isIntersecting),
      { root: null, rootMargin: "-80px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (searchQuery || visibleLandingCategories.length === 0) return;

    const activeSectionKeys = [
      ...specialSectionKeys,
      ...visibleLandingCategories,
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        let changed = false;
        entries.forEach((entry) => {
          const category = entry.target.dataset.category;
          if (entry.isIntersecting) {
            intersectingSectionsRef.current.set(category, entry.intersectionRect.height);
            changed = true;
          } else {
            intersectingSectionsRef.current.delete(category);
            changed = true;
          }
        });

        if (changed) {
          let maxCategory = null;
          let maxHeight = -1;

          intersectingSectionsRef.current.forEach((height, category) => {
            if (height > maxHeight) {
              maxHeight = height;
              maxCategory = category;
            }
          });

          if (maxCategory) {
            setActiveCategory((prev) => (prev !== maxCategory ? maxCategory : prev));
          }
        }
      },
      {
        root: null,
        rootMargin: "-25% 0px -25% 0px",
        threshold: Array.from({ length: 21 }, (_, i) => i * 0.05),
      },
    );

    activeSectionKeys.forEach((category) => {
      const section = categoryRefs.current[category];
      if (section) observer.observe(section);
    });

    return () => {
      observer.disconnect();
      intersectingSectionsRef.current.clear();
    };
  }, [searchQuery, visibleLandingCategories, specialOffers, featuredItems, weeklySpecials]);

  useEffect(() => {
    if (activeCategory && tabsContainerRef.current) {
      const activeTabEl = document.getElementById(`tab-${activeCategory}`);
      const container = tabsContainerRef.current;
      if (activeTabEl && container) {
        const containerRect = container.getBoundingClientRect();
        const tabRect = activeTabEl.getBoundingClientRect();
        const scrollOffset = tabRect.left - containerRect.left;
        const targetScrollLeft = container.scrollLeft + scrollOffset - 12; // -12px for padding

        container.scrollTo({
          left: targetScrollLeft,
          behavior: "smooth"
        });
      }
    }
  }, [activeCategory]);

  useEffect(() => {
    if (items && items.length > 0) {
      // Get items marked for special offers, sorted by newest updated first
      const offers = items
        .filter((item) => item.showInSpecialOffers)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
        .slice(0, 6);
      setSpecialOffers(offers);

      // Get chef's special items, sorted by newest updated first
      const specials = items
        .filter((item) => item.showInChefsSpecials)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
        .slice(0, 4);
      setFeaturedItems(specials);

      // Get weekly special items, sorted by newest updated first
      const weekly = items
        .filter((item) => item.showInWeeklySpecials)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
        .slice(0, 3);
      setWeeklySpecials(weekly);
    }
  }, [items]);

  useEffect(() => {
    document.title = "Miglior Pizzeria e Fritti a Bologna | Azzipizza Asporto";
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute(
      "content",
      "Ordina la migliore pizza artigianale e fritti caldi da Azzipizza a Bologna, zona Centro Storico e Saragozza. Consegna a domicilio e asporto."
    );
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream to-white">
      <RestaurantSchema />
      <MenuSchema items={items} />
      {/* Hero Section */}
      <HeroSection />

      {/* Search The Menu (non-sticky, scrolls normally) */}
      <div id="menu-search-section" className="md:container mx-auto px-2 pt-2 pb-1 sm:px-6 md:pt-3 md:pb-2">
        <div className="relative group">
          <FaSearch
            size={18}
            className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 text-red-500 group-focus-within:text-red-600 transition-colors z-10"
          />
          <input
            id="menu-search-input"
            type="text"
            placeholder="Cerca pizze, fritti o categorie..."
            className="pl-8 sm:pl-12 sm:pr-4 py-1.5 sm:py-3.5 w-full border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all bg-gray-50/50 hover:bg-white hover:border-red-200 text-gray-700 shadow-sm text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Sticky Category Pills Bar */}
      <div ref={stickySentinelRef} className="h-0 w-full" />
      <section className={`sticky top-0 z-40 transition-colors duration-200 ${isFilterSticky ? "bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs" : "bg-transparent"}`}>
        <div className="md:container mx-auto">
          <div>
            <div
              ref={filterBlockRef}
              className={`backdrop-blur-md pointer-events-auto w-full max-w-full transition-all duration-300 ${isFilterSticky
                ? "shadow-xl border-red-200"
                : ""
                }`}
            >
              <div className="px-2 py-1 sm:px-6 md:py-2">
                <div className="flex items-center gap-2">
                  <style>{`
                      .no-scrollbar::-webkit-scrollbar { display: none; }
                      .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                    `}</style>
                  <div
                    ref={tabsContainerRef}
                    className="flex-1 overflow-x-auto no-scrollbar scroll-smooth"
                  >
                    <div className="flex gap-3 whitespace-nowrap p-1">
                      {landingTabs.map((tab) => (
                        <button
                          key={tab}
                          id={`tab-${tab}`}
                          onClick={() => handleLandingCategoryClick(tab)}
                          className={`relative px-3 sm:px-5 py-2 text-xs sm:text-sm rounded-full uppercase whitespace-nowrap transition-colors outline-none ${activeCategory === tab
                            ? "text-white border border-transparent"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-red-300 hover:text-red-600"
                            }`}
                          style={{ WebkitTapHighlightColor: "transparent" }}
                        >
                          {activeCategory === tab && (
                            <motion.div
                              layoutId="landing-active-pill"
                              className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 rounded-full shadow-lg -z-10"
                              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            />
                          )}
                          <span className="relative z-10">{landingTabLabels[tab] || tab}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="p-2.5 sm:p-3 bg-white border border-gray-200 rounded-full text-gray-600 shadow-sm shrink-0 hover:text-red-600 hover:border-red-300 transition-colors"
                    aria-label="View all categories"
                  >
                    <FaBars size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Special Offers Section */}
      {(isLoading || specialOffers.length > 0) && (
        <section
          ref={(el) => el && (categoryRefs.current["special-offers"] = el)}
          data-category="special-offers"
          className="py-6 md:py-8 bg-gradient-to-r from-red-50 to-amber-50"
        >
          <div className="sm:container mx-auto !px-2 md:px-4">
            <CategoryBanner
              categoryKey="special-offers"
              title="Offerte Speciali"
              subtitle="Non perderti le nostre esclusive offerte e promozioni a tempo limitato!"
            />

            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {isLoading
                ? [...Array(3)].map((_, index) => (
                  <div key={index} className="animate-scale-in">
                    <ProductCardSkeleton />
                  </div>
                ))
                : specialOffers.map((item, index) => (
                  <div
                    key={item._id}
                    className="animate-scale-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <ProductCard product={item} />
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Chef's Special Section */}
      {(isLoading || featuredItems.length > 0) && (
        <section
          ref={(el) => el && (categoryRefs.current["chef-specials"] = el)}
          data-category="chef-specials"
          className="py-6 md:py-8"
        >
          <div className="sm:container mx-auto px-2 md:px-4">
            <CategoryBanner
              categoryKey="chef-specials"
              title="Le Specialità del Pizzaiolo"
              subtitle="Le pizze più amate, consigliate dai nostri chef"
            />

            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
              {isLoading
                ? [...Array(4)].map((_, index) => (
                  <div key={index} className="animate-slide-up">
                    <ProductCardSkeleton />
                  </div>
                ))
                : featuredItems.map((item, index) => (
                  <div
                    key={item._id}
                    className="animate-slide-up"
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    <ProductCard product={item} />
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Weekly Specials Section */}
      {(isLoading || weeklySpecials.length > 0) && (
        <section
          ref={(el) => el && (categoryRefs.current["weekly-specials"] = el)}
          data-category="weekly-specials"
          className="py-6 md:py-8 bg-gradient-to-br from-cream to-amber-50/50"
        >
          <div className="sm:container mx-auto px-2 md:px-4">
            <CategoryBanner
              categoryKey="weekly-specials"
              title="Le Specialità della Settimana"
              subtitle="Prova qualcosa di nuovo con le nostre creazioni uniche a tempo limitato!"
            />

            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {isLoading
                ? [...Array(3)].map((_, index) => (
                  <div key={index} className="animate-scale-in">
                    <ProductCardSkeleton />
                  </div>
                ))
                : weeklySpecials.map((item, index) => (
                  <div
                    key={item._id}
                    className="animate-scale-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <ProductCard product={item} />
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse the Full Menu Section */}
      <section id="full-menu" className="py-6 md:py-8 bg-white/90">
        <div className="sm:container mx-auto px-2 md:px-4">
          {filteredLandingItems.length > 0 ? (
            <div className="space-y-6 md:space-y-8">
              {visibleLandingCategories.map((category) => (
                <div
                  key={category}
                  ref={(el) => el && (categoryRefs.current[category] = el)}
                  data-category={category}
                >
                  <CategoryBanner
                    categoryKey={category}
                    title={category}
                    subtitle={
                      {
                        "pizze rosse": "Classiche pizze rosse dal sapore ricco e autentico",
                        "pizze bianche": "Pizze bianche delicate senza salsa di pomodoro",
                        "fritti": "Fritti caldi e croccanti, perfetti da condividere",
                        "dolci": "Dolci della tradizione per concludere in bellezza",
                        "bibite": "Bevande rinfrescanti per accompagnare la tua pizza",
                        "birre": "Birre classiche e artigianali per la tua serata",
                      }[category.toLowerCase()] || "Preparate a mano con amore e ingredienti autentici"
                    }
                  />
                  <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {landingListing[category].map((item) => (
                      <ProductCard key={item._id} product={item} surface="#ffffff" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">
                Nessun piatto trovato. Prova con un'altra ricerca o categoria.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-10 md:py-16 bg-[#FFFBF5] border-y border-amber-100/80">
        <div className="sm:container mx-auto px-3 md:px-4">
          <SectionHeader
            title="Why Choose Azzipizza?"
            subtitle="Crafted daily in Bologna with patience, heat, and honest ingredients"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch mt-6">
            {/* Left Brand Visual Card */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-amber-200/70 bg-stone-900 min-h-[280px] sm:min-h-[340px]">
              <img
                src={meetOurImg}
                alt="Azzipizza artisan kitchen in Bologna"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />

              <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6">


                <div className="space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                      Mica Pizza e Fichi
                    </p>
                    <h3 className="!text-2xl sm:!text-3xl font-bold !text-white leading-snug mt-1">
                      Authentic dough, baked to order.
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 2x2 Brand Pillars Grid (Static, no hover transform/scale) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  num: "01",
                  icon: FaFire,
                  title: "Perfect Cooking",
                  desc: "Traditional high-heat baking for an authentic flavour, crisp edges, and a fragrant crust.",
                },
                {
                  num: "02",
                  icon: FaStar,
                  title: "First Choice Ingredients",
                  desc: "Fresh toppings and Italian produce selected every day for consistent quality in every bite.",
                },
                {
                  num: "03",
                  icon: FaClock,
                  title: "Long-Leavening Dough",
                  desc: "Slow fermentation for a light, airy, and easily digestible pizza dough.",
                },
                {
                  num: "04",
                  icon: FaShippingFast,
                  title: "Hot & Free Delivery",
                  desc: "Delivered piping hot straight from our oven to your door, with free delivery on every order.",
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.num}
                    className="bg-white rounded-2xl border border-amber-200/70 p-5 sm:p-6 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-11 w-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-[var(--color-primary)]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-bold tracking-widest text-amber-600/80">
                        {pillar.num}
                      </span>
                    </div>

                    <div>
                      <h3 className="!text-lg sm:!text-xl font-bold text-slate-900 mb-1.5">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-4 md:py-16 bg-gradient-to-br from-amber-50 to-red-50">
        <div className="sm:container mx-auto px-2 md:px-4">
          <SectionHeader
            title="Happy Customers"
          />

          {/* EMBLA */}
          <div className="pt-16 pb-10 px-6 overflow-hidden" ref={emblaRef}>
            <div className="flex">

              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="flex-[0_0_100%] md:flex-[0_0_33%] px-4"
                >
                  <div className="relative w-full max-w-md mx-auto bg-white shadow-sm rounded-2xl px-3 md:px-6 pt-16 pb-6">

                    {/* Top Logo */}
                    <div className="absolute left-1/2 -top-12 -translate-x-1/2">
                      <div className="w-24 h-24 rounded-full bg-white p-px shadow-md">
                        <img
                          src={t.img}
                          alt="Logo"
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    </div>

                    {/* Top Right Decor */}
                    <div className="absolute -top-4 -right-12 md:-top-8 md:-right-10">
                      <img
                        src="/testimonial/decoration.png"
                        alt=""
                        className="size-24 md:size-34 object-contain rotate-12"
                      />
                    </div>

                    {/* Bottom Left Decor */}
                    <div className="absolute -bottom-8 md:-bottom-16 -left-12 md:-left-16">
                      <img
                        src="/testimonial/decoration.png"
                        alt=""
                        className="size-28 md:size-40 object-contain rotate-160"
                      />
                    </div>

                    {/* Text */}
                    <p className="text-sm text-center text-gray-600 leading-relaxed relative z-10">
                      "{t.text}"
                    </p>

                    {/* Stars */}
                    <div className="flex justify-center mt-2 md:mt-4 gap-1 relative z-10">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className="text-2xl text-[var(--color-primary)]"
                        >
                          ★
                        </span>
                      ))}
                    </div>

                  </div>
                </div>
              ))}

            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 md:py-16 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="sm:container mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 md:mb-3">
            Ready to Order?
          </h2>
          <p className="text-sm md:text-base text-slate-600 mb-5 md:mb-7 max-w-xl mx-auto">
            Experience authentic Italian pizza delivered hot and fresh to your
            door
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/#full-menu"
              className="btn-primary text-sm !font-semibold md:text-base !px-6 md:!px-8 !py-3 active:scale-[0.97]"
            >
              <span>Order Now</span>
            </Link>
            <Link
              to="/about"
              className="text-red-600 text-sm flex items-center"
            >
              Learn More About Us <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Transition show={isCategoryModalOpen} as={Fragment}>
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <Transition.Child
            as={Fragment}
            enter="transition-opacity duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsCategoryModalOpen(false)} />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="transition ease-out duration-300 transform"
            enterFrom="translate-y-full sm:translate-y-4 sm:scale-95 opacity-0"
            enterTo="translate-y-0 sm:scale-100 opacity-100"
            leave="transition ease-in duration-200 transform"
            leaveFrom="translate-y-0 sm:scale-100 opacity-100"
            leaveTo="translate-y-full sm:translate-y-4 sm:scale-95 opacity-0"
          >
            <div className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-[85vh]">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
                <h3 className="font-bold text-lg text-gray-900">Menu Categories</h3>
                <button
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 rounded-full transition-colors"
                >
                  <FaTimes size={18} />
                </button>
              </div>
              <div className="overflow-y-auto p-4 flex flex-col gap-2 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-6">
                {landingTabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      handleLandingCategoryClick(tab);
                      setIsCategoryModalOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${activeCategory === tab
                      ? "bg-red-50 text-red-600 border border-red-100"
                      : "bg-white text-gray-700 border border-gray-100 hover:bg-gray-50 hover:border-gray-300"
                      }`}
                  >
                    {landingTabLabels[tab] || tab.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </Transition.Child>
        </div>
      </Transition>
    </div>
  );
}

export default Landing;
