import {jobSections, roles} from './employment.js';
import {companyArt} from './company-art.js';

export function cvTerminal(canvas) {
  const dialog = document.querySelector('#cv-terminal');
  const body = dialog.querySelector('.terminal-body');
  const list = dialog.querySelector('#terminal-list');
  const periods = dialog.querySelector('#terminal-periods');
  const detail = dialog.querySelector('#terminal-detail');
  const company = dialog.querySelector('#terminal-company');
  const brand = dialog.querySelector('#terminal-company-brand');
  const industry = dialog.querySelector('#terminal-company-industry');
  const website = dialog.querySelector('#terminal-company-website');
  const art = dialog.querySelector('#terminal-company-art');
  const summary = dialog.querySelector('#terminal-summary');
  let selected;

  for (const job of roles) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const name = document.createElement('span');
    const dates = document.createElement('span');
    const role = document.createElement('small');
    name.textContent = job.company;
    dates.textContent = job.dates;
    role.textContent = job.role;
    button.append(name, dates, role);
    row.append(button);
    periods.append(row);

    button.addEventListener('click', () => {
      selected = button;
      dialog.querySelector('#terminal-job-command').textContent = 'cv show ' + job.company;
      company.textContent = job.role + ' · ' + job.company;
      dialog.querySelector('#terminal-meta').textContent = job.dates + ' · ' + job.location;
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
      const sections = jobSections(job);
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

  dialog.querySelector('#terminal-back').addEventListener('click', () => {
    showList();
    selected.focus();
  });
  dialog.addEventListener('close', () => canvas.focus({preventScroll: true}));

  return {
    open(x, y) {
      showList();
      dialog.showModal();
      const left = (innerWidth - dialog.offsetWidth) / 2;
      const top = (innerHeight - dialog.offsetHeight) / 2;
      dialog.style.transformOrigin = `${x - left}px ${y - top}px`;
      periods.querySelector('button').focus();
    },
  };
}
