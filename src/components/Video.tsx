"use client";
import Image from "next/image";
import { useState } from "react";

/** Shows the thumbnail first. YouTube's player only loads when someone presses play. */
export function Player({ id, title, caption }: { id: string; title: string; caption?: string }) {
  const [on, setOn] = useState(false);
  return (
    <figure>
      <div className="player">
        {on ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${title}`}>
            <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" width={480} height={360} unoptimized />
            <span className="player-go">Play video</span>
          </button>
        )}
      </div>
      {caption && <figcaption className="small">{caption}</figcaption>}
    </figure>
  );
}
