type RoomEvent =
  | {event: 'cv_open' | 'reading_view_open'}
  | {event: 'clip_play'; clip: 'snow' | 'skate'};

export function trackRoomEvent(event: RoomEvent) {
  const params = new URLSearchParams({
    ...event,
    locale: location.pathname.startsWith('/ru/') ? 'ru' : 'en',
  });
  // The endpoint accepts events even when the optional analytics binding is absent.
  void fetch('/api/events?' + params, {
    method: 'POST',
    credentials: 'omit',
    keepalive: true,
  }).catch(() => undefined);
}
