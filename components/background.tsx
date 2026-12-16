"use client";
import type { VideoFormat } from "@/lib/model";
import { useEffect, useRef, useState } from "react";
import { loadPlayer, type YouTubePlayer as Player } from "./youtube-api";
export function Background({
  id,
  format,
  onFail,
}: {
  id: string;
  format: VideoFormat;
  onFail: () => void;
}) {
  const node = useRef<HTMLIFrameElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    let current = true,
      player: Player | undefined;
    const failed = () => {
      if (current) onFail();
    };
    const timer = setTimeout(failed, 13000);
    loadPlayer()
      .then((api) => {
        if (!current || !node.current) return;
        player = new api.Player(node.current, {
          events: {
            onReady: ({ target }) => {
              if (current) {
                target.mute();
                target.playVideo();
              }
            },
            onStateChange: ({ data }) => {
              if (current && data === 1) {
                clearTimeout(timer);
                setPlaying(true);
              }
            },
            onError: failed,
            onAutoplayBlocked: failed,
          },
        });
      })
      .catch(failed);
    return () => {
      current = false;
      clearTimeout(timer);
      player?.destroy();
    };
  }, [id, onFail]);
  return (
    <div className="movie-host">
      <iframe
        className="hero-movie"
        data-format={format}
        style={{ opacity: playing ? 1 : 0 }}
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        title="Vídeo de abertura sem som"
        ref={node}
        src={
          "https://www.youtube-nocookie.com/embed/" +
          id +
          "?enablejsapi=1&mute=1&playsinline=1&controls=0&loop=1&playlist=" +
          id +
          "&rel=0&origin=" +
          encodeURIComponent(location.origin)
        }
      />
    </div>
  );
}
