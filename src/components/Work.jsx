import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

let cachedDisplayTransitionSupport;

function canTransitionDisplay() {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export function Work({ data, onOpenPdf }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loadedIds, setLoadedIds] = useState(() => new Set());

  const dialogRef = useRef(null);
  const thumbsRef = useRef(null);
  const thumbBtnRefs = useRef([]);
  const titleId = useId();

  const markSlideLoaded = useCallback((id) => {
    setLoadedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return data.projects;
    return data.projects.filter((project) => project.category === activeCategory);
  }, [activeCategory, data.projects]);

  const closeDialog = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      if (dialog.hasAttribute('data-closing')) return;
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 600)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    dialog.close();
  }, []);

  const openProject = useCallback((project) => {
    thumbBtnRefs.current = [];
    setSelectedProject(project);
    setSlideIndex(0);
    setIsOpen(true);
  }, []);

  const goToPrevSlide = useCallback(() => {
    setSlideIndex((prev) => {
      const count = selectedProject?.slides?.length || 1;
      return (prev - 1 + count) % count;
    });
  }, [selectedProject]);

  const goToNextSlide = useCallback(() => {
    setSlideIndex((prev) => {
      const count = selectedProject?.slides?.length || 1;
      return (prev + 1) % count;
    });
  }, [selectedProject]);

  // Open native modal when requested
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen || !selectedProject) return;
    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [isOpen, selectedProject]);

  // Eagerly preload and decode all full-res slides in the opened collection
  useEffect(() => {
    if (!isOpen || !selectedProject?.slides?.length) return;
    let cancelled = false;

    for (const slide of selectedProject.slides) {
      const preloader = new Image();
      preloader.src = slide.imageUrl;
      const onReady = () => {
        if (!cancelled) markSlideLoaded(slide.id);
      };
      if (preloader.complete && preloader.naturalWidth > 0) {
        onReady();
      } else {
        preloader.addEventListener('load', onReady, { once: true });
        preloader.addEventListener('error', onReady, { once: true });
      }
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, markSlideLoaded, selectedProject]);

  // Keep the active thumbnail centered inside the horizontal strip without scrolling the modal
  useEffect(() => {
    if (!isOpen) return;
    const strip = thumbsRef.current;
    const activeBtn = thumbBtnRefs.current[slideIndex];
    if (!strip || !activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - strip.clientWidth / 2 + activeBtn.clientWidth / 2;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'instant' : 'smooth',
    });
  }, [isOpen, slideIndex]);

  // Keyboard arrow navigation inside the open gallery modal
  useEffect(() => {
    if (!isOpen || !selectedProject || selectedProject.slides.length <= 1) return;

    const onKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToPrevSlide();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToNextSlide();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToNextSlide, goToPrevSlide, isOpen, selectedProject]);

  // Wire close, cancel exit fallback, and closedby="any" light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      setIsOpen(false);
    };

    const handleCancel = (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeDialog();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    let removeLightDismiss = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      const onPointerDown = (event) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event) => {
        if (pressedOutside && isOutside(event)) {
          closeDialog();
        }
        pressedOutside = false;
      };

      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      removeLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      removeLightDismiss();
    };
  }, [closeDialog]);

  const isVideoProject = selectedProject?.type === 'video';
  const currentSlide = selectedProject?.slides?.[slideIndex] || null;
  const totalSlides = selectedProject?.slides?.length || 0;

  return (
    <section className="work section" id="work">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="work__filters" role="group" aria-label="Filter projects by category">
        {data.categories.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              className={`work__item${isActive ? ' active-work' : ''}`}
              aria-pressed={isActive}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <div className="work__container container grid">
        {filteredProjects.map((project) => {
          const isVideo = project.type === 'video';
          return (
            <article className="work__card" key={project.id}>
              <button
                type="button"
                className="work__thumb-trigger"
                onClick={() => openProject(project)}
                aria-label={isVideo ? `Watch ${project.title}` : `View ${project.title}`}
              >
                <img
                  src={project.image}
                  alt={project.title}
                  className="work__img"
                  loading="lazy"
                />
                {isVideo && (
                  <span className="work__play-overlay" aria-hidden="true">
                    <i className="bx bx-play" />
                  </span>
                )}
                {isVideo ? (
                  <span className="work__badge">Video</span>
                ) : (
                  project.slides.length > 1 && (
                    <span className="work__badge">{project.slides.length} visuals</span>
                  )
                )}
              </button>

              <h3 className="work__title">{project.title}</h3>

              <button
                type="button"
                className="work__button"
                onClick={() => openProject(project)}
              >
                {isVideo ? 'Watch Video' : 'View Gallery'}{' '}
                <i className="bx bx-right-arrow work__icon" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="work__dialog"
        {...{ closedby: 'any' }}
        aria-labelledby={titleId}
      >
        {selectedProject && (isVideoProject || currentSlide) && (
          <div className="work__modal-content">
            <button
              type="button"
              className="services__modal-close"
              onClick={closeDialog}
              aria-label={isVideoProject ? 'Close video player' : 'Close project gallery'}
              autoFocus
            >
              <i className="bx bx-x" aria-hidden="true" />
            </button>

            <div className="work__modal-header">
              <span className="work__modal-category">{selectedProject.categoryLabel}</span>
              <h1 id={titleId} className="work__modal-title">
                {selectedProject.title}
              </h1>
              {selectedProject.summary && (
                <p className="work__modal-summary">{selectedProject.summary}</p>
              )}
            </div>

            {isVideoProject ? (
              <>
                <div className="work__video-wrap">
                  {isOpen && (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${selectedProject.youtubeId}?autoplay=1&rel=0`}
                      title={selectedProject.title}
                      className="work__video-frame"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  )}
                </div>

                {selectedProject.videoUrl && (
                  <div className="work__modal-actions">
                    <a
                      href={selectedProject.videoUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="button"
                    >
                      Watch on YouTube
                    </a>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="work__stage">
                  {totalSlides > 1 && (
                    <button
                      type="button"
                      className="work__stage-nav work__stage-nav--prev"
                      onClick={goToPrevSlide}
                      aria-label="Previous image"
                    >
                      <i className="bx bx-chevron-left" aria-hidden="true" />
                    </button>
                  )}

                  <figure className="work__stage-figure">
                    <div className="work__stage-viewport">
                      {!loadedIds.has(currentSlide.id) && (
                        <div className="work__stage-loader" aria-hidden="true">
                          <span className="work__spinner" />
                        </div>
                      )}
                      {selectedProject.slides.map((slide, index) => {
                        const isActiveSlide = index === slideIndex;
                        const isReady = loadedIds.has(slide.id);
                        return (
                          <img
                            key={slide.id}
                            src={slide.imageUrl}
                            alt={slide.caption}
                            width={slide.width}
                            height={slide.height}
                            decoding="async"
                            fetchPriority={index === 0 ? undefined : 'low'}
                            aria-hidden={!isActiveSlide}
                            onLoad={() => markSlideLoaded(slide.id)}
                            onError={() => markSlideLoaded(slide.id)}
                            className={`work__stage-img${isActiveSlide && isReady ? ' is-visible' : ''}`}
                          />
                        );
                      })}
                    </div>
                    <figcaption className="work__stage-caption">
                      <span>{currentSlide.caption}</span>
                      {totalSlides > 1 && (
                        <span className="work__stage-counter">
                          {slideIndex + 1} / {totalSlides}
                        </span>
                      )}
                    </figcaption>
                  </figure>

                  {totalSlides > 1 && (
                    <button
                      type="button"
                      className="work__stage-nav work__stage-nav--next"
                      onClick={goToNextSlide}
                      aria-label="Next image"
                    >
                      <i className="bx bx-chevron-right" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {totalSlides > 1 && (
                  <div
                    ref={thumbsRef}
                    className="work__thumbs"
                    role="group"
                    aria-label="Select slide"
                  >
                    {selectedProject.slides.map((slide, index) => (
                      <button
                        key={slide.id}
                        ref={(el) => {
                          thumbBtnRefs.current[index] = el;
                        }}
                        type="button"
                        className={`work__thumb-btn${index === slideIndex ? ' is-active' : ''}`}
                        onClick={() => setSlideIndex(index)}
                        aria-label={`View slide ${index + 1}: ${slide.caption}`}
                        aria-current={index === slideIndex ? 'true' : undefined}
                      >
                        <img src={slide.thumbUrl} alt="" decoding="async" />
                      </button>
                    ))}
                  </div>
                )}

                {(selectedProject.pdfUrl && onOpenPdf) || selectedProject.externalUrl ? (
                  <div className="work__modal-actions">
                    {selectedProject.pdfUrl && onOpenPdf && (
                      <button
                        type="button"
                        className="button"
                        onClick={async () => {
                          await closeDialog();
                          onOpenPdf();
                        }}
                      >
                        Read Full Case Study PDF
                      </button>
                    )}
                    {selectedProject.externalUrl && (
                      <a
                        href={selectedProject.externalUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="button"
                      >
                        {selectedProject.externalLabel || 'View Live Page'}
                      </a>
                    )}
                  </div>
                ) : null}
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
