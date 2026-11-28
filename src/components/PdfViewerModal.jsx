import { useCallback, useEffect, useId, useRef, useState } from 'react';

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

export function PdfViewerModal({ isOpen, pdfUrl, title, downloadName, pages = [], onClose }) {
  const [viewMode, setViewMode] = useState('pdf');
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    setViewMode('pdf');
    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      onClose();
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
  }, [closeDialog, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="pdf__dialog"
      {...{ closedby: 'any' }}
      aria-labelledby={titleId}
    >
      <div className="pdf__modal-content">
        <div className="pdf__toolbar">
          <div className="pdf__heading">
            <i className="bx bxs-file-pdf pdf__icon" aria-hidden="true" />
            <h1 id={titleId} className="pdf__title">
              {title}
            </h1>
          </div>

          <div className="pdf__actions">
            {pages.length > 0 && (
              <div className="pdf__mode-switch" role="group" aria-label="Viewer mode">
                <button
                  type="button"
                  className={`pdf__mode-btn${viewMode === 'pdf' ? ' is-active' : ''}`}
                  aria-pressed={viewMode === 'pdf'}
                  onClick={() => setViewMode('pdf')}
                >
                  PDF View
                </button>
                <button
                  type="button"
                  className={`pdf__mode-btn${viewMode === 'pages' ? ' is-active' : ''}`}
                  aria-pressed={viewMode === 'pages'}
                  onClick={() => setViewMode('pages')}
                >
                  All Pages ({pages.length})
                </button>
              </div>
            )}

            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="pdf__tool-btn"
              title="Open PDF in new tab"
              aria-label="Open PDF in new tab"
            >
              <i className="bx bx-link-external" aria-hidden="true" />
            </a>

            <a
              href={pdfUrl}
              download={downloadName}
              className="pdf__tool-btn pdf__tool-btn--primary"
              title="Download PDF"
            >
              <i className="bx bx-download" aria-hidden="true" />
              <span>Download</span>
            </a>

            <button
              type="button"
              className="pdf__tool-btn"
              onClick={closeDialog}
              aria-label="Close PDF viewer"
              autoFocus
            >
              <i className="bx bx-x" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pdf__body">
          {isOpen && viewMode === 'pdf' && (
            <iframe
              src={`${pdfUrl}#view=FitH`}
              title={title}
              className="pdf__frame"
            />
          )}

          {isOpen && viewMode === 'pages' && (
            <div className="pdf__pages">
              {pages.map((page, index) => (
                <figure className="pdf__page-item" key={page.id}>
                  <img
                    src={page.imageUrl}
                    alt={page.caption || `Page ${index + 1}`}
                    width={page.width}
                    height={page.height}
                    decoding="async"
                    className="pdf__page-img"
                  />
                  <figcaption className="pdf__page-caption">
                    Page {index + 1} of {pages.length}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
