interface EventContext {
  request: Request;
  env: {
    SITE_EVENTS?: {
      writeDataPoint(point: {indexes: string[]; blobs: string[]; doubles: number[]}): void;
    };
  };
}

export function onRequest({request, env}: EventContext): Response {
  if (request.method !== 'POST') {
    return new Response(null, {status: 405, headers: {Allow: 'POST'}});
  }

  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin) {
    return new Response(null, {status: 403});
  }

  const event = url.searchParams.get('event');
  const locale = url.searchParams.get('locale');
  const clip = url.searchParams.get('clip');
  const validEvent = event === 'clip_play'
    ? clip === 'snow' || clip === 'skate'
    : (event === 'cv_open' || event === 'reading_view_open') && clip === null;

  if (!event || !validEvent || (locale !== 'en' && locale !== 'ru')) {
    return new Response(null, {status: 400});
  }

  if (!env.SITE_EVENTS) {
    return new Response(null, {status: 503});
  }

  env.SITE_EVENTS.writeDataPoint({
    indexes: [event],
    blobs: [locale, clip ?? ''],
    doubles: [1],
  });
  return new Response(null, {status: 204});
}
