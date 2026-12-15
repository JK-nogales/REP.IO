import React, { useEffect, useRef } from 'react';

export default function IntroOverlay({ onFinish }) {
  const introRef = useRef(null);
  const stageRef = useRef(null);
  const dummyRef = useRef(null);
  const camRef = useRef(null);
  const sceneRef = useRef(null);
  const titleRef = useRef(null);
  const wordRef = useRef(null);
  const labelRef = useRef(null);
  const labelTextRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('landed', 'docked');
      onFinish();
      return undefined;
    }

    const NS = 'http://www.w3.org/2000/svg';
    const intro = introRef.current;
    const dummy = dummyRef.current;
    dummy.replaceChildren();
    stageRef.current.querySelectorAll('[data-intro-dynamic]').forEach((node) => node.remove());
    const cam = camRef.current;
    const scene = sceneRef.current;
    const title = titleRef.current;
    const label = labelRef.current;
    const labelText = labelTextRef.current;
    const defs = stageRef.current.querySelector('defs');
    let done = false;
    let shown = false;
    let faded = false;
    let raf = 0;
    let startTime = null;
    const timers = [];

    const el = (name, attributes = {}) => {
      const element = document.createElementNS(NS, name);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      return element;
    };
    const pt = (x, y) => ({ x, y });
    const lerp = (a, b, f) => pt(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);

    [['b4', 4], ['b6', 6]].forEach(([id, deviation]) => {
      const filter = el('filter', {
        id,
        'data-intro-dynamic': 'true',
        filterUnits: 'userSpaceOnUse',
        x: -300,
        y: -300,
        width: 1600,
        height: 1200,
      });
      filter.appendChild(el('feGaussianBlur', { stdDeviation: deviation }));
      defs.appendChild(filter);
    });

    function spline(points) {
      const length = points.length;
      let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < length; i += 1) {
        const p0 = points[(i - 1 + length) % length];
        const p1 = points[i];
        const p2 = points[(i + 1) % length];
        const p3 = points[(i + 2) % length];
        path += `C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} `
          + `${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} `
          + `${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return `${path}Z`;
    }

    let clipId = 0;
    function shape(tone, parent, offset, rimWidth) {
      const id = `cp${clipId++}`;
      const clip = el('clipPath', { id, 'data-intro-dynamic': 'true' });
      const clipPath = el('path', {});
      clip.appendChild(clipPath);
      defs.appendChild(clip);

      const group = el('g', { 'clip-path': `url(#${id})` });
      parent.appendChild(group);
      const dark = el('path', { fill: tone[2] });
      const mid = el('path', {
        fill: tone[1],
        transform: `translate(${offset[0]} ${offset[1]})`,
        filter: 'url(#b6)',
      });
      const rim = el('path', {
        fill: 'none',
        stroke: tone[0],
        'stroke-width': rimWidth,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: '.8',
        filter: 'url(#b4)',
      });
      group.appendChild(dark);
      group.appendChild(mid);
      group.appendChild(rim);

      return (stations) => {
        const upper = [];
        const lower = [];
        let highlight = '';
        stations.forEach((station, index) => {
          const a = stations[Math.max(index - 1, 0)].p;
          const b = stations[Math.min(index + 1, stations.length - 1)].p;
          let tx = b.x - a.x;
          let ty = b.y - a.y;
          const length = Math.hypot(tx, ty) || 1;
          tx /= length;
          ty /= length;
          station.tx = tx;
          station.ty = ty;
          const nx = ty;
          const ny = -tx;
          upper.push(pt(station.p.x + nx * station.ru, station.p.y + ny * station.ru));
          lower.push(pt(station.p.x - nx * station.rd, station.p.y - ny * station.rd));
          highlight += `${index ? 'L' : 'M'}${(station.p.x + nx * station.ru * .45).toFixed(1)} ${(station.p.y + ny * station.ru * .45).toFixed(1)}`;
        });
        const first = stations[0];
        const last = stations[stations.length - 1];
        const r0 = (first.ru + first.rd) * .45;
        const r1 = (last.ru + last.rd) * .45;
        const ring = [
          pt(first.p.x - first.tx * r0, first.p.y - first.ty * r0),
          ...upper,
          pt(last.p.x + last.tx * r1, last.p.y + last.ty * r1),
          ...lower.slice().reverse(),
        ];
        const path = spline(ring);
        clipPath.setAttribute('d', path);
        dark.setAttribute('d', path);
        mid.setAttribute('d', path);
        rim.setAttribute('d', highlight);
      };
    }

    function elbow(shoulder, target, armA, armB) {
      const dx = target.x - shoulder.x;
      const dy = target.y - shoulder.y;
      const full = Math.hypot(dx, dy);
      const distance = Math.min(full, armA + armB - .5);
      const ux = dx / full;
      const uy = dy / full;
      const along = (armA * armA - armB * armB + distance * distance) / (2 * distance);
      const height = Math.sqrt(Math.max(armA * armA - along * along, 0));
      const c1 = pt(shoulder.x + ux * along + uy * height, shoulder.y + uy * along - ux * height);
      const c2 = pt(shoulder.x + ux * along - uy * height, shoulder.y + uy * along + ux * height);
      return c1.x < c2.x ? c1 : c2;
    }

    const near = ['#ffffff', '#e4e6e3', '#979d98'];
    const far = ['#cfd3cf', '#a4aaa5', '#5d635f'];
    const farUp = shape(far, dummy, [-2, -5], 5);
    const farLow = shape(far, dummy, [-2, -4], 4);
    const farHand = el('ellipse', { rx: 15, ry: 6.5, fill: '#8c928d' });
    dummy.appendChild(farHand);
    const body = shape(near, dummy, [-3, -10], 15);
    const head = shape(near, dummy, [-3, -7], 9);
    const nearLow = shape(near, dummy, [-2, -4], 4);
    const nearUp = shape(near, dummy, [-2, -6], 7);
    const nearHand = el('ellipse', { rx: 16, ry: 7, fill: '#d9dcd8' });
    dummy.appendChild(nearHand);

    const pivot = { x: 220, y: 380 };
    const shoulderHeight = 322;
    const top = 158;
    const bottom = 60;
    const hand = { x: 505, y: 368 };
    const bodyStations = [[0, 5, 5], [20, 10, 9], [55, 19, 11], [95, 14, 11], [118, 15, 14], [160, 22, 21], [205, 24, 22], [235, 29, 21], [262, 20, 19], [285, 26, 26], [305, 30, 31], [322, 31, 32], [340, 22, 19], [354, 14, 15]];
    const headStations = [[0, 12, 13], [12, 17, 16], [24, 20, 16], [36, 16, 12]];
    const upperArmStations = [[0, 20, 19], [.35, 17, 15], [.7, 13, 12], [1, 10, 10]];
    const forearmStations = [[0, 10, 10], [.3, 13, 11], [.7, 9, 8], [1, 6.5, 6.5]];
    const pointOnShoulder = (distance, angle) => pt(pivot.x + Math.cos(angle) * distance, pivot.y - Math.sin(angle) * distance);
    const limbStations = (a, b, table) => table.map((r) => ({ p: lerp(a, b, r[0]), ru: r[1], rd: r[2] }));

    function pose(progress) {
      const sy = bottom + (top - bottom) * progress;
      const angle = Math.asin(sy / shoulderHeight);
      body(bodyStations.map((b) => ({ p: pointOnShoulder(b[0], angle), ru: b[1], rd: b[2] })));
      const shoulder = pointOnShoulder(shoulderHeight, angle);
      const neck = pointOnShoulder(354, angle);
      const headAngle = -angle + .35;
      const headDirection = pt(Math.cos(headAngle), Math.sin(headAngle));
      head(headStations.map((r) => ({ p: pt(neck.x + headDirection.x * r[0], neck.y + headDirection.y * r[0]), ru: r[1], rd: r[2] })));
      const nearTarget = hand;
      const farTarget = pt(hand.x - 16, hand.y);
      const farShoulder = pt(shoulder.x - 12, shoulder.y + 2);
      const nearElbow = elbow(shoulder, nearTarget, 82, 82);
      const farElbow = elbow(farShoulder, farTarget, 82, 82);
      farLow(limbStations(farElbow, farTarget, forearmStations));
      farUp(limbStations(farShoulder, farElbow, upperArmStations));
      farHand.setAttribute('cx', farTarget.x + 8);
      farHand.setAttribute('cy', farTarget.y + 6);
      nearLow(limbStations(nearElbow, nearTarget, forearmStations));
      nearUp(limbStations(shoulder, nearElbow, upperArmStations));
      nearHand.setAttribute('cx', nearTarget.x + 8);
      nearHand.setAttribute('cy', nearTarget.y + 6);
      return shoulder;
    }

    const start = 700;
    const repLength = 1900;
    const zoomFrom = start + repLength;
    const zoomLength = 2900;
    const titleAt = zoomFrom + zoomLength - 300;
    const fadeScene = titleAt - 100;
    const ease = (value) => {
      const x = Math.max(0, Math.min(1, value));
      return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    };
    const height = (time) => {
      const u = (time - start) / repLength;
      if (u <= 0 || u >= 2) return 1;
      const phase = u % 1;
      const topHold = .08;
      const movement = .42;
      const bottomHold = .08;
      const smoothStep = (value) => {
        const x = Math.max(0, Math.min(1, value));
        return x * x * x * (x * (x * 6 - 15) + 10);
      };

      if (phase < topHold) return 1;
      if (phase < topHold + movement) {
        return 1 - smoothStep((phase - topHold) / movement);
      }
      if (phase < topHold + movement + bottomHold) return 0;
      return smoothStep((phase - topHold - movement - bottomHold) / movement);
    };

    function delays(enabled) {
      wordRef.current.querySelectorAll('span').forEach((span, index) => {
        span.style.transitionDelay = enabled ? `${index * 70}ms` : '0ms';
      });
    }

    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      timers.forEach((timer) => clearTimeout(timer));
      document.body.classList.add('landed', 'docked');
      intro.classList.add('leave');
      onFinish();
    }

    function fly() {
      const word = wordRef.current;
      title.classList.remove('hover');
      const wordBox = word.getBoundingClientRect();
      const target = document.getElementById('wm-text');
      if (!target) {
        finish();
        return;
      }
      const targetBox = target.getBoundingClientRect();
      const scale = targetBox.width / wordBox.width;
      const dx = targetBox.left + targetBox.width / 2 - (wordBox.left + wordBox.width / 2);
      const dy = targetBox.top + targetBox.height / 2 - (wordBox.top + wordBox.height / 2);
      title.classList.add('fly');
      document.body.classList.add('landed');
      word.style.transition = 'transform 1.1s cubic-bezier(.65,0,.25,1)';
      requestAnimationFrame(() => {
        word.style.transform = `translate(${dx}px,${dy}px) scale(${scale})`;
      });
      timers.push(setTimeout(() => {
        document.body.classList.add('docked');
        intro.classList.add('leave');
      }, 1150));
    }

    function runTitle() {
      delays(true);
      title.classList.add('on', 'show');
      timers.push(setTimeout(() => {
        delays(false);
        title.classList.remove('show');
        title.classList.add('hero');
      }, 1600));
      timers.push(setTimeout(() => {
        title.classList.remove('hero');
        delays(true);
        title.classList.add('show');
      }, 3200));
      timers.push(setTimeout(() => title.classList.add('hover'), 4500));
      timers.push(setTimeout(fly, 5200));
      timers.push(setTimeout(finish, 6600));
    }

    function frame(now) {
      if (done) return;
      if (startTime === null) startTime = now;
      const time = now - startTime;
      const shoulder = pose(height(time));
      const zoom = ease((time - zoomFrom) / zoomLength);
      const scale = 1 + 4.2 * zoom;
      const focusX = 400 + (shoulder.x + 30 - 400) * zoom;
      const focusY = 225 + (shoulder.y - 14 - 225) * zoom;
      cam.setAttribute('transform', `translate(400 225) scale(${scale}) translate(${-focusX} ${-focusY})`);

      if (time > start - 200) {
        label.style.opacity = time < titleAt ? '1' : '0';
        labelText.textContent = `Rep 0${time < start + repLength ? 1 : 2}`;
      }
      if (!faded && time > fadeScene) {
        faded = true;
        scene.style.opacity = '0';
        label.style.opacity = '0';
      }
      if (!shown && time > titleAt) {
        shown = true;
        runTitle();
      }
      if (time <= fadeScene + 900) raf = requestAnimationFrame(frame);
    }

    pose(1);
    raf = requestAnimationFrame(frame);
    timers.push(setTimeout(finish, 12000));
    return () => {
      done = true;
      cancelAnimationFrame(raf);
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [onFinish]);

  return (
    <div ref={introRef} className="intro-overlay" aria-label="Rep.io intro">
      <div className="intro-overlay-bg" />
      <svg ref={stageRef} className="intro-stage" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <radialGradient id="intro-head" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#f1f3f0" />
            <stop offset=".6" stopColor="#cdd1cd" />
            <stop offset="1" stopColor="#9fa5a0" />
          </radialGradient>
          <linearGradient id="intro-floor" x1="0" x2="1">
            <stop offset="0" stopColor="#c5f47b" stopOpacity="0" />
            <stop offset=".5" stopColor="#c5f47b" stopOpacity=".35" />
            <stop offset="1" stopColor="#c5f47b" stopOpacity="0" />
          </linearGradient>
          <filter id="intro-shadow"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <g ref={camRef}>
          <g ref={sceneRef}>
            <rect x="-400" y="384" width="1600" height="1.5" fill="url(#intro-floor)" />
            <ellipse cx="410" cy="388" rx="210" ry="9" fill="#000" opacity=".45" filter="url(#intro-shadow)" />
            <g ref={dummyRef} />
          </g>
        </g>
      </svg>
      <div ref={labelRef} className="intro-label"><i /><span ref={labelTextRef}>Rep 00</span></div>
      <button className="intro-skip" type="button" onClick={() => {
        document.body.classList.add('landed', 'docked');
        onFinish();
      }}>Skip intro</button>
      <div ref={titleRef} className="intro-title">
        <div className="intro-glow" />
        <div ref={wordRef} className="intro-word">
          <span>R</span><span>e</span><span>p</span><span className="accent">.</span><span className="accent">i</span><span className="accent">o</span>
        </div>
        <div className="intro-hero"><span>Move.</span><em>Count.</em></div>
        <div className="intro-tag">Your movement, in frame</div>
      </div>
    </div>
  );
}
