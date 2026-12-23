import { useState, useEffect } from 'react';
import { url, email, pages, pad, photos, asset, samples } from './content';
import { Header, Footer, Arrow, Email, Resume, Linked } from './common';
import { Gallery, Album } from './Gallery';
import { Project } from './Project';
import { Lab } from './Lab';
import { Horizon, Orbit } from './Studies';
import Experience from './Experience';
const archive = [
  ['portrait.webp', 'At work', 'Rachit Chaudhary at his laptop'],
  ...(photos.length
    ? [['stairs', 'Architecture · Sample', 'Sample black-and-white street photograph']]
    : []),
  ['sketches.png', 'Early Colorbar sketches', 'Sketches for a browser-based AR experience'],
  [
    samples ? 'makear' : 'makear-frame.png',
    samples ? 'MakeAR · Cover study' : 'MakeAR',
    'The WebGL scene',
  ],
];
function About() {
  const [i, show] = useState(0),
    current = archive[i];
  return (
    <>
      <div className="bio">
        <figure>
          <img
            className={'portrait ' + (i ? 'detail' : '')}
            alt={current[2]}
            src={asset(current[0])}
          />
          <figcaption>
            <span className="mono">
              {pad(i + 1)} / {pad(archive.length)}
            </span>
            <span aria-live="polite">{current[1]}</span>
            <button
              aria-label="Previous memory"
              onClick={() => show((i + archive.length - 1) % archive.length)}
            >
              <Arrow angle={180} />
            </button>
            <button aria-label="Next memory" onClick={() => show((i + 1) % archive.length)}>
              <Arrow angle={0} />
            </button>
          </figcaption>
          <div className="strip">
            {archive.map(([file, label], n) => (
              <button key={file} aria-label={label} aria-pressed={i === n} onClick={() => show(n)}>
                <img alt="" src={asset(file)} />
              </button>
            ))}
          </div>
        </figure>
        <div className="bio-text">
          <p className="mono">Product Designer　|　UX Designer　|　Design Engineer</p>
          <h1>
            Computers came first.
            <br />
            Then a camera.
          </h1>
          <p>
            At school, I was learning Photoshop, PHP and JavaScript when a photographer asked me to
            work with him. Soon I was building websites and making music visualisers in After
            Effects.
          </p>
          <p>
            These days, I design and build digital products. I still hike before sunrise, give every
            file a proper name and keep absolutely nothing on my desktop.
          </p>
          <div className="divider">
            <a href={url('/about/#experience')}>
              Experience <Arrow angle={90} />
            </a>
            <Resume />
          </div>
        </div>
      </div>
      <Experience />
    </>
  );
}
function Contact() {
  const [n, show] = useState(0);
  const scenes = [
    ...(photos.length
      ? [<img className="mountain-photo" alt="Sample mountain panorama" src={asset('dawn')} />]
      : []),
    <Horizon />,
    <Orbit />,
  ];
  return (
    <section className="contact">
      <div className="panorama">
        {scenes[n]}
        <div className="scene-nav">
          <span className="mono">
            {pad(n + 1)} / {pad(scenes.length)} {photos.length > 0 && !n ? ' · Sample image' : ''}
          </span>
          <button
            aria-label="Previous scene"
            onClick={() => show((n + scenes.length - 1) % scenes.length)}
          >
            <Arrow angle={180} />
          </button>
          <button aria-label="Next scene" onClick={() => show((n + 1) % scenes.length)}>
            <Arrow angle={0} />
          </button>
        </div>
      </div>
      <h1>
        <a href={'mailto:' + email}>
          What are you working on? <Arrow angle={45} />
        </a>
      </h1>
      <div className="methods">
        <div>
          <span className="mono">Email</span>
          <Email />
        </div>
        <div>
          <span className="mono">Social</span>
          <Linked />
        </div>
        <div>
          <span className="mono">Based in</span>New Delhi, India
        </div>
      </div>
    </section>
  );
}
export function App({ route, anchor }) {
  const project = route.startsWith('/projects/'),
    contact = route === '/contact/',
    slug = route.split('/')[2];
  useEffect(() => {
    if (anchor && route != '/design-lab/') document.getElementById(anchor)?.scrollIntoView();
  }, [route, anchor]);
  return (
    <>
      <Header route={route} section={project ? 'Work' : route !== '/' ? pages[route][0] : ''} />
      <main id="main" tabIndex="-1">
        {route === '/' ? (
          <Gallery />
        ) : contact ? (
          <Contact />
        ) : route === '/about/' ? (
          <About />
        ) : route === '/design-lab/' ? (
          <Lab anchor={anchor} />
        ) : photos.length && slug === 'light' ? (
          <Album />
        ) : (
          <Project slug={slug} />
        )}
      </main>
      <Footer contact={contact} />
    </>
  );
}
