'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './ScrollVelocity.css';

const smootherstep = t => t * t * t * (t * (t * 6 - 15) + 10);

const FADE_STEPS = Array.from({ length: 9 }, (_, i) => i / 8);

const FADE_MASK = `linear-gradient(to right, ${[
  ...FADE_STEPS.map(t => `rgba(0, 0, 0, ${smootherstep(t).toFixed(3)}) ${(t * 12).toFixed(1)}%`),
  ...FADE_STEPS.map(t => `rgba(0, 0, 0, ${smootherstep(1 - t).toFixed(3)}) ${(88 + t * 12).toFixed(1)}%`)
].join(', ')})`;

const OUTLINE_STYLE = {
  WebkitTextFillColor: 'transparent',
  WebkitTextStroke: 'max(1px, 0.028em) currentColor'
};

function wrap(min, max, v) {
  const range = max - min;
  const mod = (((v - min) % range) + range) % range;
  return mod + min;
}

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof ResizeObserver === 'undefined') {
      const updateWidth = () => setWidth(element.offsetWidth);
      updateWidth();
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function VelocityText({
  children,
  baseVelocity,
  scrollContainerRef,
  className = '',
  damping,
  stiffness,
  numCopies,
  velocityMapping,
  parallaxClassName,
  scrollerClassName,
  parallaxStyle,
  scrollerStyle,
  separator,
  pauseOnHover,
  hoveredRef,
  skewWithVelocity,
  scaleWithVelocity,
  outline,
  gap,
  fontSize,
  fontWeight,
  color,
  draggable
}) {
  // One requestAnimationFrame loop replaces motion's useScroll / useVelocity / useSpring / useTransform:
  // read the scroll speed, smooth it with a spring, move the row and write one transform.
  const scrollerRef = useRef(null);
  const copyRef = useRef(null);
  const copyWidth = useElementWidth(copyRef);
  const sim = useRef({ x: 0, skew: 0, scale: 1, lastScroll: null, spring: 0, springV: 0 });
  const live = useRef(null);
  live.current = {
    baseVelocity,
    damping,
    stiffness,
    velocityMapping,
    pauseOnHover,
    hoveredRef,
    skewWithVelocity,
    scaleWithVelocity,
    scrollContainerRef,
    copyWidth
  };

  const directionFactor = useRef(1);
  const pace = useRef(1);
  const fling = useRef(0);
  const drag = useRef({ active: false, pointerId: -1, lastX: 0, lastTime: 0, velocity: 0, travel: 0 });

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const s = sim.current;
    let raf = 0;
    let last = 0;

    const paint = () => {
      const el = scrollerRef.current;
      if (!el) return;
      const w = live.current.copyWidth;
      const x = w ? wrap(-w, 0, s.x) : 0;
      el.style.transform = `translateX(${x.toFixed(2)}px) skewX(${s.skew.toFixed(3)}deg) scaleY(${s.scale.toFixed(4)})`;
    };

    const frame = now => {
      raf = requestAnimationFrame(frame);
      const delta = last ? Math.min(now - last, 100) : 1000 / 60;
      last = now;
      if (reduce?.matches) {
        paint();
        return;
      }
      const p = live.current;
      const seconds = delta / 1000;

      // Scroll speed in px/s, smoothed by a spring (motion's useSpring defaults: mass 1).
      const container = p.scrollContainerRef?.current;
      const y = container ? container.scrollTop : window.scrollY;
      if (s.lastScroll === null) s.lastScroll = y;
      const scrollSpeed = (y - s.lastScroll) / Math.max(seconds, 0.001);
      s.lastScroll = y;
      const steps = Math.max(1, Math.ceil(seconds * 240));
      const h = seconds / steps;
      for (let i = 0; i < steps; i++) {
        const accel = -p.stiffness * (s.spring - scrollSpeed) - p.damping * s.springV;
        s.springV += accel * h;
        s.spring += s.springV * h;
      }
      const input = p.velocityMapping?.input || [0, 1000];
      const output = p.velocityMapping?.output || [0, 5];
      const velocityFactor = output[0] + ((s.spring - input[0]) * (output[1] - output[0])) / (input[1] - input[0]);

      const grab = drag.current;
      const capped = Math.min(delta, 64) / 1000;
      const targetPace = grab.active || (p.pauseOnHover && p.hoveredRef.current) ? 0 : 1;
      pace.current += (targetPace - pace.current) * (1 - Math.exp(-delta / 150));

      let moveBy = directionFactor.current * p.baseVelocity * seconds;
      if (velocityFactor < 0) directionFactor.current = -1;
      else if (velocityFactor > 0) directionFactor.current = 1;
      moveBy += directionFactor.current * moveBy * velocityFactor;
      let travel = moveBy * pace.current;

      if (!grab.active && fling.current !== 0) {
        travel += fling.current * capped;
        fling.current *= Math.exp(-delta / 420);
        if (Math.abs(fling.current) < 4) fling.current = 0;
      }
      s.x += travel;

      if (p.skewWithVelocity || p.scaleWithVelocity || s.skew !== 0 || s.scale !== 1) {
        const thrown = grab.active ? grab.velocity : fling.current;
        const scrollSurge = Math.tanh(Math.abs(s.spring) / 1600) * pace.current;
        const throwSurge = Math.tanh(Math.abs(thrown) / 2000);
        const surge = Math.max(scrollSurge, throwSurge);
        const heading =
          throwSurge > scrollSurge
            ? Math.sign(thrown)
            : Math.sign(travel) || directionFactor.current * Math.sign(p.baseVelocity);
        const ease = 1 - Math.exp(-delta / 110);
        const nextSkew = s.skew + (-heading * p.skewWithVelocity * surge - s.skew) * ease;
        const nextScale = s.scale + (1 + p.scaleWithVelocity * surge - s.scale) * ease;
        s.skew = Math.abs(nextSkew) < 0.01 && !p.skewWithVelocity ? 0 : nextSkew;
        s.scale = Math.abs(nextScale - 1) < 0.0005 && !p.scaleWithVelocity ? 1 : nextScale;
      }
      paint();
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = event => {
    if (!draggable || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const grab = drag.current;
    grab.active = true;
    grab.pointerId = event.pointerId;
    grab.lastX = event.clientX;
    grab.lastTime = event.timeStamp;
    grab.velocity = 0;
    grab.travel = 0;
    fling.current = 0;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.style.cursor = 'grabbing';
  };

  const handlePointerMove = event => {
    const grab = drag.current;
    if (!grab.active || event.pointerId !== grab.pointerId) return;
    const dx = event.clientX - grab.lastX;
    const dt = Math.max(event.timeStamp - grab.lastTime, 1);
    grab.lastX = event.clientX;
    grab.lastTime = event.timeStamp;
    grab.travel += Math.abs(dx);
    sim.current.x += dx;
    grab.velocity += ((dx / dt) * 1000 - grab.velocity) * (1 - Math.exp(-dt / 50));
  };

  const handlePointerUp = event => {
    const grab = drag.current;
    if (!grab.active || event.pointerId !== grab.pointerId) return;
    grab.active = false;
    const resting = event.timeStamp - grab.lastTime > 90;
    fling.current = resting ? 0 : Math.max(-5000, Math.min(5000, grab.velocity));
    grab.velocity = 0;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = 'grab';
  };

  const handleClickCapture = event => {
    if (drag.current.travel > 6) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const spans = [];
  for (let i = 0; i < numCopies; i++) {
    spans.push(
      <span
        className={className}
        key={i}
        ref={i === 0 ? copyRef : null}
        aria-hidden={i > 0 ? true : undefined}
        style={!separator && gap > 0 ? { paddingRight: gap } : undefined}
      >
        {children}&nbsp;
        {separator ? (
          <>
            <span style={gap > 0 ? { margin: `0 ${gap / 2}px` } : undefined}>{separator}</span>&nbsp;
          </>
        ) : null}
      </span>
    );
  }

  const typeStyle = {
    ...(fontSize !== undefined
      ? { fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize, lineHeight: 1 }
      : {}),
    ...(fontWeight !== undefined ? { fontWeight } : {}),
    ...(color ? { color } : {}),
    ...(outline ? OUTLINE_STYLE : {})
  };

  return (
    <div
      className={parallaxClassName}
      style={{
        ...(draggable ? { cursor: 'grab', userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'pan-y' } : {}),
        ...parallaxStyle
      }}
      onPointerDown={draggable ? handlePointerDown : undefined}
      onPointerMove={draggable ? handlePointerMove : undefined}
      onPointerUp={draggable ? handlePointerUp : undefined}
      onPointerCancel={draggable ? handlePointerUp : undefined}
      onClickCapture={draggable ? handleClickCapture : undefined}
    >
      <div ref={scrollerRef} className={scrollerClassName} style={{ ...typeStyle, ...scrollerStyle }}>
        {spans}
      </div>
    </div>
  );
}

export const ScrollVelocity = ({
  scrollContainerRef,
  texts = [],
  velocity = 100,
  className = '',
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 5] },
  parallaxClassName = 'parallax',
  scrollerClassName = 'scroller',
  parallaxStyle,
  scrollerStyle,
  separator = '',
  pauseOnHover = false,
  fadeEdges = false,
  skewWithVelocity = 0,
  scaleWithVelocity = 0,
  outlineAlternate = false,
  gap = 0,
  fontSize,
  fontWeight,
  color,
  draggable = false
}) => {
  const hoveredRef = useRef(false);

  return (
    <section
      style={{ width: '100%', ...(fadeEdges ? { WebkitMaskImage: FADE_MASK, maskImage: FADE_MASK } : {}) }}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
    >
      {texts.map((text, index) => (
        <VelocityText
          key={index}
          className={className}
          baseVelocity={index % 2 !== 0 ? -velocity : velocity}
          scrollContainerRef={scrollContainerRef}
          damping={damping}
          stiffness={stiffness}
          numCopies={numCopies}
          velocityMapping={velocityMapping}
          parallaxClassName={parallaxClassName}
          scrollerClassName={scrollerClassName}
          parallaxStyle={parallaxStyle}
          scrollerStyle={scrollerStyle}
          separator={separator}
          pauseOnHover={pauseOnHover}
          hoveredRef={hoveredRef}
          skewWithVelocity={skewWithVelocity}
          scaleWithVelocity={scaleWithVelocity}
          outline={outlineAlternate && index % 2 !== 0}
          gap={gap}
          fontSize={fontSize}
          fontWeight={fontWeight}
          color={color}
          draggable={draggable}
        >
          {text}
        </VelocityText>
      ))}
    </section>
  );
};

export default ScrollVelocity;
