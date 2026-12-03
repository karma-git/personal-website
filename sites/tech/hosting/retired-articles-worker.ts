import retiredPaths from '../retired-articles.json' with {type: 'json'};

interface Environment {
  ASSETS?: {fetch(request: Request): Promise<Response>};
}

const retired = new Set(retiredPaths);

export default {
  async fetch(request: Request, env: Environment) {
    const fetchOrigin = env.ASSETS?.fetch.bind(env.ASSETS) ?? fetch;
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/ru(?=\/)/, '').replace(/\/(?:index\.html)?$/, '');
    if (!retired.has(path) || !['GET', 'HEAD'].includes(request.method)) {
      return fetchOrigin(request);
    }

    // Always read the current retirement page before changing the status.
    const headers = new Headers(request.headers);
    for (const name of ['if-none-match', 'if-modified-since', 'range', 'if-range']) {
      headers.delete(name);
    }
    const pageRequest = new Request(url, {headers});
    const page = await fetchOrigin(pageRequest);
    if (page.status !== 200 || !page.headers.get('content-type')?.includes('text/html')) {
      return request.method === 'HEAD' ? new Response(null, page) : page;
    }
    const html = await page.clone().text();
    if (!html.includes('data-retired-article="true"')) {
      return request.method === 'HEAD' ? new Response(null, page) : page;
    }

    const responseHeaders = new Headers({
      'Content-Type': page.headers.get('content-type') ?? 'text/html',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-cache',
    });
    return new Response(request.method === 'HEAD' ? null : html, {
      status: 410,
      headers: responseHeaders,
    });
  },
};
