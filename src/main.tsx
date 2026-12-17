import { StrictMode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { catalog } from './catalog';
import type { Listing } from './catalog';
import cinema from './cinema.webp';
import './theme.css';
import './site.css';

const sections = ['Full Directory','Watch Online','Specialty Shelves','Channels & Athletics','Download Libraries','Player Apps','Peer-to-Peer Tools','Peer-to-Peer Catalogs','Living Room','Watchlogs & Ratings','Subtitle Workshop','Viewer Toolkit'];
const features = [['','Any feature'],['uhd','Ultra HD'],['no-popups','No pop-ups or redirects'],['anime','Anime & resources'],['sports','Sports & channels'],['sources','Multi-source players']];
const navigation = [['directory','Explore'],['guide','Field guide'],['faq','FAQ'],['saved','Saved']];
const chapters = [
  ['01','Find a starting point','Start with a section, or search by a name, domain, or feature.'],
  ['02','Narrow the search','Combine a shortcut with a section. Spotlight lists the directory’s featured entries.'],
  ['03','Keep your favorites','Save the services you return to. Your collection stays in this browser.']
];
const questions = [
  ['Does ScreenAtlas host video?', 'ScreenAtlas is a directory. Video and other resources open on their provider’s website.'],
  ['Where are my bookmarks stored?', 'Bookmarks are stored in this browser. Clearing site data removes them.'],
  ['What does Spotlight mean?', 'Spotlight identifies featured listings in the catalog. The toggle works alongside search and filters.'],
];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const readStorage = (key: string, fallback = '') => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};
function writeStorage(key: string, value: string) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
const stagger = (index: number) => ({ '--i': index } as CSSProperties);

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    play: <><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></>,
    search: <><circle cx="10.75" cy="10.75" r="6.25"/><path d="m16 16 4 4"/></>,
    bookmark: <path d="M6 4h12v16l-6-4-6 4z"/>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
    external: <path d="M6 18 18 6M8 6h10v10"/>,
    down: <path d="M12 5v14m-6-6 6 6 6-6"/>,
    spark: <path d="M12 2l1.9 7.1L21 11l-7.1 1.9L12 20l-1.9-7.1L3 11l7.1-1.9Z"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
    moon: <path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>,
    menu: <path d="M4 8h16M4 16h16"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    plus: <path d="M5 12h14M12 5v14"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function pointerPosition(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || reduced()) return;
  const target = event.currentTarget;
  const bounds = target.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  target.style.setProperty('--pointer-x', x + 'px');
  target.style.setProperty('--pointer-y', y + 'px');
  target.style.setProperty('--magnet-x', (x - bounds.width / 2) * .12 + 'px');
  target.style.setProperty('--magnet-y', (y - bounds.height / 2) * .17 + 'px');
}

function Card({ entry, index, saved, onSave }: { entry: Listing; index: number; saved: boolean; onSave: () => void }) {
  const domain = new URL(entry.url).hostname.replace(/^www\./, '');
  return <article className="listing" style={stagger(index % 9)} onPointerMove={pointerPosition}>
    <div className="listing-top">
      <div className={'monogram tone-' + entry.color} aria-hidden="true">{entry.initials}</div>
      <div className="min-w-0"><h3>{entry.name}</h3><p>{domain}</p></div>
      <button className="icon-button bookmark" aria-label={'Save ' + entry.name} aria-pressed={saved} onClick={onSave}>
        <Icon name={saved ? 'check' : 'bookmark'} size={17}/>
      </button>
    </div>
    <div className="listing-body">
      <p>{entry.description ?? entry.topic}</p>
      <ul className="tag-row" aria-label="Listing features">
        {entry.highlight === 'Spotlight' && <li className="spot-tag"><Icon name="spark" size={13}/> Spotlight</li>}
        {entry.tags.map(tag => <li key={tag}>{tag}</li>)}
      </ul>
    </div>
    <div className="listing-foot">
      <span>{entry.access ?? entry.categories[0] ?? 'Discovery tool'}</span>
      <a href={entry.url} target="_blank" rel="noopener noreferrer" aria-label={'Visit site: ' + entry.name + ' (opens a new tab)'}>Visit site <Icon name="external" size={14}/></a>
    </div>
  </article>;
}

const legacyListingIds: Record<string, string> = {
  "daddylive": "daddylive-tv",
  "rive-torrent-indexes": "rive",
  "vysetv-torrent-utilities": "vysetv",
  "seanime": "seanime-torrent-indexes"
};

function Directory({ savedView, bookmarks, onSave, searchRef }: {
  savedView: boolean; bookmarks: string[]; onSave: (id: string) => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(sections[0]);
  const [feature, setFeature] = useState('');
  const [access, setAccess] = useState('');
  const [spotlight, setSpotlight] = useState(false);
  const [limit, setLimit] = useState(12);
  const [cardsReady,setCardsReady] = useState(savedView);
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cardsReady || !resultsRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setCardsReady(true);
    },{rootMargin:'135px'});
    observer.observe(resultsRef.current);
    return () => observer.disconnect();
  },[cardsReady]);
  const savedSet = useMemo(() => new Set(bookmarks), [bookmarks]);
  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return catalog.filter(entry => (!savedView || savedSet.has(entry.id))
      && (category === sections[0] || entry.categories.includes(category))
      && (!feature || entry.shortcuts?.includes(feature))
      && (!access || entry.access === access)
      && (!spotlight || entry.highlight === 'Spotlight')
      && words.every(word => [entry.name,entry.url,entry.topic,entry.description,...entry.categories,...entry.tags].join(' ').toLowerCase().includes(word)));
  }, [query,category,feature,access,spotlight,savedSet,savedView]);
  const reset = () => { setQuery(''); setCategory(sections[0]); setFeature(''); setAccess(''); setSpotlight(false); setLimit(12); searchRef.current?.focus(); };
  const update = <T,>(setter: (value: T) => void, value: T) => { setter(value); setLimit(12); setCardsReady(true); };
  return <section id={savedView ? 'saved-directory' : 'directory'} className={'frame directory reveal' + (savedView ? ' saved-page' : '')} aria-labelledby="directory-title">
    <div className="section-lead">
      <div><p className="kicker"><span/>{savedView ? 'Your collection' : 'The directory'}</p>
      <h2 id="directory-title">{savedView ? 'Saved listings' : 'Explore the catalog.'}</h2></div>
      {!savedView && <p>Search for a service or narrow the catalog by section and feature.</p>}
    </div>
    <div className="console">
      <div className="console-top">
        <label className="searchbox"><Icon name="search"/><span className="sr-only">Search listings</span><input ref={searchRef} type="search" placeholder="Search the catalog…" value={query} onChange={e => update(setQuery,e.target.value)}/><kbd aria-hidden="true">/</kbd></label>
        <button className="control spotlight" aria-pressed={spotlight} onClick={() => update(setSpotlight,!spotlight)}><Icon name="spark" size={17}/> Spotlight only</button>
      </div>
      <label className="section-select"><span>Section</span><select value={category} onChange={e=>update(setCategory,e.target.value)}>{sections.map(value=><option key={value}>{value}</option>)}</select></label>
      <div className="section-tabs" role="group" aria-label="Directory sections">
        {sections.map(value => <button className="chip" aria-pressed={value === category} key={value} onClick={() => update(setCategory,value)}>{value}</button>)}
      </div>
      <div className="filter-row">
        <div className="feature-tabs" role="group" aria-label="Feature shortcuts">
          {features.map(([key,label]) => <button className="chip feature" aria-pressed={key === feature} key={key} onClick={() => update(setFeature,key)}>{label}</button>)}
        </div>
        <label className="access"><span className="sr-only">Access type</span><select value={access} onChange={e => update(setAccess,e.target.value)}><option value="">Any access</option><option>Free</option><option>Free &amp; paid</option><option>Paid</option></select></label>
      </div>
    </div>
    <div className="results-line" ref={resultsRef}><p role="status"><strong>{results.length}</strong> of {savedView ? bookmarks.length : catalog.length} listings</p>
      {limit < results.length && <span>Showing first {limit}</span>}</div>
    {!cardsReady ? <div className="results-reserve" aria-hidden="true"/> : results.length ? <div className="listing-grid" key={category + '|' + feature + '|' + spotlight}>
      {results.slice(0,limit).map((entry,index) => <Card key={entry.id} entry={entry} index={index} saved={savedSet.has(entry.id)} onSave={() => onSave(entry.id)}/>)}
    </div> : <div className="empty" key="empty"><Icon name="search" size={28}/><h3>{savedView && !bookmarks.length ? 'Your collection is empty' : 'No matching listings'}</h3><p>{savedView && !bookmarks.length ? 'Save a listing from the directory to see it here.' : 'Try a different search or clear your filters.'}</p>
      {savedView && !bookmarks.length ? <a className="control" href="#directory">Browse directory</a> : <button className="control" onClick={reset}>Clear filters</button>}</div>}
    {cardsReady && limit < results.length && <button className="control more" onClick={() => setLimit(value => value + 12)}>Load more listings <Icon name="down" size={16}/></button>}
  </section>;
}

function Stats() {
  const ref = useRef<HTMLDListElement>(null);
  const [value,setValue] = useState(reduced() ? 1 : 0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (reduced()) { setValue(1); return; }
      const duration = parseFloat(getComputedStyle(node).getPropertyValue('--slow'));
      const start = performance.now();
      let lastStep = -1;
      const tick = (now: number) => {
        const step = Math.min(8,Math.floor((now-start)/duration*8));
        if (step !== lastStep) {
          lastStep = step;
          setValue(1 - (1-step/8)**3);
        }
        if (step < 8) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <dl ref={ref} className="stats">{[[catalog.length,'Listings'],[sections.length-1,'Sections'],[catalog.filter(x=>x.highlight==='Spotlight').length,'Spotlight picks']].map(([number,label]) =>
    <div key={label}><dt>{label}</dt><dd><span aria-hidden="true">{Math.round(Number(number)*value)}</span><span className="sr-only">{number}</span></dd></div>)}</dl>;
}

function Guide() {
  const [active,setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) if (item.isIntersecting) setActive(Number((item.target as HTMLElement).dataset.chapter));
    }, {rootMargin:'-30% 0px -45% 0px'});
    ref.current?.querySelectorAll('[data-chapter]').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  },[]);
  return <section id="guide" className="guide frame reveal" aria-labelledby="guide-title">
    <div className="section-lead"><div><p className="kicker"><span/>The field guide</p><h2 id="guide-title">Make it yours.</h2></div></div>
    <div className="guide-grid">
      <div className="guide-display" aria-hidden="true">
        <div className="lens-ring lens-outer"/><div className="lens-ring lens-inner"/>
        <div className="guide-readout" key={active}><span>{chapters[active][0]} / 03</span><Icon name={['search','spark','bookmark'][active]} size={54}/><strong>{chapters[active][1]}</strong></div>
      </div>
      <div className="guide-steps" ref={ref}>{chapters.map(([number,title,description],index) => <article className={active===index?'current':''} key={number} data-chapter={index}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div>
  </section>;
}

function FormatStrip() {
  const [paused,setPaused] = useState(false);
  const formats = ['Ultra HD','Film archives','Subtitles','Watchlists','Live channels','Anime','Playback apps'];
  return <div className="format-strip frame reveal" aria-label="Catalog formats">
    <div className={'format-window'+(paused?' paused':'')}>
      <div className="format-track">{[0,1].map(copy=><ul key={copy} aria-hidden={copy===1}>{formats.map(format=><li key={format}><Icon name="spark" size={13}/>{format}</li>)}</ul>)}</div>
    </div>
    <button className="control format-pause" onClick={()=>setPaused(!paused)}>{paused?'Resume strip':'Pause strip'}</button>
  </div>;
}

function Faq() {
  const [active,setActive] = useState<number | null>(null);
  return <section id="faq" className="frame faq reveal" aria-labelledby="faq-title">
    <div><p className="kicker"><span/>FAQ</p><h2 id="faq-title">Good to know.</h2></div>
    <div className="faq-list">{questions.map(([q,a],i) => <article key={q}>
      <h3><button aria-expanded={active===i} aria-controls={'answer-'+i} onClick={() => setActive(active===i ? null : i)}>{q}<Icon name="plus" size={18}/></button></h3>
      <div id={'answer-'+i} className="answer" aria-hidden={active!==i}><div><p>{a}</p></div></div>
    </article>)}</div>
  </section>;
}

function getRoute() { return location.hash === '#saved' ? 'saved' : 'home'; }
function currentTheme() { return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }

function App() {
  const [route,setRoute] = useState(getRoute);
  const [section,setSection] = useState(location.hash.slice(1) || 'home');
  const [theme,setTheme] = useState(() => readStorage('screenatlas-theme') || currentTheme());
  const [bookmarks,setBookmarks] = useState<string[]>(() => {
    try {
      const values: unknown = JSON.parse(readStorage('screenatlas-saved-v1','[]'));
      return Array.isArray(values) ? [...new Set(values.filter((id): id is string => typeof id === 'string')
        .map(id => legacyListingIds[id] ?? id)
        .filter(id => catalog.some(entry => entry.id === id)))] : [];
    } catch { return []; }
  });
  const [intro,setIntro] = useState(() => !readStorage('screenatlas-intro') && !reduced());
  const [notice,setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const brandClicks = useRef(0);
  const timer = useRef<number>(0);

  useLayoutEffect(() => {
    const anchor = document.getElementById(location.hash.slice(1));
    anchor?.scrollIntoView({behavior:'instant'});
  },[]);
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const change = () => { if (!readStorage('screenatlas-theme')) setTheme(currentTheme()); };
    media.addEventListener('change',change);
    return () => media.removeEventListener('change',change);
  },[]);
  useEffect(() => {
    if (!intro) return;
    writeStorage('screenatlas-intro','1');
    const delay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-time'));
    const id = window.setTimeout(() => setIntro(false),delay);
    return () => window.clearTimeout(id);
  },[intro]);

  useEffect(() => {
    const onHash = () => {
      const target = getRoute();
      const id = location.hash.slice(1) || 'home';
      setSection(id);
      if (route === target) return;
      const update = () => {
        flushSync(() => setRoute(target));
        window.scrollTo(0,0);
        document.getElementById(id)?.scrollIntoView({behavior:'instant'});
        document.querySelector<HTMLElement>('main')?.focus({preventScroll:true});
      };
      if (!reduced() && document.startViewTransition) document.startViewTransition(update);
      else update();
    };
    addEventListener('hashchange',onHash);
    return () => removeEventListener('hashchange',onHash);
  },[route]);
  useEffect(() => {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        reveal.unobserve(entry.target);
      }
    },{threshold:.06});
    document.querySelectorAll('.reveal').forEach(node => reveal.observe(node));
    const anchors = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setSection(entry.target.id);
    },{rootMargin:'-18% 0px -62% 0px'});
    document.querySelectorAll('#home,#directory,#guide,#faq').forEach(node => anchors.observe(node));
    return () => { reveal.disconnect(); anchors.disconnect(); };
  },[route]);
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const scroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = scrollY;
        const max = root.scrollHeight - innerHeight;
        root.style.setProperty('--progress', String(max > 0 ? y/max : 0));
        root.toggleAttribute('data-scrolled', y > 24);
        if (!reduced()) root.style.setProperty('--parallax', Math.min(y,innerHeight)*.18+'px');
      });
    };
    const resize = new ResizeObserver(scroll);
    resize.observe(document.body);
    addEventListener('scroll',scroll,{passive:true});
    const key = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable],dialog')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    addEventListener('keydown',key);
    const follow = (e: PointerEvent) => {
      const node = cursor.current;
      if (e.pointerType !== 'mouse' || !node || reduced()) return;
      node.style.transform = 'translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
      const element = e.target as Element;
      node.dataset.state = element.closest('a,button,select') ? 'link' : element.closest('input,textarea,p,h1,h2,h3') ? 'text' : element.closest('[draggable="true"]') ? 'drag' : 'default';
    };
    addEventListener('pointermove',follow,{passive:true});
    return () => {
      resize.disconnect(); cancelAnimationFrame(frame);
      removeEventListener('scroll',scroll);
      removeEventListener('keydown',key);
      removeEventListener('pointermove',follow);
      clearTimeout(timer.current);
    };
  },[]);

  function notify(text: string, error = false) {
    clearTimeout(timer.current);
    setNotice({text,error});
    timer.current = window.setTimeout(() => setNotice(null), parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--notice-time')));
  }
  function save(id: string) {
    const had = bookmarks.includes(id);
    const values = had ? bookmarks.filter(value=>value!==id) : [...bookmarks,id];
    setBookmarks(values);
    const stored = writeStorage('screenatlas-saved-v1',JSON.stringify(values));
    notify(stored ? had ? 'Removed from Saved' : 'Added to Saved' : 'Saved for this visit. Browser storage is unavailable.',!stored);
  }
  function toggleTheme() {
    const next = theme==='dark' ? 'light' : 'dark';
    setTheme(next);
    writeStorage('screenatlas-theme',next);
  }
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="header">
      <div className="frame header-inner">
        <a className="wordmark" href="#home" onClick={() => { brandClicks.current += 1; if (brandClicks.current===5) { notify('You found the projection booth.'); brandClicks.current=0; } }}><span className="brand-mark"><Icon name="play" size={21}/></span>Screen<span>Atlas</span></a>
        <nav className="desktop-nav" aria-label="Primary">{navigation.map(([id,label])=><a key={id} href={'#'+id} aria-current={(route==='saved'?id==='saved':section===id) ? 'location' : undefined}>{label}{id==='saved' && bookmarks.length>0 && <span className="nav-count">{bookmarks.length}</span>}</a>)}</nav>
        <div className="header-actions"><button className="icon-button" aria-label={'Use '+(theme==='dark'?'light':'dark')+' theme'} onClick={toggleTheme}><Icon name={theme==='dark'?'sun':'moon'}/></button>
        <button className="icon-button mobile-open" aria-label="Open menu" aria-haspopup="dialog" onClick={()=>menuRef.current?.showModal()}><Icon name="menu"/></button></div>
      </div>
      <div className="progress" aria-hidden="true"/>
    </header>
    <dialog ref={menuRef} className="mobile-menu" aria-label="Navigation" onClick={e=>{ if(e.target===e.currentTarget) menuRef.current?.close(); }}>
      <div className="mobile-menu-body">
        <button className="icon-button menu-close" aria-label="Close menu" onClick={()=>menuRef.current?.close()}><Icon name="close"/></button>
        <nav aria-label="Mobile">{navigation.map(([id,label],index)=><a key={id} href={'#'+id} style={stagger(index)} onClick={()=>menuRef.current?.close()}>{label}<Icon name="external"/></a>)}</nav>
      </div>
    </dialog>
    <main id="main" tabIndex={-1} className="route" key={route}>
      {route==='home' && <>
        <section id="home" className="hero" aria-labelledby="hero-title">
          <img className="hero-photo" src={cinema} width="1200" height="800" alt="" fetchPriority="high"/>
          <div className="hero-scrim"/><div className="hero-glow"/>
          <div className="frame hero-content">
            <p className="kicker" style={stagger(0)}><span/>Streaming directory</p>
            <h1 id="hero-title"><span style={stagger(1)}>Find your next</span><span style={stagger(2)}>favorite watch.</span></h1>
            <p className="hero-copy" style={stagger(3)}>Explore streaming sites, film archives, live channels, and the tools that help you find what to watch.</p>
            <div className="hero-actions" style={stagger(4)}><a className="primary" href="#directory" onPointerMove={pointerPosition} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--magnet-x');e.currentTarget.style.removeProperty('--magnet-y');}}>Explore directory <Icon name="arrow"/></a><a className="scroll-cue" href="#directory" aria-label="Scroll to the directory"><Icon name="down" size={18}/></a></div>
          </div>
        </section>
        <div className="stat-strip"><div className="frame"><Stats/></div></div>
      </>}
      <Directory key={route} savedView={route==='saved'} bookmarks={bookmarks} onSave={save} searchRef={searchRef}/>
      {route==='home' && <><Guide/><FormatStrip/><Faq/></>}
    </main>
    <footer className="footer"><div className="frame footer-inner"><a className="wordmark" href="#home"><span className="brand-mark"><Icon name="play" size={19}/></span>Screen<span>Atlas</span></a><div className="credits"><span>Site by Mujtaba Ali Misri</span><a href="https://www.instagram.com/mjmisricodes/">Instagram @mjmisricodes</a><a href="https://github.com/mujtabamisri">GitHub @mujtabamisri</a><a href="https://fmhy-video-vault.vercel.app/">Catalog source</a></div></div></footer>
    <div className="notice-region" role="status">{notice&&<div className={'notice '+(notice.error?'notice-error':'')} key={notice.text}><Icon name={notice.error?'close':'check'} size={17}/>{notice.text}</div>}</div>
    {intro&&<div className="intro-mark" aria-hidden="true"><Icon name="play" size={25}/>ScreenAtlas</div>}
    <div className="cursor" ref={cursor} aria-hidden="true"><span/></div>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
