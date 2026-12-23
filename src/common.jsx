import { gsap } from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { asset, email, linked, pdf, review, url, pad, photos } from './content';
import { Wave, Orbit, Horizon, useMotion } from './Studies';
export function PlaybackIcon({ playing }) {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
      <path d={playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M3 1.5L14 8 3 14.5Z'} />
    </svg>
  );
}
export function Arrow({ angle = -45 }) {
  return (
    <svg
      aria-hidden="true"
      className="arrow"
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
    >
      <path d="M2 12H21M13 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="1.65" />
    </svg>
  );
}
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    // Some browsers restrict the async clipboard in a file opened from disk.
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.value = value;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    (
      previous?.closest('dialog[open]') ||
      document.querySelector('dialog[open]') ||
      document.body
    ).append(field);
    try {
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      previous?.focus({ preventScroll: true });
    }
  }
}
export function Copy({ value = email, label = 'email', full = false }) {
  const [done, set] = useState(0);
  const notice = useRef();
  useLayoutEffect(() => {
    if (!done) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const feedback = gsap
      .timeline({ onComplete: () => set(0) })
      .fromTo(
        notice.current,
        { opacity: 0, y: reduced ? 0 : 4 },
        { opacity: 1, y: 0, duration: reduced ? 0 : 0.14, ease: 'power2.out' },
      )
      .to(notice.current, { opacity: 0, duration: reduced ? 0 : 0.14 }, 2.2);
    return () => feedback.revert();
  }, [done]);
  return (
    <button
      className={'copy ' + (full ? 'full ' : '') + (done ? 'success' : '')}
      aria-label={done ? 'Copied' : 'Copy ' + label}
      title={done ? 'Copied' : 'Copy ' + label}
      onClick={async () => {
        if (await copyText(value)) set((n) => n + 1);
        else window.prompt('Copy ' + label, value);
      }}
    >
      {full && value}
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path d={done ? 'M2 10L8 16L18 4' : 'M7 14H2V1H13V5M7 6H18V19H7Z'} />
      </svg>
      <span ref={notice} role="status" aria-live="polite" aria-atomic="true">
        {done ? 'Copied' : ''}
      </span>
    </button>
  );
}
export function Email() {
  return (
    <span className="email">
      <a href={'mailto:' + email}>{email}</a>
      <Copy />
    </span>
  );
}
export function Resume() {
  return (
    <a className="inline" href={review ? asset(pdf) : '/' + pdf} download={pdf}>
      Résumé <Arrow />
    </a>
  );
}
export function Linked() {
  return (
    <a className="inline" target="_blank" rel="noopener" href={linked}>
      LinkedIn <Arrow />
    </a>
  );
}
export function Footer({ contact = false }) {
  return (
    <footer id="contact">
      {!contact && (
        <>
          <Email />
          <Linked />
          <Resume />
        </>
      )}
      <small>© Rachit Chaudhary {new Date().getFullYear()}</small>
      {contact && (
        <a className="inline" href={url('/')}>
          Back to work <Arrow angle={0} />
        </a>
      )}
    </footer>
  );
}
const time = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});
function Clock({ large }) {
  const [stamp, set] = useState('');
  useEffect(() => {
    const tick = () => set(time.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const [h, m, s] = stamp.split(/[:\s]/).map(Number);
  const digits = stamp ? stamp.slice(0, 5) + ' ' + stamp.slice(-2) : '--:--';
  return (
    <div className={large ? 'clock big' : 'clock'}>
      {large && (
        <svg viewBox="-65 -65 130 130" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              transform={'rotate(' + i * 6 + ')'}
              d={i % 5 ? 'M0 -59v1.5' : 'M0 -60v8'}
              stroke={i % 5 ? '#888' : 'white'}
              strokeWidth="1.4"
            />
          ))}
          {stamp &&
            [h * 30 + m * 0.5, m * 6, s * 6].map((angle, i) => (
              <path
                key={i}
                d={'M0 5V-' + [31, 47, 52][i]}
                transform={'rotate(' + angle + ')'}
                stroke={i === 2 ? 'var(--blue)' : 'white'}
                strokeWidth={[3, 2, 1.25][i]}
              />
            ))}
          <circle r="3" fill="var(--blue)" />
        </svg>
      )}
      <span>
        <span className="city">{large ? 'New Delhi' : 'New Delhi, India'}</span>
        <i />
        {digits}
        <span className="zone"> IST</span>
      </span>
    </div>
  );
}
const media = [
  photos.length
    ? ['Photography · Sample', <img alt="Sample sunrise" src={asset('dawn')} />]
    : ['Ridgelines', <Horizon />],
  ['Sketchbook', <img alt="Colorbar planning sketches" src={asset('sketches.png')} />],
  ['Generative study', <Orbit />],
];
function Reel() {
  const reduced = useMotion(),
    [index, set] = useState(0),
    [auto, toggle] = useState(true);
  const playing = auto && !reduced;
  const strip = useRef(),
    direction = useRef(1),
    previous = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const timer = gsap.delayedCall(5.2, () => {
      direction.current = 1;
      set((n) => (n + 1) % media.length);
    });
    return () => timer.kill();
  }, [playing, index]);
  useLayoutEffect(() => {
    const slides = strip.current.querySelectorAll('.slide');
    const old = previous.current;
    previous.current = index;
    gsap.set(slides, { visibility: 'hidden' });
    const active = slides[index];
    gsap.set(active, { visibility: 'visible', yPercent: 0 });
    if (reduced || old === index) return;
    const out = slides[old];
    const dir = direction.current;
    const move = gsap
      .timeline({
        defaults: { duration: 0.4, ease: 'power3.inOut' },
        onComplete: () => gsap.set(out, { visibility: 'hidden' }),
      })
      .fromTo(out, { visibility: 'visible', yPercent: 0 }, { yPercent: -100 * dir }, 0)
      .fromTo(active, { yPercent: 100 * dir }, { yPercent: 0 }, 0);
    return () => move.kill();
  }, [index, reduced]);
  const change = (dir) => {
    toggle(false);
    direction.current = dir;
    set((index + dir + media.length) % media.length);
  };
  return (
    <section className="reel" ref={strip} aria-label="Studio highlights">
      {media.map(([label, scene], i) => (
        <div key={label} className="slide" aria-hidden={i !== index}>
          {scene}
        </div>
      ))}
      <div className="reelbar">
        <span className="mono">{pad(index + 1)} / 03</span>
        <strong>{media[index][0]}</strong>
        <button aria-label="Previous slide" onClick={() => change(-1)}>
          ⌃
        </button>
        <button aria-label="Next slide" onClick={() => change(1)}>
          ⌄
        </button>
        {!reduced && (
          <button
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => toggle(!auto)}
          >
            <PlaybackIcon playing={playing} />
          </button>
        )}
      </div>
    </section>
  );
}
export function Header({ route, section }) {
  const dialog = useRef(),
    closeButton = useRef(),
    [open, setOpen] = useState(false),
    [small, setSmall] = useState(false);
  const reduced = useMotion(),
    motion = useRef(),
    closing = useRef(false),
    head = useRef(),
    wasCompact = useRef(false);
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!open || reduced) return;
    const enter = gsap.context(() => {
      motion.current = gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(
          el,
          { '--shade': 0, clipPath: 'inset(0 0 100% 0)' },
          { '--shade': 1, clipPath: 'inset(0 0 0% 0)', duration: 0.4 },
        )
        .from('.bar .toggle i', { scaleX: 0, transformOrigin: 'right center', duration: 0.2 }, 0.03)
        .from(
          '.reel,.extra,.copy.full',
          { opacity: 0, y: -15, duration: 0.29, stagger: 0.035 },
          0.07,
        )
        .from('.menu-grid nav a', { opacity: 0, y: -12, duration: 0.26, stagger: 0.035 }, 0.08);
    }, el);
    return () => {
      enter.revert();
      motion.current = null;
    };
  }, [open, reduced]);
  const close = (event) => {
    const link = event?.currentTarget?.closest('a');
    if (link && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    const el = dialog.current;
    if (!el?.open) return;
    if (link) event.preventDefault();
    if (closing.current) return;
    closing.current = true;
    const finish = () => {
      el.close();
      setOpen(false);
      closing.current = false;
      if (link) window.location.assign(link.href);
    };
    if (reduced || !motion.current || motion.current.progress() === 0) {
      finish();
      return;
    }
    motion.current.eventCallback('onReverseComplete', finish).timeScale(1.8).reverse();
  };
  useEffect(() => {
    const update = () => setSmall(window.scrollY > 50);
    const quit = () => {
      closing.current = false;
      dialog.current?.close();
      setOpen(false);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pagehide', quit);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('pagehide', quit);
    };
  }, []);
  useLayoutEffect(() => {
    if (wasCompact.current === small) return;
    wasCompact.current = small;
    if (reduced) return;
    const tween = gsap.fromTo(
      head.current,
      { y: small ? 7 : -7 },
      { y: 0, duration: 0.18, ease: 'power2.out', clearProps: 'transform' },
    );
    return () => tween.revert();
  }, [small, reduced]);
  const name = (
    <a className="brand" onClick={close} href={url('/')}>
      Rachit Chaudhary
    </a>
  );
  const links = [
    ['Work', '/'],
    ['About', '/about/'],
    ['Design Lab', '/design-lab/'],
    ['Contact', '/contact/'],
  ];
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('main').focus();
        }}
      >
        Skip to content
      </a>
      <header ref={head} className={small ? 'compact' : ''}>
        {name}
        {section && <span className="crumb">{section}</span>}
        <Clock />
        <button
          className="toggle"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => {
            closing.current = false;
            setOpen(true);
            dialog.current.showModal();
            closeButton.current.focus();
          }}
        >
          <span>Menu</span>
          <i />
        </button>
      </header>
      <dialog
        className="menu"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          if (!dialog.current?.open) setOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        aria-label="Site navigation"
      >
        <div className="drawer">
          <div className="bar">
            {name}
            <button className="toggle" ref={closeButton} onClick={close}>
              Close
              <i />
            </button>
          </div>
          {open && (
            <div className="menu-grid">
              <nav>
                {links.map(([title, path]) => (
                  <a
                    key={path}
                    onClick={close}
                    href={url(path)}
                    aria-current={route === path ? 'page' : undefined}
                  >
                    {title}
                    {route === path ? (
                      <i className="active" />
                    ) : (
                      <Arrow angle={title === 'Contact' ? 45 : -45} />
                    )}
                  </a>
                ))}
              </nav>
              <Reel />
              <div className="extra">
                <a className="wave" href={url('/design-lab/')} onClick={close}>
                  <Wave />
                  <span>
                    Design Lab <Arrow />
                  </span>
                </a>
                <Clock large />
                <div className="roles">
                  Product Designer
                  <br />
                  UX Designer
                  <br />
                  Design Engineer
                  <Resume />
                </div>
              </div>
              <Copy full />
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
