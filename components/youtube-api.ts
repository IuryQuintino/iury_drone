export type YouTubePlayer = {
  mute: () => void;
  playVideo: () => void;
  destroy: () => void;
};
type Api = {
  Player: new (
    el: HTMLIFrameElement,
    opts: {
      events: {
        onReady?: (event: { target: YouTubePlayer }) => void;
        onStateChange: (event: { data: number }) => void;
        onError: (event: { data: number }) => void;
        onAutoplayBlocked?: () => void;
      };
    },
  ) => YouTubePlayer;
};
declare global {
  interface Window {
    YT?: Api;
    onYouTubeIframeAPIReady?: () => void;
  }
}
let loading: Promise<Api> | undefined;
export function loadPlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!loading)
    loading = new Promise<Api>((resolve, reject) => {
      const script = document.createElement("script");
      window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        loading = undefined;
        reject(Error("Player indisponível"));
      };
      document.head.appendChild(script);
    });
  return loading;
}
