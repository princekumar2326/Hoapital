import { motion } from 'framer-motion';

interface PageHeroProps {
  kicker: string;
  title: string;
  description: string;
  dark?: boolean;
}

export function PageHero({ kicker, title, description, dark = false }: PageHeroProps) {
  return (
    <section
      className={`relative overflow-hidden border-b ${
        dark
          ? 'bg-[#0A2540] text-white border-white/10'
          : 'curevo-hero-bg text-[#0A2540] border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-14 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <p
            className={`text-xs font-semibold tracking-wider uppercase mb-3 ${
              dark ? 'text-[#6EC1E4]' : 'text-[#0E6BA8]'
            }`}
          >
            {kicker}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] mb-4">
            {title}
          </h1>
          <p
            className={`text-base sm:text-lg leading-relaxed max-w-2xl ${
              dark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {description}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
