type RoomEvent =
  | {event: 'cv_open' | 'reading_view_open'}
  | {event: 'clip_play'; clip: 'snow' | 'skate'};

export function trackRoomEvent(event: RoomEvent) {
  const params = new URLSearchParams({
    ...event,
    locale: location.pathname.startsWith('/ru/') ? 'ru' : 'en',
  });
  // Room controls keep working when the Analytics Engine binding is unavailable.
  void fetch('/api/events?' + params, {
    method: 'POST',
    credentials: 'omit',
    keepalive: true,
  }).catch(() => undefined);
}
