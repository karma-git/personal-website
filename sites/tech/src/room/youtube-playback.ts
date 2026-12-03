interface YouTubeApi {
  Player: new (
    iframe: HTMLIFrameElement,
    options: {events: {onStateChange(event: {data: number}): void}},
  ) => {destroy(): void};
  PlayerState: {PLAYING: number};
}

interface YouTubeWindow extends Window {
  YT?: YouTubeApi;
  onYouTubeIframeAPIReady?: () => void;
}

const youtubeWindow: YouTubeWindow = window;
let apiReady: Promise<YouTubeApi> | undefined;

function loadYouTubeApi() {
  if (youtubeWindow.YT?.Player) return Promise.resolve(youtubeWindow.YT);

  apiReady ??= new Promise<YouTubeApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    youtubeWindow.onYouTubeIframeAPIReady = () => {
      if (youtubeWindow.YT?.Player) resolve(youtubeWindow.YT);
      else reject(new Error('YouTube player API unavailable'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Unable to load the YouTube player API'));
    };
    document.head.append(script);
  }).catch(error => {
    apiReady = undefined;
    throw error;
  });
  return apiReady;
}

export function onFirstYouTubePlay(iframe: HTMLIFrameElement, onPlay: () => void) {
  let player: InstanceType<YouTubeApi['Player']> | undefined;
  let counted = false;
  void loadYouTubeApi().then(api => {
    if (!iframe.isConnected) return;
    player = new api.Player(iframe, {
      events: {
        onStateChange({data}) {
          if (!counted && iframe.isConnected && data === api.PlayerState.PLAYING) {
            counted = true;
            onPlay();
          }
        },
      },
    });
  }).catch(() => undefined);
  return () => player?.destroy();
}
