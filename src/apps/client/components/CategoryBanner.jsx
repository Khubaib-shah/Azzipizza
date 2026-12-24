import SectionHeader from "./SectionHeader";

const CATEGORY_BANNER_MAP = {
  "offerte speciali": "/category banners/offerte-speciali.webp",
  "special-offers": "/category banners/offerte-speciali.webp",
  "le specialità del pizzaiolo": "/category banners/le-specialità-del-pizzaiolo.webp",
  "le specialita del pizzaiolo": "/category banners/le-specialità-del-pizzaiolo.webp",
  "chef-specials": "/category banners/le-specialità-del-pizzaiolo.webp",
  "le specialità della settimana": "/category banners/le-specialità-della-settimana.webp",
  "le specialita della settimana": "/category banners/le-specialità-della-settimana.webp",
  "weekly-specials": "/category banners/le-specialità-della-settimana.webp",
  "pizze rosse": "/category banners/pizze-rosse.webp",
  "pizze bianche": "/category banners/pizzabienche.webp",
  "fritti": "/category banners/fritti.webp",
  "bibite": "/category banners/bibite.webp",
  "dolci": "/category banners/dolci.webp",
};

function resolveCategoryBanner(title, categoryKey) {
  const candidates = [categoryKey, title]
    .filter(Boolean)
    .map((val) => val.trim().toLowerCase());

  for (const key of candidates) {
    if (CATEGORY_BANNER_MAP[key]) {
      return CATEGORY_BANNER_MAP[key];
    }
  }
  return null;
}

/**
 * Renders the static WebP banner image from `public/category banners/` for each category.
 * Keeps title (`h2`) and description (`p`) screen-reader-only (`sr-only`) and in `alt` for SEO.
 * Falls back to `SectionHeader` if a category does not have a dedicated banner image yet.
 */
function CategoryBanner({ title, subtitle, categoryKey, bannerSrc }) {
  const resolvedSrc = bannerSrc || resolveCategoryBanner(title, categoryKey);

  if (!resolvedSrc) {
    return <SectionHeader title={title} subtitle={subtitle} />;
  }

  const altText = subtitle ? `${title} - ${subtitle}` : title;

  return (
    <div className="w-full overflow-hidden rounded-xl sm:rounded-2xl shadow-sm mb-5 sm:mb-7">
      <h2 className="sr-only">{title}</h2>
      {subtitle && <p className="sr-only">{subtitle}</p>}
      <img
        src={encodeURI(resolvedSrc)}
        alt={altText}
        loading="lazy"
        decoding="async"
        className="w-full h-auto block object-cover"
      />
    </div>
  );
}

export default CategoryBanner;
