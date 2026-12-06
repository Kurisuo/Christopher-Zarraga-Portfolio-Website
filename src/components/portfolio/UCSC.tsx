import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { media } from "@/lib/media";
import { Reveal } from "./Reveal";
import { Lightbox } from "./Lightbox";
import { cn } from "@/lib/utils";

const ARTICLE_URL =
  "https://lookout.co/uc-santa-cruz-students-talk-about-impact-of-full-ride-scholarships-from-historic-alumnus-gift/story";

type Photo = {
  image: string;
  alt: string;
  caption: string;
};

type Slide = {
  photos: Photo[];
  body: React.ReactNode;
  prompt?: string;
};

const slides: Slide[] = [
  {
    photos: [
      {
        image: media("sabatte-cohort.jpg"),
        alt: "Christopher Zarraga Jimenez with his Sabatte Family scholarship cohort",
        caption: "Sabatte Family Scholars, first cohort.",
      },
    ],
    body: "I came to UC Santa Cruz in the first cohort of Sabatte Family full-ride scholars — the first full ride in the university's history. It changed what I could afford to be curious about. I am so grateful; I got to declare Computer Science because I wanted both halves: the systems themselves, and the math that explains why they behave the way they do.",
    prompt: "There's more — click through the photos!",
  },
  {
    photos: [
      {
        image: media("slide-yc-expo.jpg"),
        alt: "Christopher Zarraga Jimenez at the Y Combinator Startup Internship Expo",
        caption: "Y Combinator Expo.",
      },
    ],
    body: "I was also accepted to Y Combinator's 2026 Startup Internship Expo and flew out to San Francisco for it! I spent the day around engineers building with AI on problems that truly exist, and even helped pitch for Altera Labs — we brought in around ten potential intern candidates over the course of the event! It was amazing how kind everyone was. I quickly made friends with a group of ambitious, genuinely brilliant people who re-sparked my drive to just start making something.",
  },
  {
    photos: [
      {
        image: media("slide-berkeley-regents.jpg"),
        alt: "Christopher Zarraga Jimenez with fellow scholars at the UC Berkeley Regents' and Chancellor's Scholars Inter-UC Conference",
        caption: "UC Berkeley Regents Conference.",
      },
    ],
    body: "The Sabatte Family scholarship didn't just cover tuition — it also got me invited to the 2026 Regents' and Chancellor's Scholars Inter-UC Conference at UC Berkeley! It was my first time traveling to represent my university, alongside my fellow Slugs and scholars from across the UC system. I spent my time meeting and networking with people on completely different paths and hearing why they chose them. Networking was one of the most useful skills I got to develop there. In the end, we got to celebrate by going out on a cruise from Berkeley to the Golden Gate Bridge!",
  },
  {
    photos: [
      {
        image: media("slide-shpe-stage.webp"),
        alt: "The SHPE 2026 National Convention stage in Indianapolis",
        caption: "SHPE 2026 Conference.",
      },
      {
        image: media("slide-shpe-morgan-stanley.webp"),
        alt: "Christopher Zarraga Jimenez with a recruiter at the Morgan Stanley booth during the SHPE career fair",
        caption: "Interviewing at the Morgan Stanley booth.",
      },
    ],
    body: "After receiving travel funding through awards from UCSC's Baskin School of Engineering, I attended SHPE 2026 in Indianapolis! I spoke with recruiters from companies including NVIDIA, SpaceX, Morgan Stanley, and Honeywell, got valuable feedback on my resume, and was invited to private suite events with HP and Rockwell Automation. I also interviewed on-site with several companies and left with lasting connections across the industry. Grateful to Baskin Engineering for making this possible!",
  },
];

type Frame = Photo & { slide: number };

const frames: Frame[] = slides.flatMap((slide, slideIndex) =>
  slide.photos.map((photo) => ({ ...photo, slide: slideIndex })),
);

const firstFrameOf = (slideIndex: number) => frames.findIndex((frame) => frame.slide === slideIndex);

export function UCSC() {
  const [frameIndex, setFrameIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const mediaRef = useRef<HTMLDivElement>(null);
  const imageButtonRef = useRef<HTMLButtonElement>(null);
  const [mediaHeight, setMediaHeight] = useState<number>();
  const touchStart = useRef<number | null>(null);

  const slideIndex = frames[frameIndex]?.slide ?? 0;

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    imageButtonRef.current?.focus();
  }, []);

  const go = useCallback((next: number, direction: number) => {
    setDir(direction);
    setFrameIndex((next + frames.length) % frames.length);
  }, []);

  const prev = useCallback(() => go(frameIndex - 1, -1), [go, frameIndex]);
  const next = useCallback(() => go(frameIndex + 1, 1), [go, frameIndex]);

  useLayoutEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const update = () => setMediaHeight(el.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    // no-op; keeps frameIndex bounded if frames change
    if (frameIndex >= frames.length) setFrameIndex(0);
  }, [frameIndex]);

  return (
    <section
      id="ucsc"
      className="portfolio-section snap-start scroll-mt-[120px] border-y border-border bg-ink-soft/40 px-5 py-14 sm:px-8 lg:py-20"
    >
      <div>
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-flame">02 — Santa Cruz</p>
          <h2 className="mt-4 font-display text-[clamp(2rem,6vw,4.5rem)] font-extrabold uppercase leading-[0.9] tracking-tight">
            A full ride
            <br />
            <span className="text-ghost">and a new cohort</span>
          </h2>
        </Reveal>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Santa Cruz highlights"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              prev();
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              next();
            }
          }}
          onTouchStart={(e) => {
            touchStart.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (start == null) return;
            const delta = (e.changedTouches[0]?.clientX ?? start) - start;
            if (Math.abs(delta) > 40) (delta < 0 ? next : prev)();
          }}
          className="group/carousel mt-8 grid grid-cols-1 gap-8 outline-none lg:mt-10 lg:grid-cols-2 lg:gap-10"
        >
          <Reveal delay={80}>
            <div
              className="relative max-w-xl lg:min-h-[var(--pane-h)]"
              style={{ "--pane-h": mediaHeight ? `${mediaHeight}px` : "auto" } as React.CSSProperties}
            >
              {slides.map((slide, i) => (
                <div
                  key={i}
                  aria-hidden={i !== slideIndex}
                  className={cn(
                    "text-base leading-relaxed text-muted-foreground transition-opacity duration-[250ms] sm:text-lg lg:text-xl",
                    i === slideIndex
                      ? "relative opacity-100"
                      : "pointer-events-none absolute inset-x-0 top-0 opacity-0",
                  )}
                >
                  <p>{slide.body}</p>
                  {slide.prompt ? (
                    <p className="mt-4 font-mono text-[10px] font-normal uppercase leading-relaxed tracking-[0.16em] text-muted-foreground">
                      {slide.prompt}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <figure>
              <div
                ref={mediaRef}
                className="carousel-media relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-ink"
              >
                {frames.map((frame, i) => {
                  const active = i === frameIndex;
                  const img = (
                    <img
                      src={frame.image}
                      alt={frame.alt}
                      width={1600}
                      height={1000}
                      loading={i === 0 ? undefined : "lazy"}
                      aria-hidden={!active}
                      className="absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-300 ease-out"
                      style={{
                        transform: active
                          ? "translateX(0)"
                          : `translateX(${dir > 0 ? (i > frameIndex ? 100 : -100) : i < frameIndex ? -100 : 100}%)`,
                        opacity: active ? 1 : 0,
                      }}
                    />
                  );
                  return active ? (
                    <button
                      key={i}
                      ref={imageButtonRef}
                      type="button"
                      aria-label={`Open photo: ${frame.caption}`}
                      onClick={() => setLightboxOpen(true)}
                      className="absolute inset-0 cursor-zoom-in rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                    >
                      {img}
                    </button>
                  ) : (
                    <div key={i} aria-hidden className="pointer-events-none absolute inset-0">
                      {img}
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-ink/80 p-2 opacity-0 backdrop-blur transition-opacity duration-200 focus-visible:opacity-100 group-hover/carousel:opacity-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-ink/80 p-2 opacity-0 backdrop-blur transition-opacity duration-200 focus-visible:opacity-100 group-hover/carousel:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2">
                {slides.map((slide, i) => {
                  const active = i === slideIndex;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => go(firstFrameOf(i), i > slideIndex ? 1 : -1)}
                      aria-label={`Go to slide ${i + 1}`}
                      aria-current={active}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-200",
                        active ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground",
                      )}
                    />
                  );
                })}
              </div>

              <figcaption className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-muted-foreground">
                {frames[frameIndex]?.caption}
              </figcaption>

              <a
                href={ARTICLE_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground transition-colors duration-200 hover:text-muted-foreground"
              >
                Read the scholarship story
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </figure>
          </Reveal>
        </div>
      </div>

      {lightboxOpen && (
        <Lightbox slides={frames} index={frameIndex} onNavigate={go} onClose={closeLightbox} />
      )}
    </section>
  );
}
