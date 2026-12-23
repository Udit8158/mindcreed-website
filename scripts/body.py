import json, html, os
SP=os.path.dirname(os.path.abspath(__file__))
OUT=os.path.join(os.path.dirname(SP),'index.html')
d=json.load(open(f'{SP}/packed.json'))
C,B,T,R=d['C'],d['B'],d['T'],d['R']
def find(cn,br='CSE'):
    for r in R:
        if C[r[0]]==cn and B[r[1]]==br: return r
    return None
def fm(n): return f'{n:,}'
e=html.escape

# ---------- derived headline figures ----------
both=[r for r in R if r[4]]
tightened=sum(1 for r in both if r[3]<r[4])
pct=round(100*tightened/len(both))
VACANT_TOTAL=16855; VACANT_COLLEGES=151; HIST_ROWS=3051

# ---------- ticker ----------
tick=[r for r in R if r[4] and r[3]<60000][:26]
tk=[]
for r in tick:
    dl=r[3]-r[4]; cls='down' if dl<0 else 'up'; sign='▼' if dl<0 else '▲'
    tk.append(f'<span class="tk"><b class="c">{e(C[r[0]])}</b><span class="b">{e(B[r[1]])}</span>'
              f'<span class="r">{fm(r[3])}</span><span class="d {cls}">{sign}{fm(abs(dl))}</span></span>')
ticker=''.join(tk)

# ---------- movers ----------
mv=sorted(both,key=lambda r:(r[3]-r[4]))
SCALE=90000
def mvrow(r):
    dl=r[3]-r[4]; w=max(10,min(100,round(100*abs(dl)/SCALE)))
    return (f'<div class="mv"><div class="mv-top"><b>{e(C[r[0]])}</b>'
            f'<span class="br">{e(B[r[1]])}</span></div>'
            f'<div class="mv-nums"><span class="from">{fm(r[4])}</span>'
            f'<span class="ar">&rarr;</span><span class="to">{fm(r[3])}</span>'
            f'<span class="dl">{"-" if dl<0 else "+"}{fm(abs(dl))}</span></div>'
            f'<div class="mv-bar"><i style="width:{w}%"></i></div></div>')
harder=''.join(mvrow(r) for r in mv[:6])
easier=''.join(mvrow(r) for r in reversed(mv[-6:]))

# ---------- college files ----------
FILES=[('RV College of Engineering','1lviYlNhDwA','Honest review, by students who go there','34:11'),
 ('MS Ramaiah Institute of Technology','-esG-11obb0','Review + management-quota fees','—'),
 ('BMS College of Engineering','2nEDA0lQWsU','Honest review + management quota','—'),
 ('JSS Science & Technology University','C-Ci-kTMzDw','Student review, Mysuru campus','—'),
 ('Dayananda Sagar College of Engineering','PGdpsQnSyOA','Compared against SIT and JSSSTU','—'),
 ('RV Institute of Technology & Management','d00UuOLUQxg','Detailed review — should you avoid it?','—'),
 ('CMR Institute of Technology','hiGfMtEz_-A','Compared against RNSIT and New Horizon','—'),
 ('RNS Institute of Technology','DkqrUG0pWII','Compared against NMIT Bangalore','—')]
fl=[]
for cn,vid,blurb,dur in FILES:
    r=find(cn)
    if not r: print('MISSING',cn); continue
    dl=r[3]-r[4]; cls='down' if dl<0 else 'up'; sign='▼' if dl<0 else '▲'
    delta=f'<span class="dl {cls}">{sign}{fm(abs(dl))}</span>' if r[4] else ''
    fl.append(f'''<a class="file rv" href="https://www.youtube.com/watch?v={vid}" target="_blank" rel="noopener">
 <div class="file-thumb"><img loading="lazy" src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="MindCreed review of {e(cn)}">
  <span class="file-play"><svg viewBox="0 0 9 11"><path d="M0 0l9 5.5L0 11z"/></svg>Watch the review</span></div>
 <div class="file-body"><div class="file-nm">{e(cn)}</div>
  <div class="file-loc">{e(T[r[2]])} · {e(blurb)}</div>
  <div class="file-stats">
   <div class="file-st a"><b>{fm(r[3])}{delta}</b><span>CSE closing rank · R4 2026</span></div>
   <div class="file-st b"><b>{fm(r[4]) if r[4] else '—'}</b><span>same branch · R4 2025</span></div>
  </div></div></a>''')
files=''.join(fl)

# ---------- videos ----------
VIDS=[('1lviYlNhDwA','RVCE Honest Review by Students — real experiences and insights','47K','2 years ago'),
 ('3QtiuLZha3k','COMEDK Round 4 Result OUT — the cutoffs in 2026','7K','1 month ago'),
 ('oBGIXqgiPg0','COMEDK Round 4 vacant seats: the numbers will shock you','6.4K','1 month ago'),
 ('JA6gBibfkBo','COMEDK Round 4 — last chance: college and branch options','4.2K','1 month ago'),
 ('28V1ttZmdbw','Management quota 2026: direct admission in Bangalore','1.8K','4 months ago'),
 ('_S6kuPA05-g','Everything you need to know about IIIT Hyderabad and UGEE','706','3 weeks ago')]
vids=''.join(f'''<a class="vid rv" href="https://www.youtube.com/watch?v={v}" target="_blank" rel="noopener">
 <div class="vid-th"><img loading="lazy" src="https://i.ytimg.com/vi/{v}/hqdefault.jpg" alt="">
  <span class="vid-v">{vw} views</span></div>
 <div class="vid-t">{e(t)}</div><div class="vid-m">{ag}</div></a>''' for v,t,vw,ag in VIDS)

rv=find('RV College of Engineering'); ms=find('MS Ramaiah Institute of Technology')

body=f'''<body>
<script>document.documentElement.classList.add('js')</script>
<header class="mast">
 <div class="wrap mast-in">
  <a class="logo" href="#top"><span class="logo-mk">M</span><span class="logo-wd">Mind<i>Creed</i></span></a>
  <button class="burger" aria-label="Menu" aria-expanded="false" id="burger"><span></span><span></span><span></span></button>
  <nav class="mast-nav" id="nav">
   <a href="#rank">Your rank</a><a href="#data">The 2026 data</a><a href="#rule">How we source it</a>
   <a href="#files">College files</a><a href="#work">How we work</a>
  </nav>
  <a class="mast-cta" href="#book">Book a free call</a>
 </div>
</header>

<main id="top">
<!-- ============ HERO + RANK READER ============ -->
<section class="hero" id="rank">
 <div class="wrap hero-grid">
  <div>
   <div class="eyebrow">COMEDK 2026 · Round 4 · official allotment</div>
   <h1 class="hero-h1">We publish the<br>numbers colleges<br><em>won't.</em></h1>
   <p class="hero-deck">Every closing rank below comes out of the <b>official COMEDK Round&nbsp;4 allotment</b> — {len(R)} college-and-branch combinations, checked against last year, nothing rounded and nothing guessed.</p>
   <p class="hero-deck" style="margin-top:14px">Put your rank in. See exactly where you stand before anyone asks you for money.</p>
   <div class="hero-acts">
    <a class="btn primary" href="#book">Book a free call <span class="arw">→</span></a>
    <a class="btn ghost" href="#rule">How we source it</a>
   </div>
   <div class="hero-foot">
    <div><b>11,100</b><span>subscribers</span></div>
    <div><b>264</b><span>videos published</span></div>
    <div><b>2023–26</b><span>cutoffs tracked</span></div>
    <div><b>{fm(HIST_ROWS)}</b><span>closing ranks on file</span></div>
   </div>
  </div>

  <div class="reader">
   <div class="reader-top"><span class="dot"></span>Rank reader<span class="src">COMEDK 2026 · Round 4 allotment</span></div>
   <div class="reader-body">
    <label class="reader-label" for="rankIn">Your COMEDK 2026 rank</label>
    <div class="reader-input">
     <input id="rankIn" type="number" inputmode="numeric" min="1" max="200000" placeholder="48500" value="48500" aria-describedby="verdict">
     <span class="reader-unit">General<br>rank</span>
    </div>
    <div class="preset">
     <button type="button" data-r="2000">2,000</button><button type="button" data-r="10000">10,000</button>
     <button type="button" data-r="25000">25,000</button><button type="button" data-r="48500">48,500</button>
     <button type="button" data-r="80000">80,000</button><button type="button" data-r="110000">110,000</button>
    </div>

    <div class="axis">
     <div class="axis-track"><span class="axis-fill" id="axFill"></span><span class="axis-pin" id="axPin" data-r=""></span></div>
     <div class="axis-ticks"><span>0</span><span>30k</span><span>60k</span><span>90k</span><span>120k+</span></div>
    </div>

    <div class="verdict" id="verdict" aria-live="polite">
     <b id="vNum">—</b><span id="vTxt"></span>
    </div>

    <div class="res-head">Closest you'd have cleared<span class="n" id="clearN"></span></div>
    <div class="res-list" id="clearList"></div>

    <div class="res-head">Just out of reach<span class="n" id="missN"></span></div>
    <div class="res-list" id="missList"></div>

    <div class="reader-note"><span class="tag official">Official</span>
     <span>Closing ranks are the last rank allotted in Round&nbsp;4 of COMEDK 2026 general merit. Round&nbsp;4 is the final round — a seat you missed here may still open in management quota, which is a separate process at a separate fee.</span></div>

    <div class="reader-cta">
     <a class="btn primary" href="#book">Talk through your list <span class="arw">→</span></a>
     <small>Free, 20 minutes, no obligation.</small>
    </div>
   </div>
  </div>
 </div>

 <div class="ticker" aria-hidden="true">
  <div class="ticker-rail">{ticker}{ticker}</div>
 </div>
</section>

<!-- ============ THE 2026 LEDGER ============ -->
<section id="data">
 <div class="wrap">
  <div class="eyebrow">What the 2026 allotment actually says</div>
  <h2 class="sec-title">2026 did not behave <em>like 2025.</em></h2>
  <p class="sec-deck">We pulled both years' Round&nbsp;4 allotments and lined them up branch by branch. <b>Three out of four branches got harder.</b> If you were working off last year's ranks, you were working off the wrong number.</p>

  <div class="ledger rv">
   <div class="lg"><span class="lg-fig">{len(R)}</span><span class="lg-lab">college-and-branch combinations in the Round&nbsp;4 allotment</span><span class="lg-src">{len(set(r[0] for r in R))} colleges · {len(set(r[1] for r in R))} branches<br><span class="tag official">Official</span></span></div>
   <div class="lg"><span class="lg-fig">{pct}%</span><span class="lg-lab">of branches closed <em style="font-style:normal;color:var(--steel)">harder</em> than they did in 2025</span><span class="lg-src">{tightened} of {len(both)} branches that ran in both years<br><span class="tag official">Official</span></span></div>
   <div class="lg"><span class="lg-fig">{fm(VACANT_TOTAL)}</span><span class="lg-lab">seats still sitting empty when Round&nbsp;4 closed</span><span class="lg-src">across {VACANT_COLLEGES} colleges · the reason management quota exists<br><span class="tag official">Official</span></span></div>
   <div class="lg"><span class="lg-fig">{fm(HIST_ROWS)}</span><span class="lg-lab">closing ranks on file, 2023 through 2026</span><span class="lg-src">every round, every college, kept for trend work<br><span class="tag official">Official</span></span></div>
  </div>
 </div>
</section>

<!-- ============ MOVERS ============ -->
<section class="tight">
 <div class="wrap">
  <div class="eyebrow">The biggest swings, 2025 → 2026</div>
  <h2 class="sec-title">Where the ground <em>moved</em> under you.</h2>
  <p class="sec-deck">The same branch at the same college, one year apart. A rank that was comfortable in 2025 was nowhere near enough in 2026 — and a handful went the other way.</p>
  <div class="legend">
   <span><i style="background:var(--steel)"></i>Closed <b>harder</b> — the rank you needed fell</span>
   <span><i style="background:var(--crimson)"></i>Closed <b>easier</b> — the rank you needed rose</span>
  </div>

  <div class="movers">
   <div class="mv-col harder rv"><h3>Got harder<em>2025 rank → 2026 rank</em></h3>{harder}</div>
   <div class="mv-col easier rv"><h3>Got easier<em>2025 rank → 2026 rank</em></h3>{easier}</div>
  </div>
 </div>
</section>

<!-- ============ THE SOURCE RULE ============ -->
<section class="rule-band" id="rule">
 <div class="wrap">
  <div class="eyebrow">The rule we work to</div>
  <h2 class="sec-title">Every number carries <em>its source.</em></h2>
  <p class="sec-deck">Most admission advice is one undifferentiated pile of numbers — a real cutoff sitting next to a brochure's "highest package" as if they were the same kind of fact. <b>They are not.</b> So we label all three, in the videos and on this site, and you decide how much weight each one deserves.</p>

  <div class="rules rv">
   <div class="rl"><span class="rl-tag">Official</span>
    <h3>Published by the body that decides</h3>
    <p>COMEDK allotment PDFs, KEA bulletins, NIRF filings, a college's own published fee table. If it is in a document the institution is accountable for, it is official.</p>
    <div class="ex"><b>Example</b>RVCE closed CSE at rank {fm(rv[3])} in Round&nbsp;4, 2026. That is in the allotment PDF, and you can open it yourself.</div></div>

   <div class="rl"><span class="rl-tag">Reported</span>
    <h3>Real, but nobody is accountable for it</h3>
    <p>Figures from aggregator sites, press coverage, or a college's marketing that never appear in any filing. We use them when there is nothing better — and we say so.</p>
    <div class="ex"><b>Example</b>An "average package" that appears in a brochure but in no NIRF submission. We print it tagged, never as fact.</div></div>

   <div class="rl"><span class="rl-tag">Claim</span>
    <h3>Someone's assertion, and nothing more</h3>
    <p>"100% placement." "Ranked #1." "Guaranteed seat." We will still show you the claim — and then show you what is missing behind it.</p>
    <div class="ex"><b>Example</b>A college advertising 100% placement while filing no placement data with NIRF at all. Both halves matter.</div></div>
  </div>
 </div>
</section>

<!-- ============ COLLEGE FILES ============ -->
<section id="files">
 <div class="wrap">
  <div class="eyebrow">College files</div>
  <h2 class="sec-title">The cutoff, and then <em>the students.</em></h2>
  <p class="sec-deck">A closing rank tells you whether you can get in. It tells you nothing about whether you should. So each file pairs the official number with a long-form review recorded with people who actually study there — <b>no college pays to appear, and none of them get to approve the edit.</b></p>
  <div class="files">{files}</div>
 </div>
</section>

<!-- ============ CHANNEL ============ -->
<section class="tight">
 <div class="wrap">
  <div class="ch-head">
   <div>
    <div class="eyebrow">Where the research gets published first</div>
    <h2 class="sec-title" style="max-width:14ch">Everything here <em>started</em> on YouTube.</h2>
   </div>
   <div class="ch-stats">
    <div><b>11,100</b><span>subscribers</span></div>
    <div><b>264</b><span>videos</span></div>
    <div><b>47,000</b><span>views · top review</span></div>
   </div>
  </div>
  <div class="vids">{vids}</div>
  <div style="margin-top:34px"><a class="btn ghost" href="https://www.youtube.com/@mindcreed23" target="_blank" rel="noopener">All 264 videos on the channel <span class="arw">→</span></a></div>
 </div>
</section>

<!-- ============ HOW WE WORK ============ -->
<section id="work">
 <div class="wrap">
  <div class="eyebrow">How the counselling actually works</div>
  <h2 class="sec-title">We start with <em>your rank</em>, not our list.</h2>
  <p class="sec-deck">Counselling is the part we charge for. Here is exactly what happens, and — just as importantly — what we will not do.</p>

  <div class="work-grid">
   <div class="steps rv">
    <div class="step"><span class="step-n">1</span><div><h3>We read your actual position</h3>
     <p>Your rank, category, home state and budget against the real closing ranks from this year and the three before it. Twenty minutes, free, and you owe us nothing afterwards.</p></div></div>
    <div class="step"><span class="step-n">2</span><div><h3>You get a written shortlist</h3>
     <p>Colleges split into likely, borderline and out of reach — with the number behind each call, so you can check our work instead of trusting it.</p></div></div>
    <div class="step"><span class="step-n">3</span><div><h3>We tell you which route is cheaper</h3>
     <p>Another counselling round, a different branch, or management quota. These cost wildly different amounts and we will tell you plainly when waiting is the better financial decision.</p></div></div>
    <div class="step"><span class="step-n">4</span><div><h3>We handle the paperwork and the deadlines</h3>
     <p>Option entry, documents, fee timelines, the follow-ups with college admission offices. The admission decision stays with the college and the authorities — always.</p></div></div>
   </div>

   <div class="wont rv">
    <h3>What we won't do</h3>
    <p class="int">Four promises other consultants make that we will not. If any of these matter to you, we are the wrong firm — and that is a fine outcome for both of us.</p>
    <ul>
     <li><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>
      <div><b>Guarantee you a seat.</b><span>Nobody can. Seats are allotted by COMEDK, KEA and the colleges — not by us, and not by anyone charging you to say otherwise.</span></div></li>
     <li><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>
      <div><b>Push you toward whoever pays us most.</b><span>No college sponsors a review on the channel and none has editorial say. If a college is a bad fit for your rank, we will say so on camera.</span></div></li>
     <li><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>
      <div><b>Quote a fee we cannot show you in writing.</b><span>Management-quota fees are set by the college. You get the college's own number, and you pay the college directly.</span></div></li>
     <li><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>
      <div><b>Rush you with a fake deadline.</b><span>Real deadlines come from COMEDK and KEA, and we will send you the circular they came from.</span></div></li>
    </ul>
   </div>
  </div>
 </div>
</section>

<!-- ============ BOOK ============ -->
<section class="book" id="book">
 <div class="wrap book-grid">
  <div>
   <div class="eyebrow">Book a free counselling call</div>
   <h2 class="sec-title">Bring your rank. <em>We'll bring the data.</em></h2>
   <p class="sec-deck">Twenty minutes with someone who has the 2023–2026 closing ranks open in front of them. You will leave the call with a shortlist whether or not you ever become a client.</p>
   <div class="book-assure">
    <div><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
     <div><b>Free, and genuinely free</b><span>No card, no deposit, no "registration fee" to book.</span></div></div>
    <div><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
     <div><b>You get the shortlist either way</b><span>Written up and sent to you after the call, client or not.</span></div></div>
    <div><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
     <div><b>One follow-up, then we stop</b><span>We will not call you eleven times. Your number is never sold or passed to a college.</span></div></div>
   </div>
  </div>

  <form class="form" id="bookForm" novalidate>
   <div class="form-inner">
    <div class="form-row">
     <div class="fld"><label for="fN">Student name</label><input id="fN" name="name" required placeholder="Full name"></div>
     <div class="fld"><label for="fP">Phone</label><input id="fP" name="phone" type="tel" required placeholder="10-digit mobile"></div>
    </div>
    <div class="form-row">
     <div class="fld"><label for="fE">Exam</label><select id="fE" name="exam">
      <option>COMEDK 2026</option><option>KCET 2026</option><option>JEE Main 2026</option>
      <option>Class 12 marks only</option><option>Haven't taken one yet</option></select></div>
     <div class="fld"><label for="fR">Rank or score</label><input id="fR" name="rank" placeholder="e.g. 48500"></div>
    </div>
    <div class="form-row">
     <div class="fld"><label for="fB">Branch you want</label><select id="fB" name="branch">
      <option>CSE</option><option>ISE</option><option>ECE</option><option>AI &amp; ML</option>
      <option>CSE (Data Science)</option><option>EEE</option><option>Mechanical</option>
      <option>Civil</option><option>Still deciding</option></select></div>
     <div class="fld"><label for="fC">Preferred city</label><select id="fC" name="city">
      <option>Bengaluru</option><option>Mysuru</option><option>Mangaluru</option>
      <option>Anywhere in Karnataka</option><option>Outside Karnataka</option></select></div>
    </div>
    <button class="btn primary" type="submit">Request the call <span class="arw">→</span></button>
    <p class="form-note">We reply within one working day. Your number is used for this call and nothing else.</p>
   </div>
   <div class="form-ok" id="formOk" role="status">
    <svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <b>Request noted</b>
    <p>This is a design prototype, so nothing was actually sent. Wire this form to your CRM or inbox and it is ready to go.</p>
   </div>
  </form>
 </div>
</section>
</main>

<footer>
 <div class="wrap">
  <div class="ft-grid">
   <div class="ft-brand">
    <a class="logo" href="#top"><span class="logo-mk">M</span><span class="logo-wd">Mind<i>Creed</i></span></a>
    <p>Engineering admission guidance built on published data. Bengaluru, Karnataka.</p>
   </div>
   <div class="ft-col"><h4>The data</h4>
    <a href="#rank">Rank reader</a><a href="#data">COMEDK 2026 analysis</a>
    <a href="#rule">How we source numbers</a><a href="#files">College files</a></div>
   <div class="ft-col"><h4>Counselling</h4>
    <a href="#work">How we work</a><a href="#work">What we won't do</a><a href="#book">Book a free call</a></div>
   <div class="ft-col"><h4>Elsewhere</h4>
    <a href="https://www.youtube.com/@mindcreed23" target="_blank" rel="noopener">YouTube channel</a>
    <a href="#book">Contact</a></div>
  </div>

  <div class="disc"><b>Disclaimer</b>
   MindCreed is an independent educational consultancy. It has no official affiliation with, or endorsement from, any college, university or government admission body. Admission decisions rest solely with the institutions and the regulatory authorities. Closing ranks shown on this page are taken from the official COMEDK 2026 and 2025 Round&nbsp;4 allotment documents and are reproduced for reference; always verify against the source document before acting on them.</div>

  <div class="ft-base">
   <span>© 2026 MindCreed</span>
   <span>Closing-rank data: COMEDK Round 4 allotment, 2025 &amp; 2026</span>
  </div>
 </div>
</footer>
'''
# Replace the generated body and the embedded data in place, so re-running is safe.
# The <head> above and the rank-reader JS below are hand-written and left alone.
page=open(OUT).read()
HEAD='</head>\n'; DATA='<script>\nconst DATA='
assert page.count(HEAD)==1 and page.count(DATA)==1, 'index.html seams not found'
head,rest=page.split(HEAD); _,tail=rest.split(DATA)
tail=tail[tail.index('\n'):]
packed=open(f'{SP}/packed.json').read()
open(OUT,'w').write(head+HEAD+body.strip('\n')+'\n'+DATA+packed+';'+tail)
print(f'body replaced · {len(R)} rows · {pct}% tightened · {tightened}/{len(both)}')
print('RVCE CSE', rv[3], 'MSRIT CSE', ms[3])
