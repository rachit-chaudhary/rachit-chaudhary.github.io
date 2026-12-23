import { gsap } from 'gsap';
import { useEffect, useRef, useState } from 'react';
export function useMotion() {
  const [reduced, set] = useState(true);
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => set(q.matches);
    update();
    q.addEventListener('change', update);
    return () => q.removeEventListener('change', update);
  }, []);
  return reduced;
}
export function Orbit({ count = 108, rotation = 20, playing = false }) {
  const art = useRef();
  useEffect(() => {
    if (!playing) return;
    const spin = gsap.to(art.current, {
      rotation: '+=360',
      transformOrigin: '50% 50%',
      duration: 32,
      ease: 'none',
      repeat: -1,
    });
    return () => spin.kill();
  }, [playing]);
  return (
    <svg ref={art} className="orbit" viewBox="-305 -258 610 516" fill="none" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const a = (2 * Math.PI * i) / count,
          x = 114 * Math.cos(a),
          y = 78 * Math.sin(a);
        return (
          <ellipse
            key={i}
            transform={
              'rotate(' + ((360 * i) / count + rotation * Math.sin(3 * a)) + ' ' + x + ' ' + y + ')'
            }
            cx={x}
            cy={y}
            rx="156"
            ry="68"
            stroke={
              'rgb(' +
              Math.floor(60 + 25 * Math.cos(a)) +
              ',' +
              Math.floor(143 + 56 * Math.sin(a)) +
              ',255)'
            }
            strokeWidth="1.45"
          />
        );
      })}
    </svg>
  );
}
export function Wave() {
  return (
    <svg viewBox="0 0 448 169" fill="none" aria-hidden="true" preserveAspectRatio="none">
      {Array.from({ length: 72 }, (_, i) => {
        const k = i / 71;
        return (
          <path
            key={i}
            stroke={i % 5 ? '#a3a4a7' : 'white'}
            strokeWidth=".7"
            d={`M-10 ${71 + 17 * k} C90 ${62 + 22 * k} 100 ${-132 + 325 * k} 222 ${47 + 82 * k} S353 ${-10 - 45 * k} 478 ${25 + 149 * k}`}
          />
        );
      })}
    </svg>
  );
}
const fragment = `precision highp float;
varying vec2 uv;
uniform float aspect,sun,roughness,phase;
float rand1(float x){return fract(sin(x*41.37)*437.58);}
float noise(float p){float i=floor(p);return mix(rand1(i),rand1(i+1.),smoothstep(0.,1.,fract(p)));}
void main(){
 vec2 p=uv;
 vec3 c=mix(vec3(.64,.79,.93),vec3(.14,.33,.69),smoothstep(.47,1.,p.y));
 float d=length((p-vec2(sun,.79))*vec2(aspect,1.));
 c+=vec3(.20,.20,.12)*exp(-6.*d);
 c=mix(c,vec3(.96,.98,1.),1.-smoothstep(.029,.033,d));
 for(int i=0;i<8;i++){
 float n=float(i);float x=(p.x+phase*(n+1.)*.07)*aspect+51.7*n;
 float h=.57-.09*n+roughness*(.22*noise(x*1.5)+.085*noise(5.*x)+.04*noise(13.*x)+.017*noise(48.*x)+.007*noise(131.*x));
 vec3 m=mix(vec3(.36,.51,.67),vec3(.018,.034,.05),n/7.);
 m+=.11*max(0.,1.-n*.18)*smoothstep(0.,.2,h-p.y);
 c=mix(c,m,1.-smoothstep(h-.002,h+.002,p.y));
 }
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.033;
 gl_FragColor=vec4(c,1.);
}`;
export function Horizon({ sun = 0.74, roughness = 0.76, playing = false }) {
  const canvas = useRef(null),
    phase = useRef(0),
    [failed, setFailed] = useState(false);
  const fallback = useRef();
  useEffect(() => {
    if (!playing || !failed) return;
    const pan = gsap.fromTo(
      fallback.current,
      { scale: 1.25, xPercent: -8 },
      { xPercent: 8, duration: 18, repeat: -1, yoyo: true, ease: 'none' },
    );
    return () => pan.revert();
  }, [playing, failed]);
  const settings = useRef({ sun, roughness }),
    paint = useRef();
  useEffect(() => {
    settings.current = { sun, roughness };
    paint.current?.();
  }, [sun, roughness]);
  useEffect(() => {
    const el = canvas.current,
      gl = el.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) {
      setFailed(true);
      return;
    }
    const program = gl.createProgram();
    for (const [kind, source] of [
      [
        gl.VERTEX_SHADER,
        'attribute vec2 point; varying vec2 uv; void main(){uv=.5*(point+1.);gl_Position=vec4(point,0.,1.);}',
      ],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(
      ['aspect', 'phase', 'sun', 'roughness'].map((key) => [
        key,
        gl.getUniformLocation(program, key),
      ]),
    );
    let last = 0;
    const draw = (paint.current = () => {
      gl.uniform1f(u.aspect, el.width / el.height);
      gl.uniform1f(u.sun, settings.current.sun);
      gl.uniform1f(u.roughness, settings.current.roughness);
      gl.uniform1f(u.phase, phase.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    function resize() {
      el.width = Math.min(1900, Math.max(1, el.clientWidth * devicePixelRatio));
      el.height = Math.max(1, (el.width * el.clientHeight) / Math.max(el.clientWidth, 1));
      gl.viewport(0, 0, el.width, el.height);
      draw();
    }
    function tick(seconds) {
      const t = seconds * 1000;
      if (t - last >= 33) {
        phase.current += Math.min(50, t - last) / 35000;
        last = t;
        draw();
      }
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    if (playing) gsap.ticker.add(tick);
    return () => {
      paint.current = null;
      gsap.ticker.remove(tick);
      observer.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [playing]);
  return (
    <div className="mountains">
      <canvas aria-label="Generative mountain ridges at sunset" ref={canvas} />
      {failed && (
        <svg
          ref={fallback}
          className="fallback"
          viewBox="0 0 900 350"
          preserveAspectRatio="none"
          aria-label="Layered mountain silhouettes"
        >
          <circle cx={900 * sun} cy="62" r="11" fill="#e6f4ff" />
          {Array.from({ length: 8 }, (_, i) => (
            <polygon
              key={i}
              fill={'hsl(199,22%,' + (55 - i * 7) + '%)'}
              points={
                '0,350 ' +
                Array.from({ length: 120 }, (_, j) =>
                  [
                    j * 8,
                    125 +
                      i * 31 +
                      roughness * (38 * Math.sin(i * 4 + j / 11) + 11 * Math.sin(j * 1.5 + i)),
                  ].join(','),
                ).join(' ') +
                ' 900,350'
              }
            />
          ))}
        </svg>
      )}
    </div>
  );
}
