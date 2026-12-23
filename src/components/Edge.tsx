import { BUSINESS } from "@/config/site";
import { INTERVIEWED, PODCASTS } from "@/lib/content";

const hours = Math.floor(PODCASTS.reduce((sum, v) => sum + (v.durationSeconds ?? 0), 0) / 3600);

/**
 * Why a family should talk to us. The college names, the count and the hours come from
 * content/videos.json, so they stay true as interviews are added. The years come from BUSINESS.
 */
export function Edge() {
  return (
    <section className="section wash" aria-labelledby="edge-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="edge-h">Where we have an edge</h2>
          <p>Anyone can read you a cutoff. We&apos;ve also asked students what it&apos;s like once you&apos;re in.</p>
        </div>
        <div className="split">
          <dl className="facts">
            {BUSINESS.experience && <div>
              <dt>{BUSINESS.experience}</dt>
              <dd>That&apos;s how long we&apos;ve worked with students and with private engineering colleges across Karnataka. The question you&apos;re stuck on is probably one we&apos;ve talked through before.</dd>
            </div>}
            <div>
              <dt>{INTERVIEWED.length} colleges</dt>
              <dd>We&apos;ve sat down with students from each of them, for more than {hours} hours on camera. We ask how placements went in their branch, and what the attendance, hostel and fees are really like.</dd>
            </div>
          </dl>
          <div>
            <h3>Pick a college and hear from its student</h3>
            <ul className="wall">
              {INTERVIEWED.map((c) => (
                <li key={c.name}><a href={`https://www.youtube.com/watch?v=${c.video}`} target="_blank" rel="noopener">{c.name}<span className="sr"> student interview on YouTube</span></a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="actions"><a href="#callback" className="btn">Ask us about a college</a></div>
      </div>
    </section>
  );
}
