import { useState, useEffect, useRef } from 'react';
import { network, meal } from './flows';
import { Orbit, Horizon, useMotion } from './Studies';
import { url, pad } from './content';
import { Arrow, PlaybackIcon } from './common';
export function Demo({ chat }) {
  const [step, go] = useState(0),
    heading = useRef();
  const [role, title, caption, person, detail, message, actions] = (chat ? network : meal)[step];
  function change(n) {
    go(n);
    heading.current.focus({ preventScroll: true });
  }
  return (
    <section
      className={'demo ' + (chat ? 'chat' : 'lunch')}
      aria-label={chat ? 'Message request demo' : 'Meal approval demo'}
    >
      <div className="demobar">
        <span className="mono">{role} view</span>
        <button onClick={() => change(0)}>Reset ↺</button>
      </div>
      <div className="demobody" aria-live="polite">
        <h2 ref={heading} tabIndex="-1">
          {title}
        </h2>
        <p>{caption}</p>
        <div className="device">
          <strong>{person}</strong>
          <small>{detail}</small>
          <p>{message}</p>
          <div>
            {actions.map(([label, next]) => (
              <button key={label} onClick={() => change(next)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <small>Interactive prototype · Sample data</small>
    </section>
  );
}
const studies = [
  [
    'orbital',
    'Orbital Study',
    'What happens when each ellipse turns a little further than the last?',
  ],
  [
    'introduction',
    'Message request',
    'Try both sides of a conversation before the first message is accepted.',
  ],
  ['approval', 'Meal approval', 'See how a budget decision changes checkout for an employee.'],
  [
    'horizon',
    'Ridgelines',
    'Explore how sunlight and depth change a landscape drawn with a WebGL shader.',
  ],
];
export function Lab({ anchor }) {
  const [active, setActive] = useState(0);
  useEffect(
    () =>
      setActive(
        Math.max(
          0,
          studies.findIndex((s) => s[0] === anchor),
        ),
      ),
    [anchor],
  );
  return <Study key={active} active={active} />;
}
function Study({ active }) {
  const [id, name, note] = studies[active],
    isOrbit = !active,
    draw = isOrbit || active === 3;
  const reduced = useMotion();
  const [play, setPlay] = useState(null),
    running = play ?? !reduced;
  const defaults = isOrbit ? [142, 39] : [74, 76];
  const [values, setValues] = useState(defaults),
    [reset, refresh] = useState(0);
  const controls = isOrbit
    ? [
        ['Repetitions', 8, 200],
        ['Rotation', 0, 105],
      ]
    : [
        ['Sun position', 0, 100],
        ['Roughness', 0, 100],
      ];
  return (
    <div className="lab">
      <div className="workspace" aria-label={name}>
        {draw ? (
          <>
            <div className="sketch" key={reset}>
              {isOrbit ? (
                <Orbit count={values[0]} rotation={values[1]} playing={running} />
              ) : (
                <Horizon sun={values[0] / 100} roughness={values[1] / 100} playing={running} />
              )}
            </div>
            <div className="codebar mono">
              <span>
                Study {pad(active + 1)} / {pad(studies.length)}
              </span>
              <span>{isOrbit ? '2D / Geometry' : 'WebGL / Shader'}</span>
            </div>
            <div className="codebar bottom mono">
              <button onClick={() => setPlay(!running)}>
                <PlaybackIcon playing={running} />
                {running ? 'Pause' : 'Play'}
              </button>
              <button
                onClick={() => {
                  setValues(defaults);
                  setPlay(null);
                  refresh((n) => n + 1);
                }}
              >
                Reset
              </button>
            </div>
          </>
        ) : (
          <Demo chat={active === 1} />
        )}
      </div>
      <section className="inspector">
        <h1>Design Lab</h1>
        <p>Unfinished ideas, working prototypes and experiments with code.</p>
        <nav aria-label="Experiments">
          {studies.map(([key, title], i) => (
            <a
              key={key}
              aria-current={i === active ? 'true' : undefined}
              href={url('/design-lab/#' + key)}
            >
              <span className="mono">{pad(i + 1)}</span>
              {title}
              {active === i ? <i className="active" /> : <Arrow />}
            </a>
          ))}
        </nav>
        <p className="note">{note}</p>
        {draw ? (
          controls.map(([label, min, max], i) => (
            <label className="slider" key={label}>
              {label}
              <output>
                {values[i]}
                {isOrbit ? (i ? '°' : '') : '%'}
              </output>
              <input
                type="range"
                min={min}
                max={max}
                value={values[i]}
                style={{ '--level': ((values[i] - min) / (max - min)) * 100 + '%' }}
                onChange={(e) => setValues(values.map((v, k) => (k === i ? +e.target.value : v)))}
              />
            </label>
          ))
        ) : (
          <a
            className="inline"
            href={url('/projects/' + (active === 1 ? 'conference-connect' : 'zomato') + '/')}
          >
            Read case study <Arrow />
          </a>
        )}
      </section>
    </div>
  );
}
