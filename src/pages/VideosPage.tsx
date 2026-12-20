import { useEffect, useState } from 'react';
import { ExternalLink, Play, Youtube } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { fetchPublishedCollection } from '../lib/dataService';
import type { VideoEntry } from '../lib/types';

export function VideosPage() {
  const { settings } = useSite();
  const [videos, setVideos] = useState<(VideoEntry & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<(VideoEntry & { id: string }) | null>(null);
  const [selectedCat, setSelectedCat] = useState('All');

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<VideoEntry>('videos', 40);
      if (active) {
        setVideos(remote);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(videos.map((v) => v.category)))];
  const filtered = selectedCat === 'All' ? videos : videos.filter((v) => v.category === selectedCat);

  return (
    <div>
      <SeoHead
        title="Medical Guidance Videos | Solanki Hospital Agra"
        description="Watch medical guidance videos from the official YouTube channel of Solanki Hospital & Pre Medical Center, Agra."
      />
      <PageHero
        dark
        kicker={`Official YouTube Channel · ${settings.youtubeSubscribersText} Subscribers`}
        title="Watch Our Latest Medical Guidance Videos"
        description="Curated videos from @MahipalSingh-mk4br covering pre-medical awareness, candidate guidance, and healthcare updates."
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCat === cat
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-[#F7F9FC] text-slate-600 border border-slate-200 hover:border-[#0B1F3A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <a
              href={settings.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors"
            >
              <Youtube className="w-4 h-4" />
              Subscribe to Channel
            </a>
          </div>

          {activeVideo && (
            <div className="mb-10 bg-[#0B1F3A] rounded-2xl overflow-hidden shadow-lg">
              <div className="aspect-video w-full">
                <iframe
                  title={activeVideo.title}
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
              <div className="p-5 flex flex-wrap items-center justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-[#D5B56E]">{activeVideo.category}</p>
                  <h2 className="text-lg font-bold">{activeVideo.title}</h2>
                </div>
                <a
                  href={activeVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#D5B56E]"
                >
                  Watch on YouTube <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-56 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-10 text-center max-w-2xl mx-auto">
              <Youtube className="w-10 h-10 text-[#DC2626] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-[#0B1F3A] mb-2">
                Curated Videos Will Appear Here
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                No fake or placeholder videos are listed. Hospital administrators can add official YouTube video URLs from the Admin Dashboard, or you can watch directly on the official YouTube channel.
              </p>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85]"
              >
                Open @MahipalSingh-mk4br on YouTube
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((vid) => (
                <div key={vid.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVideo(vid);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="relative block w-full aspect-video bg-slate-900 group cursor-pointer"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                        alt={vid.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#DC2626] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </span>
                      </span>
                    </button>
                    <div className="p-5">
                      <p className="text-xs text-[#0D7C85] font-medium mb-1">{vid.category}</p>
                      <h3 className="text-base font-bold text-[#0B1F3A] leading-snug">{vid.title}</h3>
                      {vid.description && (
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{vid.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-5 pb-4">
                    <a
                      href={vid.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
                    >
                      Watch on YouTube <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
