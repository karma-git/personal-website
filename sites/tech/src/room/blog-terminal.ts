import {requireElement} from './dom.js';
export function blogTerminal(canvas: HTMLCanvasElement) {
  const dialog = requireElement<HTMLDialogElement>('#blog-terminal');
  const reader = requireElement<HTMLIFrameElement>('#blog-reader', dialog);
  const indexButton = requireElement('#blog-terminal-index', dialog);
  const archive = new URL('../blog/archive/', document.baseURI);
  const stylesheet = new URL('./blog-reader.css', import.meta.url);

  function showArchive() {
    reader.src = archive.href;
  }

  reader.addEventListener('load', () => {
    const doc = reader.contentDocument;
    if (!doc || !dialog.open) return;

    const style = doc.createElement('link');
    style.rel = 'stylesheet';
    style.href = stylesheet.href;
    doc.head.append(style);
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        dialog.close();
      }
    });
    doc.addEventListener('click', event => {
      const link = doc.defaultView && event.target instanceof doc.defaultView.Element
        ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (link && ['http:', 'https:'].includes(link.protocol) && link.origin !== archive.origin) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    }, {capture: true});
  });

  indexButton.addEventListener('click', showArchive);
  dialog.addEventListener('close', () => {
    reader.removeAttribute('src');
    canvas.focus({preventScroll: true});
  });

  return {
    open(x: number, y: number) {
      dialog.showModal();
      const left = (innerWidth - dialog.offsetWidth) / 2;
      const top = (innerHeight - dialog.offsetHeight) / 2;
      dialog.style.transformOrigin = `${x - left}px ${y - top}px`;
      showArchive();
      requireElement('form button', dialog).focus();
    },
  };
}
