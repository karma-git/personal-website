import {requireElement} from './dom.js';
import {profile, roles} from './employment.js';

export function phoneBrowser(russian: boolean) {
  const panel = requireElement('#phone-browser');
  const content = requireElement('#browser-content');
  const home = requireElement('#phone-home');
  const backButton = requireElement('#browser-back');
  const external = requireElement<HTMLAnchorElement>('#browser-external');
  let active: HTMLAnchorElement | null = null;
  let request: AbortController | undefined;

  function close() {
    request?.abort();
    content.replaceChildren();
    panel.hidden = true;
    home.hidden = false;
    active = null;
  }

  function back() {
    if (!active) return false;
    const app = active;
    close();
    app.focus();
    return true;
  }

  function paragraph(text: string) {
    const line = document.createElement('p');
    line.textContent = text;
    content.append(line);
  }

  async function showRepos(signal: AbortSignal) {
    try {
      const response = await fetch('https://api.github.com/users/karma-git/repos?sort=updated&per_page=5', {signal});
      if (!response.ok) throw new Error();
      const repos = await response.json() as {name: string; description: string | null}[];
      if (signal.aborted) return;
      for (const repo of repos) paragraph([repo.name, repo.description].filter(Boolean).join(' — '));
    } catch {
      if (!signal.aborted) paragraph(russian ? 'Не удалось загрузить репозитории.' : 'Repositories are unavailable.');
    }
  }

  for (const app of home.querySelectorAll<HTMLAnchorElement>('a')) {
    app.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      active = app;
      const url = new URL(app.href);
      const title = app.textContent?.trim() || url.hostname;
      requireElement('#browser-title').textContent = title;
      requireElement('#browser-domain').textContent = url.hostname.replace(/^www\./, '');
      const handle = url.pathname.split('/').filter(Boolean).filter(part => part !== 'videos').pop() || '';
      requireElement('#browser-handle').textContent = handle.startsWith('@') ? handle : '@' + handle;
      external.href = app.href;
      external.textContent = russian ? 'Открыть на сайте ↗' : 'Open on website ↗';
      home.hidden = true;
      panel.hidden = false;
      backButton.focus();
      let embed = app.dataset.embed;
      if (url.hostname === 'www.twitch.tv' && content.clientWidth >= 400) {
        embed = 'https://player.twitch.tv/?channel=' + handle + '&autoplay=false&parent=' + encodeURIComponent(location.hostname);
      }
      if (embed) {
        const frame = document.createElement('iframe');
        frame.title = title;
        frame.allowFullscreen = true;
        frame.src = embed;
        content.append(frame);
      } else if (url.hostname === 'github.com') {
        request = new AbortController();
        void showRepos(request.signal);
      } else if (url.hostname === 'www.linkedin.com') {
        paragraph('Andrew Horbach · ' + profile.location);
        for (const job of roles) paragraph(job.role + ' · ' + job.company + ' (' + job.dates + ')');
      } else if (url.hostname === 't.me') {
        paragraph(russian ? 'Личный контакт · Andrew Horbach' : 'Personal contact · Andrew Horbach');
      } else {
        paragraph(russian ? 'Для просмотра трансляции открой Twitch.' : 'Open Twitch to watch the stream.');
      }
    });
  }
  backButton.onclick = back;
  return {back, close};
}
