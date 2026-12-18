import { createProgram } from './gl-utils.js';

/**
 * Fullscreen WebGL2 shader pass with DPR capping, smoothed pointer input,
 * scroll uniform, pause/resume, quality toggle, and FPS telemetry callback.
 */
export async function initBackgroundPass(canvas, { onTelemetry } = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    console.warn('[WebGL2] Context unavailable; falling back to CSS backdrop.');
    return null;
  }

  const [vertSrc, fragSrc] = await Promise.all([
    fetch('./shaders/fullscreen.vert').then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} loading fullscreen.vert`);
      return r.text();
    }),
    fetch('./shaders/background.frag').then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} loading background.frag`);
      return r.text();
    }),
  ]);

  const program = createProgram(gl, vertSrc, fragSrc);

  // Empty VAO required by WebGL2 core profile even for bufferless drawArrays
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const uniforms = {
    time: gl.getUniformLocation(program, 'u_time'),
    resolution: gl.getUniformLocation(program, 'u_resolution'),
    mouse: gl.getUniformLocation(program, 'u_mouse'),
    scroll: gl.getUniformLocation(program, 'u_scroll'),
    quality: gl.getUniformLocation(program, 'u_quality'),
  };

  const state = {
    paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    quality: 1.0,
    elapsed: 0,
    lastTime: performance.now(),
    targetMouse: { x: 0.5, y: 0.5 },
    smoothMouse: { x: 0.5, y: 0.5 },
    frames: 0,
    fpsAccum: 0,
    lastTelemetry: performance.now(),
  };

  function resize() {
    const maxDpr = state.quality > 0.75 ? 2 : 1;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      state.targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
      state.targetMouse.y = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  resize();

  function renderOneFrame(scrollNorm) {
    gl.useProgram(program);
    gl.uniform1f(uniforms.time, state.elapsed);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.mouse, state.smoothMouse.x, state.smoothMouse.y);
    gl.uniform1f(uniforms.scroll, scrollNorm);
    gl.uniform1f(uniforms.quality, state.quality);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Render initial static frame even if reduced motion is enabled
  renderOneFrame(0);

  function loop(now) {
    const dtMs = Math.min(now - state.lastTime, 100);
    state.lastTime = now;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (!document.hidden && !state.paused) {
      state.elapsed += dtMs * 0.001;

      // Exponential smoothing for pointer uniform
      const lerpFactor = 1.0 - Math.exp(-dtMs * 0.008);
      state.smoothMouse.x += (state.targetMouse.x - state.smoothMouse.x) * lerpFactor;
      state.smoothMouse.y += (state.targetMouse.y - state.smoothMouse.y) * lerpFactor;

      renderOneFrame(scrollNorm);

      state.frames += 1;
      state.fpsAccum += dtMs;
      if (now - state.lastTelemetry >= 250 && onTelemetry) {
        const avgMs = state.fpsAccum / Math.max(1, state.frames);
        onTelemetry({
          fps: Math.round(1000 / Math.max(0.1, avgMs)),
          frameMs: avgMs.toFixed(1),
          width: canvas.width,
          height: canvas.height,
          scroll: scrollNorm.toFixed(2),
        });
        state.frames = 0;
        state.fpsAccum = 0;
        state.lastTelemetry = now;
      }
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);

  return {
    togglePause() {
      state.paused = !state.paused;
      return state.paused;
    },
    toggleQuality() {
      state.quality = state.quality > 0.75 ? 0.5 : 1.0;
      resize();
      return state.quality;
    },
    isPaused: () => state.paused,
  };
}
