import { Fragment, useCallback, useEffect, useId, useRef, useState } from 'react';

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

export function Services({ data }) {
  const [activeService, setActiveService] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef(null);
  const titleId = useId();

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

  const openServiceModal = useCallback((service) => {
    setActiveService(service);
    setIsOpen(true);
  }, []);

  // Open native modal when requested while keeping content mounted for smooth exit transitions
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen || !activeService) return;
    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [isOpen, activeService]);

  // Wire close, cancel (animated exit fallback), and closedby="any" fallback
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

    // Fallback for browsers without native <dialog closedby="any">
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

  return (
    <section className="services section" id="services">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="services__container container grid">
        {data.items.map((service) => (
          <div className="services__card reveal" key={service.id}>
            <h3 className="services__title">
              {service.cardTitleLines.map((line, index) => (
                <Fragment key={line}>
                  {index > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </h3>

            <button
              type="button"
              className="services__button"
              onClick={() => openServiceModal(service)}
            >
              See More <i className="bx bx-right-arrow services__icon" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="services__dialog"
        {...{ closedby: 'any' }}
        aria-labelledby={titleId}
      >
        {activeService && (
          <div className="services__modal-content">
            <button
              type="button"
              className="services__modal-close"
              onClick={closeDialog}
              aria-label="Close service details"
              autoFocus
            >
              <i className="bx bx-x" aria-hidden="true" />
            </button>

            <h1 id={titleId} className="services__modal-title">
              {activeService.modalTitle}
            </h1>

            <p className="services__modal-description">{activeService.description}</p>

            <ul className="services__modal-list">
              {activeService.highlights.map((item) => (
                <li className="services__modal-item" key={item}>
                  <i className="bx bx-check-circle services__modal-icon" aria-hidden="true" />
                  <p className="services__modal-info">{item}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </section>
  );
}
