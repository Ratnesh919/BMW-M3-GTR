'use client';

import { useEffect, useRef, useState } from 'react';

/* ── helpers ───────────────────────────────────────────────── */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const SEQ1_TOTAL = 225;   // "frame 1"  seq
const SEQ2_TOTAL = 240;   // "main frame" seq


function padNum(n: number) {
  return String(n).padStart(3, '0');
}

function seq1Src(i: number) {
  return `/frames/seq1/ezgif-frame-${padNum(i)}.jpg`;
}

function seq2Src(i: number) {
  return `/frames/seq2/ezgif-frame-${padNum(i)}.jpg`;
}

/* ── preload a batch of images ─────────────────────────────── */
function preload(srcs: string[], onProgress: (p: number) => void): Promise<HTMLImageElement[]> {
  let done = 0;
  return Promise.all(
    srcs.map(
      src =>
        new Promise<HTMLImageElement>((res) => {
          const img = new Image();
          img.src = src;
          img.onload = img.onerror = () => {
            done++;
            onProgress(done / srcs.length);
            res(img);
          };
        }),
    ),
  );
}

/* ── MAIN PAGE ─────────────────────────────────────────────── */
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadingBarRef = useRef<HTMLDivElement>(null);
  const loadingPctRef = useRef<HTMLDivElement>(null);
  const loadingScreenRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);

  // section refs
  const navLogoRef = useRef<HTMLDivElement>(null);
  const navLinksRef = useRef<HTMLUListElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const sec2Ref = useRef<HTMLDivElement>(null);
  const sec3Ref = useRef<HTMLDivElement>(null);
  const sec4Ref = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const hudTextRef = useRef<HTMLDivElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);
  const mainWrapRef = useRef<HTMLDivElement>(null);

  const [loaded, setLoaded] = useState(false);

  // image stores
  const seq1Images = useRef<HTMLImageElement[]>([]);
  const seq2Images = useRef<HTMLImageElement[]>([]);

  // current display state
  const currentSeq = useRef<1 | 2>(1);
  const currentFrame = useRef(0);
  const scrollBlend = useRef(0); // 0 = loop, 1 = scroll
  const loopFrame = useRef(0);
  const raf = useRef<number>(0);

  /* ── device detection ────────────────────────────────────── */
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isAndroid = /android/.test(ua);
    const isTablet = /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/.test(ua);

    if (mainWrapRef.current) {
      if (isIOS) mainWrapRef.current.classList.add('is-ios');
      if (isAndroid) mainWrapRef.current.classList.add('is-android');
      if (isTablet) mainWrapRef.current.classList.add('is-tablet');
    }
  }, []);

  /* ── cursor ──────────────────────────────────────────────── */
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (window.matchMedia('(pointer: coarse)').matches) return; // Disable on touch
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px';
        cursorRef.current.style.top = e.clientY + 'px';
      }
      if (cursorRingRef.current) {
        cursorRingRef.current.style.left = e.clientX + 'px';
        cursorRingRef.current.style.top = e.clientY + 'px';
      }
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  /* ── particle system ─────────────────────────────────────── */
  const particles = useRef<any[]>([]);
  const initParticles = () => {
    const p: any[] = [];
    for (let i = 0; i < 80; i++) {
      p.push({
        x: Math.random() * 2000,
        y: Math.random() * 2000,
        size: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        opacity: Math.random() * 0.5 + 0.2
      });
    }
    particles.current = p;
  };

  useEffect(() => {
    initParticles();
  }, []);

  /* ── canvas draw ─────────────────────────────────────────── */
  const drawFrame = (seq: 1 | 2, frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const imgs = seq === 1 ? seq1Images.current : seq2Images.current;
    const img = imgs[Math.round(frameIdx)];
    if (!img || !img.complete) return;

    const W = canvas.width;
    const H = canvas.height;
    const isMobile = W / (window.devicePixelRatio || 1) <= 768;

    if (isMobile) {
      // Mobile background: deep blue gradient
      const bgGrd = ctx.createLinearGradient(0, 0, 0, H);
      bgGrd.addColorStop(0, '#010610');
      bgGrd.addColorStop(0.5, '#0a244d');
      bgGrd.addColorStop(1, '#010610');
      ctx.fillStyle = bgGrd;
      ctx.fillRect(0, 0, W, H);

      // Full screen car image for mobile
      const iW = img.naturalWidth || 1920;
      const iH = img.naturalHeight || 1080;
      const scale = Math.max(W / iW, H / iH);
      const sw = iW * scale;
      const sh = iH * scale;
      const sx = (W - sw) / 2;
      const sy = (H - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh);

      // Draw particles
      ctx.fillStyle = '#1a7fff';
      particles.current.forEach(p => {
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        const px = ((p.x % W) + W) % W;
        const py = ((p.y % H) + H) % H;
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
      });
      ctx.globalAlpha = 1;

      // Top and bottom glows
      const topGlow = ctx.createLinearGradient(0, 0, 0, H * 0.3);
      topGlow.addColorStop(0, 'rgba(0, 212, 255, 0.4)');
      topGlow.addColorStop(1, 'rgba(0, 212, 255, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, W, H * 0.3);

      const botGlow = ctx.createLinearGradient(0, H * 0.7, 0, H);
      botGlow.addColorStop(0, 'rgba(0, 212, 255, 0)');
      botGlow.addColorStop(1, 'rgba(0, 212, 255, 0.4)');
      ctx.fillStyle = botGlow;
      ctx.fillRect(0, H * 0.7, W, H);

    } else {
      // PC: Original Cover-fit logic
      const iW = img.naturalWidth || 1920;
      const iH = img.naturalHeight || 1080;
      const scale = Math.max(W / iW, H / iH);
      const sw = iW * scale;
      const sh = iH * scale;
      const sx = (W - sw) / 2;
      const sy = (H - sh) / 2;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, sx, sy, sw, sh);

      // subtle dark vignette
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.85);
      vg.addColorStop(0, 'rgba(2,4,8,0)');
      vg.addColorStop(1, 'rgba(2,4,8,0.65)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }
  };

  /* ── composite draw (blending seq1 loop and seq2 scroll) ─── */
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const W = canvas.width;
    const H = canvas.height;
    const isMobile = W / (window.devicePixelRatio || 1) <= 768;

    // Determine blend factor: 0 = Loop (Seq1), 1 = Scroll (Seq2)
    const blend = scrollBlend.current;

    if (isMobile) {
      // --- MOBILE RENDER ---
      // Fill background: deeper blue gradient for cinematic feel
      const bgGrd = ctx.createLinearGradient(0, 0, 0, H);
      bgGrd.addColorStop(0, '#010610');
      bgGrd.addColorStop(0.5, '#0a244d');
      bgGrd.addColorStop(1, '#010610');
      ctx.fillStyle = bgGrd;
      ctx.fillRect(0, 0, W, H);

      const drawImgMobile = (img: HTMLImageElement, alpha: number) => {
        if (!img || !img.complete) return;
        ctx.globalAlpha = alpha;
        const iW = img.naturalWidth || 1920;
        const iH = img.naturalHeight || 1080;
        const scale = Math.max(W / iW, H / iH);
        const sw = iW * scale;
        const sh = iH * scale;
        const sx = (W - sw) / 2;
        const sy = (H - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh);
      };

      const img2 = seq2Images.current[Math.round(currentFrame.current)];
      if (img2) drawImgMobile(img2, 1);

      if (blend < 1) {
        const img1 = seq1Images.current[Math.round(loopFrame.current)];
        if (img1) drawImgMobile(img1, 1 - blend);
      }

      ctx.globalAlpha = 1;

      // Draw particles (neon sparks)
      ctx.fillStyle = '#1a7fff';
      particles.current.forEach(p => {
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        const px = ((p.x % W) + W) % W;
        const py = ((p.y % H) + H) % H;
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
      });
      ctx.globalAlpha = 1;

      // Top and bottom glows
      const topGlow = ctx.createLinearGradient(0, 0, 0, H * 0.3);
      topGlow.addColorStop(0, 'rgba(0, 212, 255, 0.4)');
      topGlow.addColorStop(1, 'rgba(0, 212, 255, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, W, H * 0.3);

      const botGlow = ctx.createLinearGradient(0, H * 0.7, 0, H);
      botGlow.addColorStop(0, 'rgba(0, 212, 255, 0)');
      botGlow.addColorStop(1, 'rgba(0, 212, 255, 0.4)');
      ctx.fillStyle = botGlow;
      ctx.fillRect(0, H * 0.7, W, H);

    } else {
      // --- PC RENDER (Original) ---
      ctx.clearRect(0, 0, W, H);
      const drawImg = (img: HTMLImageElement, alpha: number) => {
        if (!img || !img.complete) return;
        ctx.globalAlpha = alpha;
        const iW = img.naturalWidth || 1920;
        const iH = img.naturalHeight || 1080;
        const scale = Math.max(W / iW, H / iH);
        const sw = iW * scale;
        const sh = iH * scale;
        const sx = (W - sw) / 2;
        const sy = (H - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh);
      };

      const img2 = seq2Images.current[Math.round(currentFrame.current)];
      if (img2) drawImg(img2, 1);

      if (blend < 1) {
        const img1 = seq1Images.current[Math.round(loopFrame.current)];
        if (img1) drawImg(img1, 1 - blend);
      }

      ctx.globalAlpha = 1;
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.85);
      vg.addColorStop(0, 'rgba(2,4,8,0)');
      vg.addColorStop(1, 'rgba(2,4,8,0.65)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }
  };

  /* ── render loop ─────────────────────────────────────── */
  useEffect(() => {
    if (!loaded) return;

    const tick = () => {
      // 1. Advance loop frame
      loopFrame.current = (loopFrame.current + 0.3) % (SEQ1_TOTAL - 1);

      // 2. Composite everything to canvas
      renderCanvas();

      // 3. Update HUD
      if (hudTextRef.current) {
        const blend = scrollBlend.current;
        if (blend < 0.01) {
          hudTextRef.current.textContent = `AUTO-LOOP  ${String(Math.round(loopFrame.current) + 1).padStart(3, '0')} / ${SEQ1_TOTAL}`;
        } else if (blend < 0.99) {
          hudTextRef.current.textContent = `TRANSITIONING...`;
        } else {
          hudTextRef.current.textContent = `SCROLL-SEQ  ${String(Math.round(currentFrame.current) + 1).padStart(3, '0')} / ${SEQ2_TOTAL}`;
        }
      }

      raf.current = requestAnimationFrame(tick);
    };

    tick();
    return () => cancelAnimationFrame(raf.current);
  }, [loaded]);


  /* ── resize canvas ───────────────────────────────────────── */
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      drawFrame(currentSeq.current, currentFrame.current);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []); // Added correct dependency array

  /* ── load & kick off ─────────────────────────────────────── */
  useEffect(() => {
    let totalLoaded = 0;
    const totalFrames = SEQ1_TOTAL + SEQ2_TOTAL;

    const onProgress = (partial: number, weight: number) => {
      totalLoaded += partial * weight;
      const pct = Math.min(99, Math.round(totalLoaded * 100));
      if (loadingBarRef.current) loadingBarRef.current.style.width = pct + '%';
      if (loadingPctRef.current) loadingPctRef.current.textContent = pct + '%';
    };

    const seq1Srcs = Array.from({ length: SEQ1_TOTAL }, (_, i) => seq1Src(i + 1));
    const seq2Srcs = Array.from({ length: SEQ2_TOTAL }, (_, i) => seq2Src(i + 1));

    Promise.all([
      preload(seq1Srcs, p => onProgress(p, SEQ1_TOTAL / totalFrames)).then(imgs => { seq1Images.current = imgs; }),
      preload(seq2Srcs, p => onProgress(p, SEQ2_TOTAL / totalFrames)).then(imgs => { seq2Images.current = imgs; }),
    ]).then(() => {
      if (loadingBarRef.current) loadingBarRef.current.style.width = '100%';
      if (loadingPctRef.current) loadingPctRef.current.textContent = '100%';
      // Draw initial frame immediately
      drawFrame(1, 0);
      setTimeout(() => {
        setLoaded(true);
      }, 400);
    });
  }, []); 

  /* ── GSAP scroll magic (after load) ─────────────────────── */
  useEffect(() => {
    if (!loaded) return;

    let gsapLib: typeof import('gsap').gsap;
    let ScrollTrigger: (typeof import('gsap/ScrollTrigger'))['ScrollTrigger'];

    (async () => {
      const { gsap } = await import('gsap');
      const { ScrollTrigger: ST } = await import('gsap/ScrollTrigger');
      const { ScrollToPlugin: SP } = await import('gsap/ScrollToPlugin');
      gsap.registerPlugin(ST, SP);
      gsapLib = gsap;
      ScrollTrigger = ST;

      // ---- Fade out loading screen ----
      gsap.to(loadingScreenRef.current, {
        opacity: 0,
        duration: 1.2,
        ease: 'power2.inOut',
        onComplete: () => {
          if (loadingScreenRef.current) loadingScreenRef.current.style.display = 'none';
        },
      });

      // ---- Entrance animations ----
      gsap.set(navLogoRef.current, { y: -20 });
      gsap.set(navLinksRef.current, { y: -20 });
      gsap.set(heroContentRef.current, { y: 40 });
      gsap.to(navLogoRef.current, { opacity: 1, y: 0, duration: 1.4, delay: 0.6, ease: 'power3.out' });
      gsap.to(navLinksRef.current, { opacity: 1, y: 0, duration: 1.4, delay: 0.9, ease: 'power3.out' });
      gsap.to(heroContentRef.current, { opacity: 1, y: 0, duration: 1.6, delay: 1.2, ease: 'power3.out' });
      gsap.to(scrollIndicatorRef.current, { opacity: 1, duration: 1, delay: 2.2, ease: 'power2.out' });

      // ---- Scroll-driven frame animation for SEQ2 ----
      // Switch to SEQ2 for EVERYTHING after the hero section (starting from Design)
      ScrollTrigger.create({
        trigger: '#section-design',
        start: 'top bottom',
        endTrigger: '#section-final',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const idx = Math.round(self.progress * (SEQ2_TOTAL - 1));
          currentFrame.current = idx;
        },
      });

      // ---- Show specifications after hero ----
      gsap.to(specsRef.current, {
        opacity: 1,
        duration: 1,
        scrollTrigger: {
          trigger: '#section-design',
          start: 'top 80%',
          toggleActions: 'play reverse play reverse',
        }
      });

      // Track raw scroll pixel progress for the hero-to-scroll exit blend
      ScrollTrigger.create({
        trigger: 'body',
        start: 'top top',
        onUpdate: (self) => {
          const scrollY = self.scroll();
          const blendDistance = 200; // faster crossfade
          scrollBlend.current = clamp(scrollY / blendDistance, 0, 1);

        }
      });

      // ---- Progress bar ----
      ScrollTrigger.create({
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      // ---- Section 2: Widebody Aerodynamics ----
      gsap.fromTo(sec2Ref.current,
        { opacity: 0, x: -60 },
        {
          opacity: 1, x: 0, duration: 0.6,
          scrollTrigger: {
            trigger: '#section-design',
            start: 'top 70%',
            end: 'top 20%',
            scrub: 1,
          }
        }
      );

      // ---- Section 3: Built For The Track ----
      gsap.fromTo(sec3Ref.current,
        { opacity: 0, x: 60 },
        {
          opacity: 1, x: 0, duration: 0.6,
          scrollTrigger: {
            trigger: '#section-performance',
            start: 'top 70%',
            end: 'top 20%',
            scrub: 1,
          }
        }
      );

      // ---- Section 4: Precision Engineering ----
      gsap.fromTo(sec4Ref.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 0.6,
          scrollTrigger: {
            trigger: '#section-engineering',
            start: 'top 70%',
            end: 'top 20%',
            scrub: 1,
          }
        }
      );

      // ---- Final reveal ----
      gsap.fromTo(finalRef.current,
        { opacity: 0, scale: 0.92 },
        {
          opacity: 1, scale: 1, duration: 0.8,
          scrollTrigger: {
            trigger: '#section-final',
            start: 'top 80%',
            end: 'top 20%',
            scrub: 1,
          }
        }
      );

      // ---- Smooth scroll for navigation ----
      const handleNavClick = (e: MouseEvent) => {
        const target = e.currentTarget as HTMLAnchorElement;
        const id = target.getAttribute('href');
        if (id && id.startsWith('#')) {
          e.preventDefault();
          const targetEl = document.querySelector(id);
          if (targetEl) {
            gsap.to(window, {
              duration: 2,
              scrollTo: targetEl,
              ease: 'power3.inOut'
            });
          }
        }
      };

      const links = document.querySelectorAll('.nav-links a');
      links.forEach(link => {
        link.addEventListener('click', handleNavClick as any);
      });

      return () => {
        links.forEach(link => {
          link.removeEventListener('click', handleNavClick as any);
        });
      };
    })();

    return () => {
      cancelAnimationFrame(raf.current);
    };
  }, [loaded]);

  /* ── render ──────────────────────────────────────────────── */
  return (
    <div className="main-wrap" ref={mainWrapRef}>
      {/* Custom cursor */}
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-ring" ref={cursorRingRef} />

      {/* Loading screen */}
      <div className="loading-screen" ref={loadingScreenRef}>
        <div className="loading-logo">M3 GTR</div>
        <div className="loading-bar-wrap">
          <div className="loading-bar-fill" ref={loadingBarRef} />
        </div>
        <div className="loading-pct" ref={loadingPctRef}>0%</div>
      </div>

      {/* Fixed canvas (background) */}
      <div className="canvas-wrap">
        <canvas ref={canvasRef} />
      </div>

      {/* Progress bar */}
      <div className="progress-bar" ref={progressBarRef} />

      {/* Corner decorations */}
      <div className="corner-deco tl" />
      <div className="corner-deco tr" />
      <div className="corner-deco bl" />
      <div className="corner-deco br" />

      {/* Specs HUD */}
      <div className="specs-hud" ref={specsRef}>
        <div className="spec-item">
          <div className="spec-label">Top Speed</div>
          <div className="spec-value">301<span className="spec-unit">KM/H</span></div>
        </div>
        <div className="spec-item">
          <div className="spec-label">Acceleration</div>
          <div className="spec-value">1.8<span className="spec-unit">G</span></div>
        </div>
        <div className="spec-item">
          <div className="spec-label">0-100 KM/H</div>
          <div className="spec-value">3.4<span className="spec-unit">SEC</span></div>
        </div>
      </div>

      {/* Watermark */}
      <div className="watermark">
        <div className="wm-name">Made by Ratnesh Kumar Singh</div>
        <div className="wm-email">kumarsinghratnesh3@gmail.com</div>
      </div>

      {/* HUD */}
      <div className="hud">
        <div className="hud-dot" />
        <div className="hud-text" ref={hudTextRef}>SEQ-A  001 / 205</div>
        <div className="hud-dot" />
      </div>

      {/* Nav */}
      <nav className="nav">
        <div className="nav-logo" ref={navLogoRef}>M3 GTR</div>
        <ul className="nav-links" ref={navLinksRef}>
          <li><a href="#section-design">Design</a></li>
          <li><a href="#section-performance">Performance</a></li>
          <li><a href="#section-engineering">Engineering</a></li>
          <li><a href="#section-final">Reveal</a></li>
        </ul>
      </nav>

      {/* Scroll container — gives the page height so we can scrub */}
      <div className="scroll-container">

        {/* ── SECTION 1: Hero ───────────────────────────────── */}
        <section className="section" id="section-hero">
          <div className="section-content hero-content container" ref={heroContentRef}>
            <div className="hero-line" />
            <div className="hero-model">M3 GTR</div>
            <div className="hero-tagline">Pure Racing DNA</div>
          </div>

          {/* Scroll indicator */}
          <div className="section-content scroll-indicator" ref={scrollIndicatorRef}>
            <div className="scroll-line" />
            <div className="scroll-text">Scroll</div>
          </div>
        </section>


        {/* ── SECTION 2: Design ─────────────────────────────── */}

        <section className="section" id="section-design" style={{ height: '120vh' }}>
          <div className="section-overlay left-overlay" ref={sec2Ref}>
            <div className="section-num">02 — Design</div>
            <div className="section-title">Widebody<br />Aerodynamics</div>
            <div className="section-subtitle">Carbon Fiber. Track Geometry.</div>
          </div>
        </section>

        {/* ── SECTION 3: Performance ────────────────────────── */}
        <section className="section" id="section-performance" style={{ height: '200vh' }}>
          <div className="section-overlay right-overlay" ref={sec3Ref}>
            <div className="section-num">03 — Performance</div>
            <div className="section-title">Built For<br />The Track</div>
            <div className="section-subtitle">Slick Tyres. Racing Brakes.</div>
          </div>
        </section>

        {/* ── SECTION 4: Engineering ────────────────────────── */}
        <section className="section" id="section-engineering" style={{ height: '250vh' }}>
          <div className="section-overlay left-overlay" ref={sec4Ref}>
            <div className="section-num">04 — Engineering</div>
            <div className="section-title">Precision<br />Engineering</div>
            <div className="section-subtitle">Roll Cage. Race Blueprint.</div>
          </div>
        </section>

        {/* ── SECTION 5: Final Reveal ───────────────────────── */}
        <section className="section" id="section-final" style={{ height: '120vh' }}>
          <div className="section-overlay center-overlay" ref={finalRef}>
            <div className="final-title">Ultimate Driving<br />Machine</div>
            <button className="btn-explore" id="explore-btn">
              <span>Explore More</span>
            </button>
          </div>
        </section>

      </div>

      {/* Neon accent bar */}
      <div className="neon-bar" />
    </div>
  );
}
