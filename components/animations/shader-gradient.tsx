"use client";

import { useEffect, useRef, useState } from "react";

// A small flowing-gradient shader in raw WebGL (one full-screen triangle).
// It gives the look of ShaderGradient without three.js: the whole effect is a
// few kilobytes. It starts only on larger screens, after the page is idle,
// renders at a reduced resolution, and stops when it is off screen, the tab is
// hidden, or the visitor prefers reduced motion. The CSS gradient underneath is
// the fallback in every other case.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;
vec3 m(vec3 x){return x-floor(x*(1./289.))*289.;}
vec2 m(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 pm(vec3 x){return m(((x*34.)+1.)*x);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=m(i);
vec3 p=pm(pm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
vec3 q=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);q=q*q;q=q*q;
vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
q*=1.79284291400159-.85373472095314*(a0*a0+h*h);
vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(q,g);}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv;q.x*=r.x/r.y;
float a=sn(q*.9+vec2(t*.05,t*.03));float b=sn(q*1.6-vec2(t*.04,-t*.06)+a*.6);
float w=sn(q*.6+vec2(b,a)*.5+t*.02);
vec3 col=mix(c0,c1,smoothstep(-.6,.7,a+uv.x*.6));
col=mix(col,c2,smoothstep(.0,.9,b*.8+(1.-uv.y)*.35));
col=mix(col,c3,smoothstep(.35,1.,w)*.55);
float v=smoothstep(1.25,.2,length(uv-vec2(.62,.45)));
gl_FragColor=vec4(mix(c0,col,v),1.);}`;

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

const PALETTES: Record<"dark" | "light", RGB[]> = {
  dark: [hex("#08090c"), hex("#2a3fb8"), hex("#6d3fd6"), hex("#22d3ee")],
  light: [hex("#f5f6f8"), hex("#a9b8ff"), hex("#cdb9ff"), hex("#a5f0fb")],
};

export function ShaderGradient({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(max-width: 767px)").matches) return; // phones keep the CSS gradient
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let gl: WebGLRenderingContext | null = null;
    let raf = 0;
    let visible = true;
    let disposed = false;
    let last = 0;
    let observer: IntersectionObserver | undefined;
    let themeObserver: MutationObserver | undefined;
    let onVisibility: (() => void) | undefined;
    let onResize: (() => void) | undefined;
    let onMotion: (() => void) | undefined;

    const start = () => {
      if (disposed) return;
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
      const ctx = gl;

      const compile = (type: number, source: string) => {
        const shader = ctx.createShader(type)!;
        ctx.shaderSource(shader, source);
        ctx.compileShader(shader);
        return shader;
      };
      const program = ctx.createProgram()!;
      ctx.attachShader(program, compile(ctx.VERTEX_SHADER, VERT));
      ctx.attachShader(program, compile(ctx.FRAGMENT_SHADER, FRAG));
      ctx.linkProgram(program);
      if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) return;
      ctx.useProgram(program);

      ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const loc = ctx.getAttribLocation(program, "p");
      ctx.enableVertexAttribArray(loc);
      ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);

      const uRes = ctx.getUniformLocation(program, "r");
      const uTime = ctx.getUniformLocation(program, "t");
      const uColors = ["c0", "c1", "c2", "c3"].map((n) => ctx.getUniformLocation(program, n));

      const applyTheme = () => {
        const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
        PALETTES[theme].forEach((c, i) => ctx.uniform3f(uColors[i], c[0], c[1], c[2]));
      };
      const resize = () => {
        // Half resolution is plenty for a soft gradient and keeps the GPU cool.
        const scale = 0.5;
        const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
        const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          ctx.viewport(0, 0, w, h);
        }
        ctx.uniform2f(uRes, w, h);
      };
      const draw = (time: number) => {
        ctx.uniform1f(uTime, time / 1000);
        ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      };
      const loop = (time: number) => {
        raf = 0;
        if (!visible || document.hidden || reduced.matches) return;
        if (time - last >= 33) {
          last = time;
          draw(time);
        }
        raf = requestAnimationFrame(loop);
      };
      const wake = () => {
        if (!raf && visible && !document.hidden && !reduced.matches) raf = requestAnimationFrame(loop);
      };

      applyTheme();
      resize();
      draw(12000); // one still frame — all that reduced motion ever shows
      setReady(true);

      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
      });
      observer.observe(canvas);
      themeObserver = new MutationObserver(() => {
        applyTheme();
        draw(performance.now());
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      onVisibility = wake;
      onResize = () => {
        resize();
        draw(performance.now());
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("resize", onResize, { passive: true });
      onMotion = wake;
      reduced.addEventListener("change", onMotion);
      wake();
    };

    // Wait until the browser is idle so the shader never competes with the first paint.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 600);

    return () => {
      disposed = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(raf);
      observer?.disconnect();
      themeObserver?.disconnect();
      if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
      if (onResize) window.removeEventListener("resize", onResize);
      if (onMotion) reduced.removeEventListener("change", onMotion);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1.2s ease" }}
    />
  );
}
