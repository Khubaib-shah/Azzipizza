import { FaStar } from "react-icons/fa";

/**
 * Consistent section header used across all client pages.
 * Decorative lines + star icons + title + subtitle.
 *
 * @param {object} props
 * @param {string} props.title    - The main heading text.
 * @param {string} props.subtitle - The subtitle text below the heading.
 */
function SectionHeader({ title, subtitle }) {
  return (
    <div className="text-center mb-6 md:mb-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 capitalize tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-sm md:text-base text-slate-600 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeader;
