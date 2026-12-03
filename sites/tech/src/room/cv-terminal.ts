import {trackRoomEvent} from './analytics.js';
import {requireElement} from './dom.js';
import {jobSections, roles, russianRoles} from './employment.js';
import {companyArt} from './company-art.js';

export function cvTerminal(canvas: HTMLCanvasElement) {
  const dialog = requireElement<HTMLDialogElement>('#cv-terminal');
  const body = requireElement('.terminal-body', dialog);
  const list = requireElement('#terminal-list', dialog);
  const periods = requireElement('#terminal-periods', dialog);
  const detail = requireElement('#terminal-detail', dialog);
  const company = requireElement('#terminal-company', dialog);
  const brand = requireElement('#terminal-company-brand', dialog);
  const industry = requireElement('#terminal-company-industry', dialog);
  const website = requireElement<HTMLAnchorElement>('#terminal-company-website', dialog);
  const art = requireElement('#terminal-company-art', dialog);
  const summary = requireElement('#terminal-summary', dialog);
  let selected: HTMLButtonElement | undefined;

  const isRussian = location.pathname.startsWith('/ru/');
  for (const job of isRussian ? russianRoles : roles) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const name = document.createElement('span');
    const dates = document.createElement('span');
    const role = document.createElement('small');
    name.textContent = job.company;
    dates.textContent = job.dates;
    const roleLabel = [job.role, job.employmentType].filter(Boolean).join(' · ');
    role.textContent = roleLabel;
    button.append(name, dates, role);
    row.append(button);
    periods.append(row);

    button.addEventListener('click', () => {
      selected = button;
      requireElement('#terminal-job-command', dialog).textContent = 'cv show ' + job.company;
      company.textContent = roleLabel + ' · ' + job.company;
      requireElement('#terminal-meta', dialog).textContent = [job.dates, job.duration, job.location].filter(Boolean).join(' · ');
      const logo = companyArt[job.company];
      brand.hidden = !logo;
      if (logo) {
        art.textContent = logo.lines.join('\n');
        art.style.color = logo.color;
        industry.textContent = logo.industry;
        website.href = logo.website;
        website.textContent = new URL(logo.website).hostname.replace(/^www\./, '') + ' ↗';
        website.setAttribute('aria-label', job.company + ' official website (opens in a new tab)');
      }
      const sections = jobSections(job, isRussian);
      summary.textContent = sections.length ? '' : job.details;
      for (const section of sections) {
        const heading = document.createElement('h5');
        heading.textContent = section.title;
        const items = document.createElement('ul');
        for (const value of section.items) {
          const item = document.createElement('li');
          item.textContent = value;
          items.append(item);
        }
        summary.append(heading, items);
      }
      list.hidden = true;
      detail.hidden = false;
      body.scrollTop = 0;
      company.focus({preventScroll: true});
    });
  }

  function showList() {
    list.hidden = false;
    detail.hidden = true;
    body.scrollTop = 0;
  }

  requireElement('#terminal-back', dialog).addEventListener('click', () => {
    showList();
    selected?.focus();
  });
  dialog.addEventListener('close', () => canvas.focus({preventScroll: true}));

  return {
    open(x: number, y: number) {
      showList();
      dialog.showModal();
      trackRoomEvent({event: 'cv_open'});
      const left = (innerWidth - dialog.offsetWidth) / 2;
      const top = (innerHeight - dialog.offsetHeight) / 2;
      dialog.style.transformOrigin = `${x - left}px ${y - top}px`;
      requireElement('button', periods).focus();
    },
  };
}
