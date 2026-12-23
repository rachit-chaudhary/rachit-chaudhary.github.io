import { gsap } from 'gsap';
import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { work, url, pathOf, asset, photos, samples } from './content';
import { Horizon, Orbit, useMotion } from './Studies';
import { Arrow } from './common';
const categories = [
  'All',
  'Product',
  'Creative tech',
  ...(photos.length ? ['Photography'] : []),
  'Experiments',
];
const options = () => (innerWidth < 640 ? [1, 2] : innerWidth < 960 ? [1, 2, 3] : [2, 3, 4]);
const get = (k) => {
  try {
    return sessionStorage.getItem(k);
  } catch {}
};
const save = (k, v) => {
  try {
    sessionStorage.setItem(k, v);
  } catch {}
};
function VideoCover({ thumbnail, reduce }) {
  const video = useRef(null);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const node = video.current;
    if (reduce || !node) return;
    let disposed = false,
      visible = true;
    const update = () => {
      if (!visible || document.hidden) {
        node.pause();
        return;
      }
      node.muted = true;
      node.play().catch((error) => {
        if (!disposed && error.name !== 'AbortError') setBlocked(true);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      node.pause();
    };
  }, [reduce, blocked]);
  const poster = asset(thumbnail.poster);
  return reduce || blocked ? (
    <img className="frame" src={poster} alt="" />
  ) : (
    <video
      ref={video}
      poster={poster}
      src={asset(thumbnail.video)}
      aria-hidden="true"
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      onError={() => setBlocked(true)}
    />
  );
}
function Artwork({ entry, hover, reduce }) {
  const { slug, thumbnail } = entry;
  if (thumbnail) return <VideoCover thumbnail={thumbnail} reduce={reduce} />;
  switch (slug) {
    case 'conference-connect':
      return <img src={asset(samples ? 'badges' : 'connect.svg')} alt="" />;
    case 'light':
      return <img src={asset('stairs')} alt="" />;
    case 'horizon':
      return <Horizon playing={hover} />;
    case 'zomato':
      return <img className="order" src={asset('request.png')} alt="" />;
    case 'orbital':
      return <Orbit playing={hover} />;
  }
}
function Tile({ entry, reduce }) {
  const [hover, set] = useState(false);
  const cover = useRef();
  useLayoutEffect(() => {
    const picture = cover.current.querySelector('img:not(.order):not(.frame)');
    if (!picture) return;
    const tween = gsap.to(picture, {
      scale: hover && !reduce ? 1.026 : 1,
      duration: reduce ? 0 : 0.23,
      ease: 'power2.out',
      overwrite: true,
    });
    return () => tween.kill();
  }, [hover, reduce]);
  const { slug, name, role, tag, link } = entry;
  return (
    <a
      data-slug={slug}
      href={url(link || pathOf(slug))}
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onClick={() => {
        save('last-work', slug);
        save('work-top', window.scrollY);
      }}
    >
      <div ref={cover} className={'cover ' + slug}>
        <Artwork entry={entry} reduce={reduce} hover={hover && !reduce} />
      </div>
      <div className="caption">
        <strong>{name}</strong>
        <span>{tag}</span>
        <span className="meta">{role}</span>
      </div>
    </a>
  );
}
export function Gallery() {
  const [filter, setFilter] = useState('All'),
    [choices, setChoices] = useState([2, 3, 4]),
    [cols, setCols] = useState(3);
  const [ready, start] = useState(false),
    reduced = useMotion();
  const visible = work.filter((e) => filter === 'All' || e.category === filter);
  useEffect(() => {
    const size = () => {
      const list = options(),
        n = Number(get('columns' + list.join('')));
      setChoices(list);
      setCols(list.includes(n) ? n : list[1]);
    };
    size();
    window.addEventListener('resize', size);
    const prev = get('filter');
    if (categories.includes(prev)) setFilter(prev);
    start(true);
    return () => window.removeEventListener('resize', size);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const last = get('last-work');
    if (!last) return;
    const target = document.querySelector(
      '[data-slug="' + work.find((x) => x.slug === last)?.slug + '"]',
    );
    if (target) {
      target.focus({ preventScroll: true });
      scrollTo(0, +get('work-top'));
      if (
        target.getBoundingClientRect().bottom < 75 ||
        target.getBoundingClientRect().top > innerHeight
      )
        target.scrollIntoView({ block: 'center' });
    }
    save('last-work', '');
  }, [ready]);
  function filterBy(cat) {
    save('filter', cat);
    setFilter(cat);
  }
  function resize(n) {
    const tiles = [...document.querySelectorAll('[data-slug]')],
      first = tiles.find((el) => el.getBoundingClientRect().bottom > 85);
    const y = first?.getBoundingClientRect().top;
    setCols(n);
    save('columns' + choices.join(''), n);
    if (first && scrollY > 70)
      requestAnimationFrame(() => window.scrollBy(0, first.getBoundingClientRect().top - y));
  }
  return (
    <section id="work" className={'work ' + (ready ? 'ready' : '')}>
      <h1 className="sr">Selected work by Rachit Chaudhary</h1>
      <div className="tools">
        <nav aria-label="Categories">
          {categories.map((cat) => (
            <button aria-pressed={filter === cat} onClick={() => filterBy(cat)} key={cat}>
              {cat}
            </button>
          ))}
        </nav>
        <select aria-label="Category" value={filter} onChange={(e) => filterBy(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All work' : c}
            </option>
          ))}
        </select>
        <span aria-live="polite">
          {visible.length} project{visible.length === 1 ? '' : 's'}
        </span>
        <div className="density">
          {choices.map((n) => (
            <button
              key={n}
              aria-label={n + ' column' + (n === 1 ? '' : 's')}
              aria-pressed={cols === n}
              onClick={() => resize(n)}
            >
              <span style={{ gridTemplateColumns: 'repeat(' + n + ',1fr)' }}>
                {Array.from({ length: n * n }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="gallery" style={{ '--cols': cols }}>
        {visible.map((entry) => (
          <Tile key={entry.slug} entry={entry} reduce={reduced} />
        ))}
      </div>
    </section>
  );
}
export function Album() {
  const [n, go] = useState(0);
  return (
    <article className="album">
      <h1>Light, Interrupted</h1>
      <p>Layout preview · AI-generated placeholders for a photography album</p>
      <figure>
        <img src={asset(photos[n].file)} alt={photos[n].alt} />
        <figcaption>
          <button
            aria-label="Previous photograph"
            onClick={() => go((n + photos.length - 1) % photos.length)}
          >
            <Arrow angle={180} />
          </button>
          {n + 1} / {photos.length}　{photos[n].name}
          <button aria-label="Next photograph" onClick={() => go((n + 1) % photos.length)}>
            <Arrow angle={0} />
          </button>
        </figcaption>
      </figure>
      <a href={url('/')}>Back to work</a>
    </article>
  );
}
