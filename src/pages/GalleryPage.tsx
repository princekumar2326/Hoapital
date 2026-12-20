import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { fetchPublishedCollection } from '../lib/dataService';
import { GALLERY_CATEGORIES, SUPPLIED_HOSPITAL_GALLERY } from '../lib/defaults';
import type { GalleryItem } from '../lib/types';

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>(SUPPLIED_HOSPITAL_GALLERY);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<GalleryItem>('gallery', 60);
      if (active && remote.length > 0) {
        setItems([...SUPPLIED_HOSPITAL_GALLERY, ...remote]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    activeCategory === 'All' ? items : items.filter((i) => i.category === activeCategory);

  return (
    <div>
      <SeoHead
        title="Gallery | Solanki Hospital & Pre Medical Center, Agra"
        description="View actual owner-supplied photographs of Solanki Hospital & Pre Medical Center in Agra."
      />
      <PageHero
        kicker="Hospital Gallery"
        title="Solanki Hospital Photographs"
        description="Owner-supplied photographs of Solanki Hospital & Pre Medical Center, Agra. Additional verified images can be added through the Admin Dashboard."
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#0E6BA8] text-white'
                    : 'bg-[#F4F7FB] text-slate-600 border border-slate-200 hover:border-[#0E6BA8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-[#F4F7FB] border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-600">
              No photographs published under this category yet.
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
              {filtered.map((item, idx) => {
                const isVerticalSmall = item.id === 'hospital-photo-5';
                return (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group break-inside-avoid block w-full text-left bg-white border border-slate-200 rounded-2xl overflow-hidden curevo-card-shadow hover:border-[#0E6BA8]/50 transition-all cursor-pointer"
                  >
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      className={`w-full ${isVerticalSmall ? 'h-80 bg-slate-900' : 'aspect-[4/3]'}`}
                      imgClassName={`${isVerticalSmall ? 'object-contain' : 'object-cover'} transition-transform duration-300 group-hover:scale-[1.03]`}
                    />
                    <div className="p-4">
                      <p className="text-[11px] text-[#0E6BA8] font-semibold">{item.category}</p>
                      <h2 className="text-sm font-bold text-[#0A2540] mt-0.5">{item.title}</h2>
                      {item.caption && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.caption}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#0A2540] rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close image viewer"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              <div className="p-5 text-white">
                <p className="text-xs text-[#6EC1E4]">{lightboxItem.category}</p>
                <h3 className="text-lg font-bold mt-0.5">{lightboxItem.title}</h3>
                {lightboxItem.caption && (
                  <p className="text-sm text-slate-300 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
