import Image from "next/image";
import Link from "next/link";
import { POSTS, type Video } from "@/lib/content";
import { duration, longDate } from "@/lib/dates";

/** Cards link to YouTube. Where we've written an article from the video, that is linked too. */
export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <ul className="vids">
      {videos.map((v) => {
        const post = POSTS.find((p) => p.videos[0] === v.id);
        return (
          <li key={v.id}>
            <a className="vid" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">
              <div className="vid-pic">
                <Image src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" width={480} height={360} loading="lazy" unoptimized />
                {v.durationSeconds ? <span className="vid-len">{duration(v.durationSeconds)}</span> : null}
              </div>
              <h3>{v.title}</h3>
            </a>
            <p className="small">{v.published && longDate(v.published)}{post && <>. <Link href={`/blog/${post.slug}`}>Read the article</Link></>}</p>
          </li>
        );
      })}
    </ul>
  );
}
