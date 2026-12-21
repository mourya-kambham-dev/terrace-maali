import { AnimatePresence, m, PanInfo } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchBasicsCards, fetchUserProgress, saveUserProgress } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BasicsInteractiveLab } from '../components/BasicsInteractiveLab';
import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { SoilMixVisualBar } from '../components/SoilMixVisualBar';
import { useLang } from '../context/LangContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { BasicsCard, BasicsTopic } from '../types/garden';

function TopicVisualCue({ topic }: { topic: BasicsTopic }) {
  if (topic === 'soil') {
    return (
      <div className="rounded-xl bg-surface border border-border p-3">
        <SoilMixVisualBar compact />
      </div>
    );
  }
  if (topic === 'sun') {
    return (
      <div className="rounded-xl bg-surface border border-border p-3 flex items-center justify-between gap-3 text-[12px]">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label">
            6+ hrs · Fruiting
          </span>
          <span className="font-body text-text-muted">Tomato, Chilli, Brinjal</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-badge-shade-bg text-badge-shade-text font-label">
            3–5 hrs · Greens
          </span>
        </div>
      </div>
    );
  }
  if (topic === 'containers') {
    return (
      <div className="rounded-xl bg-surface border border-border p-3 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
        <div className="rounded-lg bg-raised border border-border py-1.5 px-2">
          <div className="font-bold text-text-primary">9×9&quot;</div>
          <div className="text-text-muted">Greens · 9.5 L</div>
        </div>
        <div className="rounded-lg bg-raised border border-border py-1.5 px-2">
          <div className="font-bold text-text-primary">12×12&quot;</div>
          <div className="text-text-muted">Tomato · 22 L</div>
        </div>
        <div className="rounded-lg bg-raised border border-border py-1.5 px-2">
          <div className="font-bold text-text-primary">15×15&quot;+</div>
          <div className="text-text-muted">25% twig base</div>
        </div>
      </div>
    );
  }
  if (topic === 'watering') {
    return (
      <div className="rounded-xl bg-surface border border-border p-3 flex items-center justify-between gap-3 text-[12px]">
        <span className="font-label text-text-primary inline-flex items-center gap-1.5">
          <MaterialIcon name="water_drop" size={16} className="text-accent-text" />
          <span>2-inch knuckle test at 6–9 AM</span>
        </span>
        <span className="font-mono text-[11px] text-text-muted">Damp ≠ soggy</span>
      </div>
    );
  }
  if (topic === 'pests') {
    return (
      <div className="rounded-xl bg-surface border border-border p-3 flex items-center justify-between gap-3 text-[12px]">
        <span className="font-label text-text-primary">Neem cake → soil</span>
        <span className="text-text-muted">·</span>
        <span className="font-label text-text-primary">5 ml/L neem oil → dusk leaf spray</span>
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-surface border border-border p-3 flex items-center justify-between gap-3 text-[12px]">
      <span className="font-label text-text-primary">Buy raw inputs separately</span>
      <span className="px-2 py-0.5 rounded-full bg-savings-bg text-savings-text font-mono text-[11px]">
        Save ~30–40%
      </span>
    </div>
  );
}

type TopicFilter = 'all' | BasicsTopic;

interface BasicsDeckProps {
  embedded?: boolean;
  initialTopic?: TopicFilter;
}

export function BasicsDeck({ embedded = false, initialTopic = 'all' }: BasicsDeckProps) {
  const { t } = useLang();
  const { token, isAuthenticated } = useAuth();
  const [activeTopic, setActiveTopic] = useState<TopicFilter>(initialTopic);
  const [allCards, setAllCards] = useState<BasicsCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setReadIds(new Set());
      return;
    }
    fetchUserProgress<{ ids?: string[] }>(token, 'basics_read')
      .then((data) => {
        if (Array.isArray(data?.ids)) {
          setReadIds(new Set(data.ids.filter((x) => typeof x === 'string')));
        }
      })
      .catch(() => {});
  }, [token]);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchBasicsCards()
      .then((res) => {
        if (!cancelled) {
          setAllCards(res.cards);
          setCurrentIndex(0);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t.basics.errorHint);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, t.basics.errorHint]);

  const cards = useMemo(() => {
    if (activeTopic === 'all') return allCards;
    return allCards.filter((card) => card.topic === activeTopic);
  }, [allCards, activeTopic]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allCards.length };
    for (const card of allCards) {
      counts[card.topic] = (counts[card.topic] ?? 0) + 1;
    }
    return counts;
  }, [allCards]);

  const activeCard = cards[currentIndex];

  const markCardRead = useCallback(
    (id: string) => {
      setReadIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        if (token) {
          saveUserProgress(token, 'basics_read', { ids: [...next] }).catch((err) => {
            setError(err instanceof Error ? err.message : 'Could not save reading progress.');
          });
        }
        return next;
      });
    },
    [token]
  );

  useEffect(() => {
    if (activeCard) {
      markCardRead(activeCard.id);
    }
  }, [activeCard, markCardRead]);

  const handleSelectTopic = (topic: TopicFilter) => {
    setActiveTopic(topic);
    setCurrentIndex(0);
    setDirection(1);
  };

  const goPrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => Math.min(cards.length - 1, prev + 1));
  }, [cards.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -60 && currentIndex < cards.length - 1) {
      goNext();
    } else if (info.offset.x > 60 && currentIndex > 0) {
      goPrev();
    }
  };

  const topics: { id: TopicFilter; label: string }[] = [
    { id: 'all', label: t.basics.topicAll },
    { id: 'soil', label: t.basics.topicSoil },
    { id: 'sun', label: t.basics.topicSun },
    { id: 'containers', label: t.basics.topicContainers },
    { id: 'watering', label: t.basics.topicWatering },
    { id: 'pests', label: t.basics.topicPests },
    { id: 'buying', label: t.basics.topicBuying },
  ];

  const readInDeckCount = cards.filter((c) => readIds.has(c.id)).length;
  const progressRatio = cards.length > 0 ? readInDeckCount / cards.length : 0;
  const remainingSec = cards
    .filter((c) => !readIds.has(c.id))
    .reduce((sum, c) => sum + c.read_time_sec, 0);
  const remainingLabel =
    remainingSec === 0
      ? 'All read'
      : remainingSec < 60
        ? `~${remainingSec}s left`
        : `~${Math.ceil(remainingSec / 60)} min left`;

  return (
    <div
      className={
        embedded
          ? 'w-full flex flex-col gap-4'
          : 'step-enter w-full bg-bg min-h-[100dvh] flex flex-col'
      }
    >
      {!embedded && (
        <PageHeroHeader
          compact
          title={t.basics.heading}
          subtitle={t.basics.subheading}
          imageUrl={PAGE_HERO_IMAGES.basics}
          imageAlt="Watering potted herbs gently"
        />
      )}

      <div
        className={
          embedded
            ? 'w-full flex flex-col gap-4'
            : 'w-full max-w-2xl lg:max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6'
        }
      >
      {!embedded && <BasicsInteractiveLab />}

      {/* Topic filter pills */}
      <nav aria-label={t.basics.heading} className="flex items-center gap-2 overflow-x-auto pb-1">
        {topics.map((topic) => {
          const isActive = activeTopic === topic.id;
          const count = topicCounts[topic.id] ?? 0;
          if (topic.id !== 'all' && count === 0 && !isLoading) return null;
          return (
            <button
              key={topic.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleSelectTopic(topic.id)}
              className={`relative shrink-0 whitespace-nowrap min-h-[40px] px-4 rounded-full font-label text-[13px] inline-flex items-center gap-1.5 transition-colors ${
                isActive
                  ? 'text-on-primary'
                  : 'bg-surface text-text-primary border border-border hover:border-primary'
              }`}
            >
              {isActive && (
                <m.span
                  layoutId="basicsTopicActivePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{topic.label}</span>
              {!isLoading && (
                <span
                  className={`relative z-10 text-[12px] tabular-nums ${
                    isActive ? 'opacity-90' : 'text-text-muted'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Unified progress bar for both mobile and desktop */}
      {!isLoading && cards.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[13px] font-label text-text-muted tabular-nums">
            <span>
              {readInDeckCount} of {cards.length} read
              {!isAuthenticated && ' · Sign in to save progress'}
            </span>
            <span className="inline-flex items-center gap-1">
              <MaterialIcon name="schedule" size={15} />
              <span>{remainingLabel}</span>
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-progress-track overflow-hidden"
            role="progressbar"
            aria-valuenow={readInDeckCount}
            aria-valuemin={0}
            aria-valuemax={cards.length}
          >
            <div
              className="progress-fill h-full w-full rounded-full bg-progress-fill-color"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="w-full rounded-xl bg-surface-elevated border-l-4 border-l-status-error border border-border p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <MaterialIcon name="error" size={20} filled className="text-status-error" />
            <span className="font-body text-body-md text-text-primary">
              {error}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"
          >
            {t.basics.retryButton}
          </button>
        </div>
      )}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label={t.basics.loadingLabel}
          className="warm-card-tinted rounded-2xl p-6 h-64 flex flex-col justify-between animate-pulse"
        >
          <div className="h-4 w-24 rounded-full bg-tertiary-200" />
          <div className="space-y-2.5">
            <div className="h-6 w-3/4 rounded bg-border" />
            <div className="h-4 w-full rounded bg-border" />
            <div className="h-4 w-5/6 rounded bg-border" />
          </div>
          <div className="h-12 w-full rounded-xl bg-tertiary-200" />
        </div>
      ) : cards.length === 0 ? (
        <p className="font-body text-body-md text-text-muted py-8 text-center">
          {t.basics.emptyTopic}
        </p>
      ) : (
        <>
          {/* Desktop 3-Column Grid + Spotlight Reader (>= 1024px when not embedded) */}
          {!embedded && (
            <div className="hidden lg:grid grid-cols-12 gap-8 items-start">
              {/* Left 7 cols: 3-column filterable card grid */}
              <div className="col-span-7 grid grid-cols-3 gap-4">
                {cards.map((card, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isRead = readIds.has(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setDirection(idx >= currentIndex ? 1 : -1);
                        setCurrentIndex(idx);
                      }}
                      className={`text-left rounded-xl p-4 flex flex-col justify-between gap-3 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                        isCurrent
                          ? 'warm-card-selected'
                          : 'warm-card hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-surface-elevated border border-border font-label text-[12px] text-primary uppercase tracking-wide">
                          {card.topic}
                        </span>
                        <span className="inline-flex items-center gap-1 font-label text-[12px] text-text-muted tabular-nums">
                          {isRead && (
                            <MaterialIcon
                              name="check_circle"
                              size={15}
                              filled
                              className="text-status-success"
                              aria-label="Read"
                            />
                          )}
                          <MaterialIcon name="schedule" size={13} />
                          <span>{card.read_time_sec}s</span>
                        </span>
                      </div>

                      <h2 className="font-title text-[15px] leading-snug text-text-primary">
                        {card.title.en}
                      </h2>

                      <p className="font-body text-[13px] text-text-muted line-clamp-2">
                        {card.summary.en}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right 5 cols: Sticky Spotlight Reader Card */}
              {activeCard && (
                <aside className="col-span-5 sticky top-24 warm-card-tinted rounded-2xl p-6 flex flex-col gap-4 border-t-[3px] border-t-secondary">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-label text-[12px] text-primary uppercase tracking-wide">
                      <MaterialIcon name="menu_book" size={16} />
                      <span>{t.basics.spotlightLabel}</span>
                    </span>
                    <span className="font-label text-[12px] text-text-muted tabular-nums">
                      {t.basics.cardCounterPrefix} {currentIndex + 1} {t.basics.cardCounterOf}{' '}
                      {cards.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border font-label text-[12px] text-primary uppercase tracking-wide">
                      {activeCard.topic}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-[12px] text-text-muted tabular-nums">
                      <MaterialIcon name="schedule" size={15} />
                      <span>
                        {activeCard.read_time_sec} {t.basics.readTimeSuffix}
                      </span>
                    </span>
                  </div>

                  <h2 className="font-display text-headline-md text-text-primary text-balance">
                    {activeCard.title.en}
                  </h2>

                  <p className="font-body text-[16px] leading-[1.65] text-text-primary text-pretty">
                    {activeCard.summary.en}
                  </p>

                  <TopicVisualCue topic={activeCard.topic} />

                  <div className="rounded-xl bg-surface border border-status-warning/50 p-4 flex items-start gap-2.5">
                    <MaterialIcon name="lightbulb" size={20} className="text-status-warning mt-0.5" />
                    <p className="font-body text-body-md text-text-primary text-pretty">
                      <strong className="font-label">{t.basics.quickActionLabel}</strong>{' '}
                      {activeCard.action_tip.en}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={currentIndex === 0}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-surface-elevated border border-border font-label text-[14px] text-text-primary inline-flex items-center gap-1.5 disabled:opacity-45 hover:border-primary"
                    >
                      <MaterialIcon name="arrow_back" size={17} weight={600} />
                      <span>{t.basics.prevButton}</span>
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={currentIndex >= cards.length - 1}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-accent text-on-accent font-label text-[14px] inline-flex items-center gap-1.5 disabled:opacity-45 hover:bg-accent-hover"
                    >
                      <span>{t.basics.nextButton}</span>
                      <MaterialIcon name="arrow_forward" size={17} weight={600} />
                    </button>
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* Mobile / Embedded Swipeable Deck */}
          <div className={embedded ? 'flex flex-col gap-4' : 'lg:hidden flex flex-col gap-4'}>
            {/* Card counter & read time */}
            <div className="flex items-center justify-between text-[13px] font-label text-text-muted tabular-nums">
              <span>
                {t.basics.cardCounterPrefix} {currentIndex + 1} {t.basics.cardCounterOf}{' '}
                {cards.length}
              </span>
              <span className="inline-flex items-center gap-1">
                <MaterialIcon name="schedule" size={15} />
                <span>
                  {activeCard.read_time_sec} {t.basics.readTimeSuffix}
                </span>
              </span>
            </div>

            {/* Swipeable card viewport */}
            <div className="overflow-hidden">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <m.article
                  key={activeCard.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -direction * 36 }}
                  transition={{ duration: 0.2 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.35}
                  dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
                  onDragEnd={handleDragEnd}
                  className="warm-card-tinted rounded-2xl p-5 sm:p-6 flex flex-col gap-4 cursor-grab active:cursor-grabbing select-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border font-label text-[12px] text-primary uppercase tracking-wide">
                      {activeCard.topic}
                    </span>
                  </div>

                  <h2 className="font-display text-headline-md text-text-primary text-balance">
                    {activeCard.title.en}
                  </h2>

                  <p className="font-body text-[16px] leading-[1.6] text-text-primary text-pretty">
                    {activeCard.summary.en}
                  </p>

                  <TopicVisualCue topic={activeCard.topic} />

                  <div className="rounded-xl bg-surface border border-status-warning/50 p-4 flex items-start gap-2.5">
                    <MaterialIcon name="lightbulb" size={20} className="text-status-warning mt-0.5" />
                    <p className="font-body text-body-md text-text-primary text-pretty">
                      <strong className="font-label">{t.basics.quickActionLabel}</strong>{' '}
                      {activeCard.action_tip.en}
                    </p>
                  </div>
                </m.article>
              </AnimatePresence>
            </div>

            {/* Previous / Dots / Next controls */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-surface-elevated border border-border font-label text-label-md text-text-primary inline-flex items-center gap-1.5 disabled:opacity-45 hover:border-primary"
              >
                <MaterialIcon name="arrow_back" size={17} weight={600} />
                <span>{t.basics.prevButton}</span>
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto px-1" aria-label={t.basics.heading}>
                {cards.map((card, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isRead = readIds.has(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      aria-label={`${t.basics.cardCounterPrefix} ${idx + 1}: ${card.title.en}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => {
                        setDirection(idx >= currentIndex ? 1 : -1);
                        setCurrentIndex(idx);
                      }}
                      className={`h-2.5 rounded-full transition-all ${
                        isCurrent
                          ? 'w-6 bg-primary'
                          : isRead
                            ? 'w-2.5 bg-accent/60'
                            : 'w-2.5 bg-border'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex >= cards.length - 1}
                className="min-h-[48px] px-4 py-2 rounded-xl bg-accent text-on-accent font-label text-label-md inline-flex items-center gap-1.5 disabled:opacity-45 hover:bg-accent-hover"
              >
                <span>{t.basics.nextButton}</span>
                <MaterialIcon name="arrow_forward" size={17} weight={600} />
              </button>
            </div>
          </div>
        </>
      )}
      </div>
    </div>
  );
}
