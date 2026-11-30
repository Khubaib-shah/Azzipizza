import ingredientsImage from "../assets/hero-image.jpg";
import Team from "../assets/team-photo.jpg";
import { Award, Heart, Leaf, MapPin, Newspaper } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white py-14 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold mb-2.5 !text-white">
            Our Story
          </h1>
          <p className="text-base md:text-lg text-amber-100 max-w-2xl mx-auto">
            From passion to perfection, one pizza at a time
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Our Story Section */}
        <section className="rounded-2xl border border-amber-200/70 bg-white p-6 md:p-10 mb-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              The Art of Pizza Making
            </h2>
          </div>

          <div className="max-w-none text-slate-700 space-y-5">
            <p className="text-base md:text-lg leading-relaxed">
              La nostra pizza nasce da un impasto ricco, rustico e saporito,
              realizzato con una miscela di farine selezionate. Usiamo infatti
              <strong className="text-red-600"> 3-4 tipi di farina diversi</strong>, tra cui la semola di grano duro, la
              farina integrale, la farina di segale, avena, e una speciale
              miscela chiamata "pane farro e grano saraceno", che conferisce
              all'impasto un gusto unico e un profilo nutrizionale più
              completo.
            </p>
            <p className="text-base md:text-lg leading-relaxed">
              Il nostro impasto viene lavorato con una <strong className="text-red-600">lievitazione lunga, di
                oltre 48 ore</strong>, per garantire una pizza leggera, digeribile e
              fragrante. Utilizziamo una tecnica tradizionale chiamata <em className="text-amber-700 font-medium">"biga"</em>,
              un preimpasto che richiede tempo, cura e attenzione.
            </p>
            <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-xl">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Cos'è la biga?</h3>
              <p className="text-sm md:text-base text-slate-700 leading-relaxed">
                La biga è un preimpasto fatto con farina, acqua e
                una piccola quantità di lievito. Viene lasciata fermentare
                lentamente per 16-24 ore a temperatura controllata. Questo
                processo sviluppa aromi complessi, migliora la struttura
                dell'impasto finale e rende la pizza più leggera e profumata.
                Dopo la maturazione della biga, viene impastata nuovamente con
                il resto degli ingredienti per creare l'impasto definitivo, che
                poi continua la sua lunga lievitazione prima di essere steso e
                cotto.
              </p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="rounded-2xl border border-amber-200/70 bg-white p-6 md:p-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600">
                <Heart className="size-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            </div>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
              Portare gioia a ogni amante della pizza con sapori autentici e
              ingredienti freschi, preparati con amore e perfezione.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-white p-6 md:p-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                <Award className="size-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Our Vision</h2>
            </div>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
              Diventare il punto di riferimento per gli amanti della pizza in
              tutto il mondo, offrendo un'esperienza deliziosa in ogni morso.
            </p>
          </div>
        </div>

        {/* Quality Ingredients */}
        <section className="rounded-2xl border border-amber-200/70 bg-white p-6 md:p-10 mb-10">
          <div className="text-center mb-8">
            <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mx-auto mb-3">
              <Leaf className="size-5" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Quality Ingredients
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1">
              <img
                src={ingredientsImage}
                alt="Fresh Ingredients"
                className="rounded-xl border border-slate-200 w-full"
              />
            </div>
            <div className="order-1 md:order-2 space-y-4">
              <p className="text-lg text-gray-700 leading-relaxed">
                Ogni pizza inizia con una scelta accurata degli ingredienti.
                Utilizziamo solo prodotti <strong className="text-red-600">freschi, genuini e di alta
                  qualità</strong>, selezionati con cura ogni giorno.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                Dalle verdure di stagione ai salumi artigianali, dai formaggi autentici alla
                passata di pomodoro profumata, ogni componente è scelto per
                esaltare il sapore e garantire un'esperienza autentica.
              </p>
              <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                <p className="text-red-800 font-semibold italic">
                  "Crediamo che la qualità si senta al primo morso, ed è per
                  questo che non scendiamo mai a compromessi sulla selezione
                  dei nostri ingredienti."
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Team */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-10 mb-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Our Team</h2>
          </div>
          <div className="text-center">
            <img
              src={Team}
              alt="Our Team"
              className="rounded-xl border border-slate-200 w-full mb-6"
            />
            <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
              <strong className="text-slate-900">Passione, qualità e gusto:</strong> il nostro team lavora ogni giorno per
              offrirti la pizza perfetta, morso dopo morso. Ogni membro del
              nostro staff è dedicato a mantenere gli alti standard che ci
              distinguono.
            </p>
          </div>
        </section>

        {/* Featured Article */}
        <section className="mb-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Article About Us
            </h2>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="h-96 w-full">
              <iframe
                className="w-full h-full"
                src="https://corrieredibologna.corriere.it/notizie/cronaca/24_febbraio_04/bologna-hussain-e-hassan-la-fuga-dalla-guerra-poi-l-apertura-di-due-pizzerie-tutte-loro-ora-una-casa-64c290f4-b54a-43b8-9701-336586389xlk.shtml"
                title="Corriere di Bologna Article"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                loading="lazy"
              ></iframe>
            </div>
            <div className="p-6 bg-gradient-to-r from-red-50 to-amber-50">
              <p className="text-center text-gray-700 mb-4">
                Scopri la nostra storia ispiratrice in questo articolo del
                Corriere di Bologna – dalla fuga dalla guerra all'apertura di
                due pizzerie di successo a Bologna.
              </p>
              <div className="text-center">
                <a
                  href="https://corrieredibologna.corriere.it/notizie/cronaca/24_febbraio_04/bologna-hussain-e-hassan-la-fuga-dalla-guerra-poi-l-apertura-di-due-pizzerie-tutte-loro-ora-una-casa-64c290f4-b54a-43b8-9701-336586389xlk.shtml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2 active:scale-[0.97]"
                >
                  <Newspaper className="size-4" />
                  Read Full Article
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Location Map */}
        <section>
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Visit Us in Bologna
            </h2>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="h-96 w-full">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2846.1529902922857!2d11.329174276641153!3d44.49153189780795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x477fd5fe539fb66b%3A0x63cfb4f9ab408962!2sPizzeria%20AZZIPIZZA%20mica%20pizza%20e%20fichi!5e0!3m2!1sen!2s!4v1744142734200!5m2!1sen!2s"
                width="100%"
                height="100%"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              ></iframe>
            </div>
            <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50">
              <p className="text-center text-slate-700 mb-3">
                Vuoi gustare una pizza autentica e fresca nel cuore di Bologna?
                Vieni a trovarci in una delle nostre due accoglienti pizzerie,
                dove la tradizione incontra il sapore.
              </p>
              <p className="text-center text-slate-600 mb-5">
                Che tu voglia uno spuntino veloce o una cena in compagnia di
                amici e famiglia, le nostre porte sono sempre aperte e i forni
                sempre caldi!
              </p>
              <div className="text-center">
                <a
                  href="https://www.google.com/maps/place/Pizzeria+AZZIPIZZA+mica+pizza+e+fichi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent inline-flex items-center gap-2 active:scale-[0.97]"
                >
                  <MapPin className="size-4" />
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
