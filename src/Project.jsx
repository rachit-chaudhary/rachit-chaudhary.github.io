import { useEffect, useState, useRef } from 'react';
import { asset, cases, pathOf, url, pad } from './content';
import { Copy, Arrow, PlaybackIcon } from './common';
import { Demo } from './Lab';
import stories from './stories.json';
import { useMotion } from './Studies';
function Film() {
  const ref = useRef(),
    [playing, set] = useState(false),
    [elapsed, tick] = useState(0),
    reduce = useMotion();
  useEffect(() => {
    const video = ref.current;
    if (reduce) video.pause();
    else video.play().catch(() => {});
  }, [reduce]);
  function toggle() {
    const v = ref.current;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }
  return (
    <div className="film">
      <video
        ref={ref}
        muted
        loop
        playsInline
        poster={asset('makear-frame.png')}
        onClick={toggle}
        onPlay={() => set(true)}
        onPause={() => set(false)}
        onTimeUpdate={(e) => tick(e.target.currentTime)}
        src={asset('makear-tour.mp4')}
        aria-label="MakeAR’s scroll-responsive WebGL scene"
      />
      <div className="filmbar">
        <button aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
          <PlaybackIcon playing={playing} />
        </button>
        <input
          aria-label="Video position"
          type="range"
          min="0"
          max="5"
          step=".01"
          value={elapsed}
          style={{ '--level': elapsed * 20 + '%' }}
          onChange={(e) => {
            ref.current.currentTime = +e.target.value;
            tick(+e.target.value);
          }}
        />
        <span className="mono">00:{pad(Math.floor(elapsed))} / 00:05</span>
      </div>
    </div>
  );
}
function Preview({ file, alt, caption }) {
  const ref = useRef(),
    [zoom, set] = useState(false);
  return (
    <figure id={file === 'heatmaps.png' ? 'heatmaps' : undefined}>
      <button
        className="enlarge"
        aria-label={'Enlarge ' + alt}
        onClick={() => ref.current.showModal()}
      >
        <img loading="lazy" src={asset(file)} alt={alt} />
        <Arrow />
      </button>
      <figcaption>{caption}</figcaption>
      <dialog
        ref={ref}
        className="lightbox"
        aria-label={alt}
        onClose={() => set(false)}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <button className="dismiss" onClick={() => ref.current.close()}>
          Close ×
        </button>
        <button
          aria-label={zoom ? 'Fit image' : 'Zoom in'}
          className={zoom ? 'zoom' : 'fit'}
          onClick={() => set(!zoom)}
        >
          <img loading="lazy" src={asset(file)} alt={alt} />
        </button>
      </dialog>
    </figure>
  );
}
export function Project({ slug }) {
  const i = cases.findIndex((item) => item.slug === slug),
    next = cases[(i + 1) % cases.length],
    entry = cases[i],
    { blocks, source } = stories[slug];
  const make = slug === 'makear',
    demo = ['conference-connect', 'zomato'].includes(slug);
  const toNext = (
    <a className="inline" href={url(pathOf(next.slug))}>
      Next · {next.name} <Arrow angle={0} />
    </a>
  );
  return (
    <article className="case">
      <div className="casebar">
        <a className="inline" href={url('/')}>
          <Arrow angle={180} /> All projects
        </a>
        <span className="mono">
          {pad(i + 1)} / {pad(cases.length)}
        </span>
        {toNext}
      </div>
      <div className="spread">
        <div className="feature">
          {make ? (
            <Film />
          ) : demo ? (
            <Demo chat={slug === 'conference-connect'} />
          ) : (
            <Preview {...blocks[0]} />
          )}
        </div>
        <div className="aside">
          <h1 className={entry.name.length > 12 ? 'long' : ''}>{entry.name}</h1>
          <p className="mono">{entry.type}</p>
          <h2>{entry.title}</h2>
          <p>{entry.intro}</p>
          <dl>
            <dt>My role</dt>
            <dd>{entry.role}</dd>
            {make ? (
              <>
                <dt>Average engagement time</dt>
                <dd className="result">
                  29s <Arrow angle={0} /> 1m 38s
                </dd>
              </>
            ) : (
              <>
                <dt>Project</dt>
                <dd>{entry.status}</dd>
              </>
            )}
          </dl>
        </div>
      </div>
      <div className="divider">
        <button onClick={() => document.getElementById('story').scrollIntoView()}>
          {make ? 'Behind the redesign' : 'Read the case study'} <Arrow angle={90} />
        </button>
        {make && (
          <button onClick={() => document.getElementById('heatmaps').scrollIntoView()}>
            View heatmaps <Arrow />
          </button>
        )}
        <Copy label="project link" value={'https://rachitchaudhary.com' + pathOf(slug)} />
      </div>
      <div id="story" className="story">
        {blocks.map((block, j) =>
          block.file ? (
            slug === 'colorbar' && j === 0 ? null : (
              <Preview key={j} {...block} />
            )
          ) : (
            <div className="prose" key={j}>
              {block.paragraphs.map(([Tag, text], k) => (
                <Tag key={k}>{text}</Tag>
              ))}
            </div>
          ),
        )}
      </div>
      <div className="divider">
        {source ? (
          <a href={source} target="_blank" rel="noopener">
            Full study on Notion <Arrow />
          </a>
        ) : (
          <a href={url('/design-lab/#introduction')}>
            Design Lab <Arrow />
          </a>
        )}
        {toNext}
      </div>
    </article>
  );
}
