"use client";

/**
 * Immersive 3D nebula background driven by WebGL.
 *
 * Continuously animated space scene like cinematic hero backgrounds:
 *  - Flowing volumetric nebula clouds
 *  - 3 parallax star layers with twinkle
 *  - Slow camera drift through space
 *  - Optimized: ~20 noise samples per pixel (not 200+)
 */

import { useEffect, useRef } from "react";

interface NebulaBackgroundProps {
  className?: string;
}

const VERT = `attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0,1);}`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_t;

// Fast hash + noise
vec2 hash22(vec2 p){
  p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
  return fract(sin(p)*43758.5453);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}

float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}

// FBM: only 4 octaves for speed
float fbm4(vec2 p){
  float v=0.0,a=0.5;
  mat2 rot=mat2(0.8,-0.6,0.6,0.8);
  for(int i=0;i<4;i++){
    v+=a*noise(p);
    p=rot*p*2.02;
    a*=0.5;
  }
  return v;
}

// Simple domain warp (1 level, not 3)
float wfbm(vec2 p){
  vec2 q=vec2(fbm4(p),fbm4(p+vec2(5.2,1.3)));
  return fbm4(p+2.5*q);
}

// Star layer
float stars(vec2 uv,float scale,float thresh,float t){
  vec2 id=floor(uv*scale);
  vec2 gv=fract(uv*scale)-0.5;
  float b=0.0;
  for(int y=-1;y<=1;y++)
  for(int x=-1;x<=1;x++){
    vec2 off=vec2(float(x),float(y));
    vec2 cell=id+off;
    vec2 rnd=hash22(cell);
    if(rnd.x<thresh)continue;
    vec2 sp=off+rnd-0.5-gv;
    float d=length(sp);
    float sz=mix(0.01,0.045,(rnd.x-thresh)/(1.0-thresh));
    float twinkle=0.65+0.35*sin(t*(1.5+rnd.y*5.0)+rnd.x*80.0);
    b+=smoothstep(sz,0.0,d)*twinkle;
    b+=smoothstep(sz*3.5,0.0,d)*0.25*twinkle;
  }
  return b;
}

void main(){
  vec2 uv=gl_FragCoord.xy/u_res;
  float asp=u_res.x/u_res.y;
  float t=u_t;

  // Camera drift
  vec2 drift=vec2(sin(t*0.12)*0.06,cos(t*0.09)*0.04);

  // Nebula band: animated S-curve
  float curve=0.48+0.18*sin(uv.x*5.03-0.4+t*0.08)
                  +0.06*sin(uv.x*10.05+1.0-t*0.05);
  float rawD=(uv.x*0.55+uv.y*0.45)-curve;
  float bDist=abs(rawD);
  float bw=0.14+0.04*sin(uv.x*4.5+t*0.15);
  float band=smoothstep(bw,0.0,bDist);

  // Flowing clouds
  vec2 np=vec2(uv.x*asp,uv.y)*2.8+drift;
  float c1=wfbm(np+vec2(t*0.06,t*0.04));
  float c2=fbm4(np*1.8+vec2(-t*0.05,t*0.03)+3.1);
  float c3=fbm4(np*3.2+vec2(t*0.03,-t*0.04)+7.7);

  float density=band*(0.25+0.75*c1)*(0.5+0.5*c2);

  // Dust lanes
  float dust=fbm4(np*2.0+vec2(t*0.04,t*0.03)+11.0);
  float dark=band>0.2?max(0.0,(dust-0.45)*3.0)*band:0.0;
  dark=min(1.0,dark+max(0.0,(c3-0.5)*3.0)*band*0.2);

  // Color
  float coreP=max(0.0,1.0-bDist/(bw*0.35));
  coreP*=coreP;

  vec3 col=coreP*density*vec3(0.90,0.80,0.68);
  col+=band*density*vec3(0.38,0.22,0.58)*(0.6+0.4*c2);
  float edge=max(0.0,bDist/bw-0.5)*2.0;
  col+=edge*density*vec3(0.12,0.18,0.35);
  col+=max(0.0,c2-0.48)*3.0*density*band*vec3(0.60,0.32,0.08);
  col+=max(0.0,c3-0.55)*3.5*density*band*0.35*vec3(0.70,0.18,0.40);
  col+=max(0.0,c1-0.55)*2.5*density*band*0.25*vec3(0.08,0.52,0.58);

  col+=vec3(0.008,0.008,0.022);
  col*=(1.0-dark*0.8);
  vec2 vc=(uv-0.5)*2.0;
  col*=1.0-0.32*dot(vc,vc);

  // Stars: 3 parallax layers
  vec2 s1=uv+drift*0.15;
  vec2 s2=uv+drift*0.5;
  vec2 s3=uv+drift*1.0;
  float st=0.0;
  st+=stars(s1,100.0,0.985,t)*0.3;
  st+=stars(s2,50.0,0.975,t)*0.5;
  st+=stars(s3,20.0,0.980,t)*0.8;

  float tmp=noise(uv*40.0);
  vec3 sc=tmp<0.15?vec3(1,.7,.5):tmp<0.3?vec3(.7,.75,1.):tmp<0.4?vec3(.85,.75,1.):vec3(1,.98,.95);
  col+=st*sc;

  col=col/(1.0+col*0.25);

  gl_FragColor=vec4(col,1);
}
`;

export default function NebulaBackground({ className }: NebulaBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const canvasElement = canvas;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glContext = canvasElement.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "default",
    });
    if (!glContext) return;
    const gl = glContext;

    function makeShader(type: number, source: string) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    }

    const vertexShader = makeShader(gl.VERTEX_SHADER, VERT);
    const fragmentShader = makeShader(gl.FRAGMENT_SHADER, FRAG);
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "u_res");
    const timeLocation = gl.getUniformLocation(program, "u_t");

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvasElement.getBoundingClientRect();
      const width = Math.max(Math.round(rect.width), 1);
      const height = Math.max(Math.round(rect.height), 1);
      const scale = width < 768 ? 0.3 : 0.4;
      const renderWidth = Math.round(width * dpr * scale);
      const renderHeight = Math.round(height * dpr * scale);

      canvasElement.width = renderWidth;
      canvasElement.height = renderHeight;
      gl.viewport(0, 0, renderWidth, renderHeight);
      if (resolutionLocation) {
        gl.uniform2f(resolutionLocation, renderWidth, renderHeight);
      }
    }

    function renderFrame(timeSeconds: number) {
      if (timeLocation) {
        gl.uniform1f(timeLocation, timeSeconds);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const startTime = performance.now();
    let lastFrame = 0;
    let fps = prefersReducedMotion ? 0 : 30;

    function loop(now: number) {
      raf = window.requestAnimationFrame(loop);
      if (now - lastFrame < 1000 / fps) return;
      lastFrame = now;
      renderFrame((now - startTime) / 1000);
    }

    const onVisibilityChange = () => {
      fps = document.hidden ? 4 : 30;
    };

    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      raf = window.requestAnimationFrame(loop);
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      if (!prefersReducedMotion) {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className ?? "fixed inset-0 z-0 h-full w-full pointer-events-none"}
      style={{ imageRendering: "auto" }}
    />
  );
}
