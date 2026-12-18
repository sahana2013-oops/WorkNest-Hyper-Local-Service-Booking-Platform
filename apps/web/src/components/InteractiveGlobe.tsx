import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Activity, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export interface CityPoint {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  gigs: number;
  pros: number;
  avgWage: string;
  avgDispatch: string;
  featuredSkill: string;
}

export const INDIAN_CITIES: CityPoint[] = [
  { id: 'blr', name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946, gigs: 42, pros: 86, avgWage: '₹450-₹850/hr', avgDispatch: '18 min', featuredSkill: 'Smart Home & Electrical' },
  { id: 'bom', name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, gigs: 38, pros: 74, avgWage: '₹500-₹950/hr', avgDispatch: '22 min', featuredSkill: 'Plumbing & Leak Repair' },
  { id: 'del', name: 'Delhi NCR', state: 'Capital Region', lat: 28.6139, lng: 77.209, gigs: 45, pros: 92, avgWage: '₹420-₹800/hr', avgDispatch: '20 min', featuredSkill: 'AC Foam Jet & HVAC' },
  { id: 'hyd', name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867, gigs: 29, pros: 61, avgWage: '₹400-₹750/hr', avgDispatch: '24 min', featuredSkill: 'Carpentry & Furniture' },
  { id: 'che', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, gigs: 24, pros: 53, avgWage: '₹380-₹700/hr', avgDispatch: '25 min', featuredSkill: 'Deep Cleaning & Scrub' },
  { id: 'pnq', name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, gigs: 31, pros: 58, avgWage: '₹400-₹780/hr', avgDispatch: '21 min', featuredSkill: 'Appliance Diagnostics' },
  { id: 'ccu', name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639, gigs: 22, pros: 48, avgWage: '₹350-₹650/hr', avgDispatch: '26 min', featuredSkill: 'Painting & Masonry' },
  { id: 'amd', name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714, gigs: 19, pros: 42, avgWage: '₹380-₹720/hr', avgDispatch: '23 min', featuredSkill: 'Locksmith & Security' },
];

const DISPATCH_ARCS: [string, string][] = [
  ['blr', 'bom'],
  ['bom', 'del'],
  ['del', 'blr'],
  ['hyd', 'che'],
  ['blr', 'hyd'],
  ['pnq', 'amd'],
  ['ccu', 'del'],
  ['bom', 'pnq'],
];

const VS_SOURCE = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FS_SOURCE = `
precision highp float;
varying vec2 vUv;

uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uRotX;
uniform float uRotY;
uniform float uTime;
uniform sampler2D uSatellite;
uniform sampler2D uNightLights;
uniform float uIsDark;
uniform float uTexturesLoaded;

#define PI 3.141592653589793

void main() {
  vec2 pixelPos = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
  vec2 diff = pixelPos - uCenter;
  float dist = length(diff);

  float outerRim = uRadius * 1.30;

  // Atmospheric outer corona halo (Rayleigh scattering)
  if (dist > uRadius) {
    if (dist < outerRim) {
      float t = (dist - uRadius) / (outerRim - uRadius);
      float glow = pow(1.0 - t, 2.5);
      vec3 hazeColor = mix(vec3(0.08, 0.72, 0.58), vec3(0.05, 0.50, 0.85), 0.40);
      if (uIsDark < 0.5) {
        hazeColor = vec3(0.03, 0.58, 0.42);
      }
      gl_FragColor = vec4(hazeColor, glow * (uIsDark > 0.5 ? 0.42 : 0.32));
      return;
    }
    discard;
  }

  // Calculate 3D sphere point normal
  float nx = diff.x / uRadius;
  float ny = -diff.y / uRadius;
  float r2 = nx * nx + ny * ny;
  float nz = sqrt(max(0.0, 1.0 - r2));

  // Invert rotX (pitch angle)
  float cosX = cos(uRotX);
  float sinX = sin(uRotX);
  float y3 = ny * cosX + nz * sinX;
  float z3 = -ny * sinX + nz * cosX;
  float x3 = nx;

  // Convert to latitude & longitude
  float lat = asin(clamp(y3, -1.0, 1.0));
  float theta = atan(z3, -x3);
  float lng = (theta - uRotY) - PI;

  // Equirectangular UV coordinates
  vec2 texUv = vec2(
    fract(lng / (2.0 * PI) + 0.5),
    clamp(0.5 - lat / PI, 0.001, 0.999)
  );

  vec3 dayColor;
  vec3 nightColor;

  if (uTexturesLoaded > 0.5) {
    dayColor = texture2D(uSatellite, texUv).rgb;
    vec3 rawNight = texture2D(uNightLights, texUv).rgb;
    
    // Extract luminous city clusters above dark oceans
    float lightIntensity = max(rawNight.r, max(rawNight.g, rawNight.b));
    vec3 cityGlow = rawNight * vec3(1.45, 1.25, 0.75);
    
    // Night side terrain ambient visibility
    vec3 nightBase = dayColor * 0.05;
    nightColor = nightBase + cityGlow * smoothstep(0.07, 0.32, lightIntensity) * 1.6;
  } else {
    // Clean ocean & atmospheric base while JPEG textures finish decoding (zero square blocks)
    dayColor = vec3(0.05, 0.19, 0.28);
    nightColor = vec3(0.02, 0.07, 0.12);
  }

  // Sun Direction Vector (angled from upper-right / front-right)
  vec3 sunDir = normalize(vec3(0.65, 0.40, 0.65));
  float NdotL = dot(vec3(nx, ny, nz), sunDir);
  float dayFactor = smoothstep(-0.25, 0.25, NdotL);

  // Ocean Specular Glint (sun sheen on water)
  float isOcean = smoothstep(0.14, 0.0, dayColor.r - dayColor.b * 0.45);
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(sunDir + viewDir);
  float spec = pow(max(0.0, dot(vec3(nx, ny, nz), halfVec)), 24.0) * isOcean * dayFactor;
  vec3 surfaceDay = dayColor + vec3(0.4, 0.6, 0.7) * spec * 0.45;

  // Blend day and night
  vec3 planetColor = mix(nightColor, surfaceDay, dayFactor);

  // Rayleigh Atmospheric Limb Scattering (ISS astronaut limb haze)
  float limb = 1.0 - nz;
  float atmosIntensity = pow(limb, 3.0);
  vec3 atmosGlow = mix(vec3(0.10, 0.75, 0.90), vec3(0.08, 0.90, 0.62), 0.45);
  planetColor = mix(planetColor, atmosGlow, atmosIntensity * 0.58);

  // Subtle ambient tone adaptation for Woody Green theme
  if (uIsDark < 0.5) {
    planetColor = mix(planetColor, vec3(0.96, 0.98, 0.96), 0.05);
  }

  // Smooth anti-aliased sphere edge
  float edgeDist = uRadius - dist;
  float alpha = clamp(edgeDist * 1.5, 0.0, 1.0);

  gl_FragColor = vec4(planetColor, alpha);
}
`;

export default function InteractiveGlobe() {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedCity, setSelectedCity] = useState<CityPoint>(INDIAN_CITIES[0]);
  const [hoveredCity, setHoveredCity] = useState<CityPoint | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const selectedCityRef = useRef<CityPoint>(INDIAN_CITIES[0]);
  const hoveredCityRef = useRef<CityPoint | null>(null);
  selectedCityRef.current = selectedCity;
  hoveredCityRef.current = hoveredCity;

  // Center dead-center on India: lat ~20°N (0.35 rad), lng 78°E (-2.932 rad)
  const targetRotYRef = useRef<number>(-2.932);
  const targetRotXRef = useRef<number>(0.35);
  const curRotYRef = useRef<number>(-2.932);
  const curRotXRef = useRef<number>(0.35);

  const isDraggingRef = useRef<boolean>(false);
  const lastMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isAutoSpinningRef = useRef<boolean>(true);
  const lastScrollYRef = useRef<number>(0);
  const autoSpinTimerRef = useRef<number | null>(null);

  // Smooth scroll rotates the monumental satellite Earth with momentum
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const delta = scrollY - lastScrollYRef.current;
          lastScrollYRef.current = scrollY;

          if (isAutoSpinningRef.current && !isDraggingRef.current) {
            targetRotYRef.current += delta * 0.0035;
            targetRotXRef.current = Math.max(
              -0.55,
              Math.min(0.55, 0.35 + Math.sin(scrollY * 0.001) * 0.20)
            );
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const flyToCity = (city: CityPoint) => {
    selectedCityRef.current = city;
    setSelectedCity(city);
    isAutoSpinningRef.current = false;
    const rawTargetLng = -((city.lng + 90.0) * Math.PI) / 180;
    const twoPi = Math.PI * 2;
    let delta = (rawTargetLng - curRotYRef.current) % twoPi;
    if (delta > Math.PI) delta -= twoPi;
    if (delta < -Math.PI) delta += twoPi;
    targetRotYRef.current = curRotYRef.current + delta;
    targetRotXRef.current = ((city.lat * Math.PI) / 180) * 0.7;

    if (autoSpinTimerRef.current) {
      window.clearTimeout(autoSpinTimerRef.current);
    }
    autoSpinTimerRef.current = window.setTimeout(() => {
      isAutoSpinningRef.current = true;
    }, 6000);
  };

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!glCanvas || !overlayCanvas) return;

    const overlayCtx = overlayCanvas.getContext('2d');
    if (!overlayCtx) return;

    // Initialize WebGL for Photorealistic Satellite Earth
    let gl = glCanvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) {
      gl = glCanvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    }

    let program: WebGLProgram | null = null;
    let satTexture: WebGLTexture | null = null;
    let nightTexture: WebGLTexture | null = null;
    let texturesLoaded = false;

    if (gl) {
      // Create Quad Shader Program
      const compileShader = (type: number, src: string) => {
        const shader = gl!.createShader(type)!;
        gl!.shaderSource(shader, src);
        gl!.compileShader(shader);
        if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
          console.error(gl!.getShaderInfoLog(shader));
          return null;
        }
        return shader;
      };

      const vs = compileShader(gl.VERTEX_SHADER, VS_SOURCE);
      const fs = compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);

      if (vs && fs) {
        program = gl.createProgram()!;
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
      }

      // Setup Fullscreen Quad
      const positionBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      // Load NASA Satellite Textures
      const createTexture = (imgSrc: string, onLoaded: () => void) => {
        const texture = gl!.createTexture()!;
        gl!.bindTexture(gl!.TEXTURE_2D, texture);
        gl!.texImage2D(
          gl!.TEXTURE_2D,
          0,
          gl!.RGBA,
          1,
          1,
          0,
          gl!.RGBA,
          gl!.UNSIGNED_BYTE,
          new Uint8Array([20, 40, 60, 255])
        );

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = imgSrc;
        img.onload = () => {
          if (!gl) return;
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          onLoaded();
        };
        return texture;
      };

      let loadedCount = 0;
      const checkLoaded = () => {
        loadedCount++;
        if (loadedCount >= 2) {
          texturesLoaded = true;
        }
      };

      satTexture = createTexture('/earth/satellite.jpg', checkLoaded);
      nightTexture = createTexture('/earth/night_lights.jpg', checkLoaded);
    }

    let animId: number;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = glCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;

      glCanvas.width = width * dpr;
      glCanvas.height = height * dpr;

      overlayCanvas.width = width * dpr;
      overlayCanvas.height = height * dpr;
      overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (gl) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    // Subtle Twinkling Space Particles
    const stars: { x: number; y: number; r: number; phase: number }[] = [];
    for (let i = 0; i < 48; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.3,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.016;

      if (isAutoSpinningRef.current && !isDraggingRef.current) {
        targetRotYRef.current += 0.0010;
      }
      curRotYRef.current += (targetRotYRef.current - curRotYRef.current) * 0.07;
      curRotXRef.current += (targetRotXRef.current - curRotXRef.current) * 0.07;

      const cx = width / 2;
      const cy = height / 2;
      // Grand Satellite Earth Radius filling the hero canvas
      const radius = Math.min(width, height) * 0.44;
      const isDark = document.documentElement.classList.contains('dark');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // --- 1. RENDER WEBGL SATELLITE EARTH ---
      if (gl && program) {
        gl.useProgram(program);

        const aPosition = gl.getAttribLocation(program, 'aPosition');
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), width * dpr, height * dpr);
        gl.uniform2f(gl.getUniformLocation(program, 'uCenter'), cx * dpr, cy * dpr);
        gl.uniform1f(gl.getUniformLocation(program, 'uRadius'), radius * dpr);
        gl.uniform1f(gl.getUniformLocation(program, 'uRotX'), curRotXRef.current);
        gl.uniform1f(gl.getUniformLocation(program, 'uRotY'), curRotYRef.current);
        gl.uniform1f(gl.getUniformLocation(program, 'uTime'), time);
        gl.uniform1f(gl.getUniformLocation(program, 'uIsDark'), isDark ? 1.0 : 0.0);
        gl.uniform1f(gl.getUniformLocation(program, 'uTexturesLoaded'), texturesLoaded ? 1.0 : 0.0);

        if (satTexture) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, satTexture);
          gl.uniform1i(gl.getUniformLocation(program, 'uSatellite'), 0);
        }
        if (nightTexture) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, nightTexture);
          gl.uniform1i(gl.getUniformLocation(program, 'uNightLights'), 1);
        }

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // --- 2. RENDER 2D OVERLAY (BEACONS, ARCS, SATELLITE, LABELS) ---
      overlayCtx.clearRect(0, 0, width, height);

      // Background Twinkling Stars in Cosmos
      stars.forEach((star) => {
        const starX = star.x * width;
        const starY = star.y * height;
        const distFromCenter = Math.hypot(starX - cx, starY - cy);
        if (distFromCenter < radius * 1.1) return;

        const alpha = 0.2 + 0.45 * Math.sin(time * 1.5 + star.phase);
        overlayCtx.fillStyle = isDark
          ? `rgba(167, 243, 208, ${alpha})`
          : `rgba(5, 150, 105, ${alpha * 0.5})`;
        overlayCtx.beginPath();
        overlayCtx.arc(starX, starY, star.r, 0, Math.PI * 2);
        overlayCtx.fill();
      });

      // 3D Projection Helper
      const project = (lat: number, lng: number, alt: number = 0) => {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lng + 180) * (Math.PI / 180) + curRotYRef.current;
        const r = radius * (1 + alt);

        const x3 = -r * Math.sin(phi) * Math.cos(theta);
        const z3 = r * Math.sin(phi) * Math.sin(theta);
        const y3 = r * Math.cos(phi);

        const cosX = Math.cos(curRotXRef.current);
        const sinX = Math.sin(curRotXRef.current);
        const yNew = y3 * cosX - z3 * sinX;
        const zNew = y3 * sinX + z3 * cosX;

        return {
          px: cx + x3,
          py: cy - yNew,
          pz: zNew,
          visible: zNew > 0,
        };
      };

      // Inclined Orbital Satellite Ring
      const orbitAlt = 0.16;
      overlayCtx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(5, 150, 105, 0.22)';
      overlayCtx.lineWidth = 1;
      overlayCtx.setLineDash([4, 4]);
      overlayCtx.beginPath();
      let orbStarted = false;
      for (let a = 0; a <= 360; a += 6) {
        const rad = (a * Math.PI) / 180;
        const pt = project(Math.sin(rad) * 45, Math.cos(rad) * 180, orbitAlt);
        if (pt.visible) {
          if (!orbStarted) {
            overlayCtx.moveTo(pt.px, pt.py);
            orbStarted = true;
          } else {
            overlayCtx.lineTo(pt.px, pt.py);
          }
        } else {
          orbStarted = false;
        }
      }
      overlayCtx.stroke();
      overlayCtx.setLineDash([]);

      // Orbiting High-Tech Satellite with Solar Wings & Radar Beam
      const satAngle = time * 0.85;
      const satPt = project(Math.sin(satAngle) * 45, Math.cos(satAngle) * 180, orbitAlt);
      if (satPt.visible) {
        // Scanning Projection Beam down to surface
        const groundPt = project(Math.sin(satAngle) * 45, Math.cos(satAngle) * 180, 0);
        if (groundPt.visible) {
          const beamGrad = overlayCtx.createLinearGradient(satPt.px, satPt.py, groundPt.px, groundPt.py);
          beamGrad.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
          beamGrad.addColorStop(1, 'rgba(0, 240, 255, 0.0)');
          overlayCtx.strokeStyle = beamGrad;
          overlayCtx.lineWidth = 1.8;
          overlayCtx.setLineDash([3, 3]);
          overlayCtx.beginPath();
          overlayCtx.moveTo(satPt.px, satPt.py);
          overlayCtx.lineTo(groundPt.px, groundPt.py);
          overlayCtx.stroke();
          overlayCtx.setLineDash([]);
        }

        // Satellite Body & Golden Solar Panels
        overlayCtx.fillStyle = '#00F0FF';
        overlayCtx.beginPath();
        overlayCtx.arc(satPt.px, satPt.py, 4, 0, Math.PI * 2);
        overlayCtx.fill();

        // Solar Arrays
        overlayCtx.fillStyle = '#FBBF24';
        overlayCtx.fillRect(satPt.px - 10, satPt.py - 2, 6, 4);
        overlayCtx.fillRect(satPt.px + 4, satPt.py - 2, 6, 4);

        // Radar Pulse Ring
        const satPulse = (time * 3) % 1;
        overlayCtx.strokeStyle = `rgba(0, 240, 255, ${1 - satPulse})`;
        overlayCtx.lineWidth = 1.2;
        overlayCtx.beginPath();
        overlayCtx.arc(satPt.px, satPt.py, 4 + satPulse * 12, 0, Math.PI * 2);
        overlayCtx.stroke();
      }

      // Live Hyper-Local Corridors: Golden & Cyan Bezier Telemetry Arcs
      const cityMap = new Map(INDIAN_CITIES.map((c) => [c.id, c]));

      DISPATCH_ARCS.forEach(([fromId, toId], arcIdx) => {
        const c1 = cityMap.get(fromId);
        const c2 = cityMap.get(toId);
        if (!c1 || !c2) return;

        const arcPoints: { px: number; py: number; visible: boolean }[] = [];
        const steps = 28;
        let anyVisible = false;

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const curLat = c1.lat + (c2.lat - c1.lat) * t;
          const curLng = c1.lng + (c2.lng - c1.lng) * t;
          // Parabolic orbital apex
          const alt = Math.sin(t * Math.PI) * 0.16;
          const pt = project(curLat, curLng, alt);
          arcPoints.push(pt);
          if (pt.visible) anyVisible = true;
        }

        if (anyVisible) {
          // Dual-Tone Golden & Cyan Telemetry Corridor
          const grad = overlayCtx.createLinearGradient(
            arcPoints[0].px,
            arcPoints[0].py,
            arcPoints[arcPoints.length - 1].px,
            arcPoints[arcPoints.length - 1].py
          );
          grad.addColorStop(0, 'rgba(251, 191, 36, 0.45)');   // Golden Amber
          grad.addColorStop(0.5, 'rgba(0, 240, 255, 0.65)');  // Electric Cyan
          grad.addColorStop(1, 'rgba(251, 191, 36, 0.45)');   // Golden Amber

          overlayCtx.strokeStyle = grad;
          overlayCtx.lineWidth = 1.6;
          overlayCtx.beginPath();
          let started = false;
          for (let i = 0; i < arcPoints.length; i++) {
            if (arcPoints[i].visible) {
              if (!started) {
                overlayCtx.moveTo(arcPoints[i].px, arcPoints[i].py);
                started = true;
              } else {
                overlayCtx.lineTo(arcPoints[i].px, arcPoints[i].py);
              }
            } else {
              started = false;
            }
          }
          overlayCtx.stroke();

          // High-Velocity Photon Data Packet with Trailing Ion Wake
          const packetSpeed = 0.42;
          const packetProgress = (time * packetSpeed + arcIdx * 0.22) % 1;
          const targetIndex = Math.floor(packetProgress * (arcPoints.length - 1));
          const pPt = arcPoints[targetIndex];

          if (pPt && pPt.visible) {
            // Trailing Comet Tail
            for (let tail = 1; tail <= 4; tail++) {
              const tailIdx = Math.max(0, targetIndex - tail);
              const tPt = arcPoints[tailIdx];
              if (tPt && tPt.visible) {
                const tailAlpha = (1 - tail / 5) * 0.55;
                overlayCtx.fillStyle = `rgba(0, 240, 255, ${tailAlpha})`;
                overlayCtx.beginPath();
                overlayCtx.arc(tPt.px, tPt.py, 3 - tail * 0.5, 0, Math.PI * 2);
                overlayCtx.fill();
              }
            }

            // Glowing Golden Core & Cyan Aura
            overlayCtx.fillStyle = '#FFFFFF';
            overlayCtx.beginPath();
            overlayCtx.arc(pPt.px, pPt.py, 3.2, 0, Math.PI * 2);
            overlayCtx.fill();

            overlayCtx.fillStyle = 'rgba(251, 191, 36, 0.85)';
            overlayCtx.beginPath();
            overlayCtx.arc(pPt.px, pPt.py, 6.5, 0, Math.PI * 2);
            overlayCtx.fill();

            // Landing Impact Pulse Ring when packet reaches destination
            if (packetProgress > 0.88) {
              const destPt = arcPoints[arcPoints.length - 1];
              if (destPt && destPt.visible) {
                const impactProgress = (packetProgress - 0.88) / 0.12;
                overlayCtx.strokeStyle = `rgba(251, 191, 36, ${1 - impactProgress})`;
                overlayCtx.lineWidth = 1.8;
                overlayCtx.beginPath();
                overlayCtx.arc(destPt.px, destPt.py, 4 + impactProgress * 18, 0, Math.PI * 2);
                overlayCtx.stroke();
              }
            }
          }
        }
      });

      // Indian City Hub Beacons & Floating Badges
      INDIAN_CITIES.forEach((city) => {
        const pt = project(city.lat, city.lng);
        if (!pt.visible) return;

        const isSelected = selectedCityRef.current.id === city.id;
        const isHovered = hoveredCityRef.current?.id === city.id;

        const ripple1 = (time * 1.5 + city.lat * 0.1) % 1;
        const ripple2 = (ripple1 + 0.5) % 1;

        // Radar Ripple Rings
        overlayCtx.strokeStyle = isDark
          ? `rgba(52, 211, 153, ${1 - ripple1})`
          : `rgba(5, 150, 105, ${1 - ripple1})`;
        overlayCtx.lineWidth = 1.5;
        overlayCtx.beginPath();
        overlayCtx.arc(pt.px, pt.py, 4 + ripple1 * (isSelected ? 24 : 15), 0, Math.PI * 2);
        overlayCtx.stroke();

        overlayCtx.strokeStyle = isDark
          ? `rgba(251, 191, 36, ${1 - ripple2})`
          : `rgba(217, 119, 6, ${1 - ripple2})`;
        overlayCtx.beginPath();
        overlayCtx.arc(pt.px, pt.py, 4 + ripple2 * (isSelected ? 24 : 15), 0, Math.PI * 2);
        overlayCtx.stroke();

        // Central City Core Point
        overlayCtx.fillStyle = isSelected
          ? '#F59E0B'
          : isHovered
          ? '#34D399'
          : isDark
          ? '#10B981'
          : '#059669';
        overlayCtx.beginPath();
        overlayCtx.arc(pt.px, pt.py, isSelected ? 6 : 4.5, 0, Math.PI * 2);
        overlayCtx.fill();

        overlayCtx.strokeStyle = '#FFFFFF';
        overlayCtx.lineWidth = 1.5;
        overlayCtx.stroke();

        // City Name Pill Badge (visible when facing viewer)
        if (pt.pz > radius * 0.20) {
          overlayCtx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
          const text = city.name;
          const textWidth = overlayCtx.measureText(text).width;
          const badgeX = pt.px + 10;
          const badgeY = pt.py - 12;

          overlayCtx.fillStyle = isDark ? 'rgba(11, 27, 19, 0.94)' : 'rgba(255, 255, 255, 0.94)';
          overlayCtx.strokeStyle = isSelected
            ? '#F59E0B'
            : isDark
            ? 'rgba(52, 211, 153, 0.50)'
            : 'rgba(5, 150, 105, 0.40)';
          overlayCtx.lineWidth = 1;

          const padX = 7;
          overlayCtx.beginPath();
          overlayCtx.roundRect(badgeX - padX, badgeY - 11, textWidth + padX * 2, 18, 9);
          overlayCtx.fill();
          overlayCtx.stroke();

          overlayCtx.fillStyle = isDark ? '#F0FDF4' : '#0D2318';
          overlayCtx.fillText(text, badgeX, badgeY + 2);
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();

    // Mouse & Touch Interaction
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      isAutoSpinningRef.current = false;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = overlayCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      if (isDraggingRef.current) {
        const dx = e.clientX - lastMousePosRef.current.x;
        const dy = e.clientY - lastMousePosRef.current.y;
        targetRotYRef.current += dx * 0.006;
        targetRotXRef.current = Math.max(
          -0.75,
          Math.min(0.75, targetRotXRef.current - dy * 0.006)
        );
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
      } else {
        let matched: CityPoint | null = null;
        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(width, height) * 0.44;

        INDIAN_CITIES.forEach((c) => {
          const phi = (90 - c.lat) * (Math.PI / 180);
          const theta = (c.lng + 180) * (Math.PI / 180) + curRotYRef.current;
          const x3 = -radius * Math.sin(phi) * Math.cos(theta);
          const z3 = radius * Math.sin(phi) * Math.sin(theta);
          const y3 = radius * Math.cos(phi);

          const cosX = Math.cos(curRotXRef.current);
          const sinX = Math.sin(curRotXRef.current);
          const yNew = y3 * cosX - z3 * sinX;
          const zNew = y3 * sinX + z3 * cosX;

          if (zNew > 0) {
            const px = cx + x3;
            const py = cy - yNew;
            if (Math.hypot(mouseX - px, mouseY - py) < 24) {
              matched = c;
              setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
            }
          }
        });

        setHoveredCity(matched);
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
      setTimeout(() => {
        isAutoSpinningRef.current = true;
      }, 4000);
    };

    overlayCanvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      overlayCanvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (autoSpinTimerRef.current) window.clearTimeout(autoSpinTimerRef.current);
      if (gl) {
        if (satTexture) gl.deleteTexture(satTexture);
        if (nightTexture) gl.deleteTexture(nightTexture);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center select-none relative">
      {/* Monumental 3D Satellite Earth Viewport */}
      <div className="relative w-full max-w-5xl h-[440px] sm:h-[520px] lg:h-[580px] flex items-center justify-center">
        {/* Layer 1: Photorealistic WebGL Satellite Earth */}
        <canvas
          ref={glCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none block"
          style={{ width: '100%', height: '100%' }}
        />

        {/* Layer 2: Interactive 2D Vector Corridors, Beacons & Labels */}
        <canvas
          ref={overlayCanvasRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing block z-10"
          style={{ width: '100%', height: '100%' }}
        />

        {/* Hover Tooltip Card (Concentric: rounded-[22px] p-3.5, tabular-nums) */}
        <AnimatePresence>
          {hoveredCity && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 6 }}
              transition={{ duration: 0.15 }}
              style={{
                left: `${tooltipPos.x}px`,
                top: `${tooltipPos.y - 12}px`,
                transform: 'translate(-50%, -100%)',
              }}
              className="pointer-events-none absolute z-30 p-3.5 rounded-[22px] bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-xl border border-slate-200/90 dark:border-emerald-800/80 shadow-elevated text-left min-w-[205px]"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-display font-bold text-xs text-slate-900 dark:text-white">
                  {hoveredCity.name}
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">{hoveredCity.state}</span>
              </div>
              <div className="space-y-1.5 text-[11px] tabular-nums">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Open jobs</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{hoveredCity.gigs}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Verified pros</span>
                  <span className="font-bold text-slate-900 dark:text-white">{hoveredCity.pros}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Avg arrival</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">{hoveredCity.avgDispatch}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive City Switcher & Hub Card */}
      <div className="w-full max-w-2xl mt-2 px-2 z-20 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1">
          {INDIAN_CITIES.map((city) => {
            const isSelected = selectedCity.id === city.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => flyToCity(city)}
                className={`px-3 py-1.5 rounded-[14px] text-xs font-semibold whitespace-nowrap transition-colors border tabular-nums focus:outline-none ${
                  isSelected
                    ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 shadow-sm'
                    : 'bg-white/90 dark:bg-[#0B1B13]/90 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-emerald-900/60 hover:border-emerald-500/80'
                }`}
              >
                <span>{city.name}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Hub Card (R_outer 24px, p-4) */}
        <motion.div
          key={selectedCity.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="p-4 rounded-[24px] bg-white/90 dark:bg-[#0B1B13]/90 backdrop-blur-xl border border-slate-200/80 dark:border-emerald-900/70 shadow-card text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
              <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                {selectedCity.name} · {selectedCity.featuredSkill}
              </h4>
            </div>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {selectedCity.gigs} open jobs
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Verified pros</span>
              <span className="font-bold text-slate-900 dark:text-white">{selectedCity.pros} active</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">City rate</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">{selectedCity.avgWage}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Avg arrival</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{selectedCity.avgDispatch}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
