import React, { useRef, useMemo, Suspense, useEffect, useState, useContext } from 'react';
import { motion, useScroll, useMotionValue, useSpring, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import {
  ArrowUpRight, Code2, Play, Briefcase, Camera, Tv, Award, GraduationCap, BookOpen, Menu, X, Smartphone, Layers,
  CheckCircle2, Mail, Send, Globe, Rocket, BrainCircuit, MonitorSmartphone, Search, Filter, Orbit, Wrench, Volume2,
  VolumeX, Languages, SmilePlus, Puzzle, Gamepad2, Sun, Sunset, Moon, Download, Palette, Video, Gauge, ExternalLink,
  Info, Car, Waves, Flame, Trees,
  QrCode,
  Eye, EyeOff,
} from 'lucide-react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useProgress, Environment, Lightformer, OrbitControls } from '@react-three/drei';

// === Physical Day / Sunset / Night Atmosphere (ported from sky.ts & sky.glsl) ===
const _clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _lerp = (a, b, t) => a + (b - a) * t;
const _smoothstep = (e0, e1, x) => { const t = _clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const _refractDeg = (deg) => (deg < -1.8 ? 0 : 1.02 / Math.tan(((deg + 10.3 / (deg + 5.11)) * Math.PI) / 180) / 60);

function _celestialDir(ha, dec, lat = (22 * Math.PI) / 180) {
  const x = -Math.cos(dec) * Math.sin(ha);
  const z = -(Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(ha));
  const deg = (Math.asin(_clamp(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha), -1, 1)) * 180) / Math.PI;
  const alt = ((deg + _refractDeg(deg)) * Math.PI) / 180;
  const hl = Math.hypot(x, z) || 1;
  const ca = Math.cos(alt);
  return [(x / hl) * ca, Math.sin(alt), (z / hl) * ca];
}

function computeSkyAtmosphere(themeMode) {
  const isSunset = themeMode === 'sunset' || themeMode === 'dusk';
  const isNight = themeMode === 'night' || themeMode === 'midnight' || themeMode === 'dark';
  const hour = isNight ? 0.25 : isSunset ? 17.85 : 13.5;
  const ha = ((hour - 12) * Math.PI) / 12;
  const sun = _celestialDir(ha, 0.06);
  const moon = _celestialDir(ha + Math.PI, -0.78);
  const sy = sun[1];
  const morn = Math.exp(-(((hour - 7.2) / 2.1) ** 2)) * _smoothstep(-0.08, 0.34, sy);
  const eve = Math.exp(-(((hour - 17.65) / 1.55) ** 2)) * _smoothstep(-0.14, 0.32, sy);
  const cy = _clamp(sy, 0, 1);
  const am = 1 / (cy + 0.50572 * Math.pow((Math.asin(cy) * 180) / Math.PI + 6.07995, -1.6364));
  const turb = 0.022;
  const bm = turb * (1 + 0.35 * morn + 0.65 * eve);
  const k = _smoothstep(-0.045, 0.055, sy);
  const ext = [0.049 + bm, 0.119 + bm, 0.244 + bm];
  const wM = [1.16, 1.02, 0.88], wE = [1.52, 1.28, 0.88];
  const sunCol = ext.map((x, i) => Math.exp(-x * am) * _lerp(_lerp(1, wM[i], morn * 0.55), wE[i], eve * 0.82) * k);
  const mk = 0.36 * _smoothstep(-0.04, 0.14, moon[1]) * (1 - _smoothstep(-0.12, 0.04, sy));
  const moonCol = [0.58 * mk, 0.74 * mk, mk];
  const dayF = _smoothstep(-0.12, 0.24, sy);
  const eveF = eve * _smoothstep(-0.10, 0.06, sy);
  const mornF = morn * _smoothstep(-0.08, 0.12, sy);
  const fogRgb = [
    _clamp(_lerp(0.014, 0.40, dayF) + eveF * 0.44 + mornF * 0.18, 0, 1),
    _clamp(_lerp(0.028, 0.56, dayF) + eveF * 0.18 + mornF * 0.11, 0, 1),
    _clamp(_lerp(0.062, 0.72, dayF) - eveF * 0.06, 0, 1),
  ];
  const exposure = _lerp(1.35, 0.92, dayF) + morn * 0.08 + eve * 0.14;
  return { sun, moon, sunCol, moonCol, morn, eve, turb, fogRgb, exposure };
}

const SKY_DOME_VS = `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_DOME_FS = `
  precision highp float;
  varying vec3 vWorldDir;
  uniform vec3 uSun, uMoon, uSunCol, uMoonCol;
  uniform float uTime, uTurb, uMorn, uEve, uExposure;

  const vec3 BR = vec3(0.041, 0.097, 0.242);
  const vec3 BO = vec3(0.008, 0.022, 0.002);

  float airmass(float y) {
    float cy = clamp(y, 0.0, 1.0);
    return 1.0 / (cy + 0.50572 * pow(degrees(asin(cy)) + 6.07995, -1.6364));
  }
  float hash21(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  vec3 h33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) { v += a * noise2(p); p = m * p; a *= 0.5; }
    return v;
  }
  vec3 clearSky(vec3 d) {
    float dy = max(d.y, 0.0);
    float day = smoothstep(-0.14, 0.08, uSun.y);
    float night = 1.0 - day;
    float bm = uTurb * (1.0 + 0.75 * uMorn + 1.35 * uEve);
    float mu = dot(d, uSun);
    float g = mix(0.76, 0.85, clamp(uMorn + uEve, 0.0, 1.0));
    float pr = 0.059683 * (1.0 + mu * mu);
    float pm = (1.0 - g * g) / (12.56637 * pow(max(1.0 + g * g - 2.0 * g * mu, 0.001), 1.5));
    vec3 c = (BR * pr + bm * pm) / (BR + bm) * (1.0 - exp(-(BR + bm + BO * 0.5) * airmass(dy))) * exp(-(BR + bm + BO) * airmass(uSun.y)) * 16.5 * day;
    float hor = exp(-dy * mix(5.2, 3.1, uMorn + uEve));
    float sunAz = pow(max(mu, 0.0), 2.2);
    float band = (dy - 0.14) * 5.5;
    c = mix(c, c * vec3(0.96, 0.99, 1.05) + vec3(0.45, 0.30, 0.22) * hor * (0.5 + 0.85 * sunAz), uMorn * 0.55)
      + vec3(0.88, 0.44, 0.16) * hor * (0.38 + 1.25 * sunAz) * uEve * smoothstep(-0.10, 0.04, uSun.y)
      + vec3(0.24, 0.11, 0.20) * exp(-band * band) * max(0.0, -mu) * clamp(uMorn + uEve, 0.0, 1.0) * 0.48;
    vec3 nSky = mix(vec3(0.012, 0.032, 0.072), vec3(0.004, 0.009, 0.028), pow(dy, 0.52))
      + vec3(0.014, 0.042, 0.048) * exp(-dy * 7.5)
      + vec3(0.022, 0.016, 0.010) * exp(-dy * 24.0);
    float md = max(dot(d, uMoon), 0.0);
    return (c + nSky * night + uMoonCol * (pow(md, 12.0) * 0.20 + pow(md, 72.0) * 0.36)) * (1.0 - 0.28 * clamp(-d.y * 3.2, 0.0, 1.0));
  }
  vec3 sunGlow(vec3 d) {
    float sd = max(dot(d, uSun), 0.0);
    float low = 1.0 - smoothstep(0.0, 0.32, max(uSun.y, 0.0));
    float haze = pow(sd, 10.0) * (0.28 + 0.95 * low) + pow(sd, 90.0) * (0.85 + 1.65 * low) + pow(sd, 950.0) * 3.4;
    return mix(uSunCol, uSunCol * vec3(1.22, 1.08, 0.88), clamp(low * 0.75 + uEve * 0.4, 0.0, 1.0)) * haze * smoothstep(-0.055, 0.025, uSun.y);
  }
  vec3 starLayer(vec3 d, float sc, float rad, float thr, float bMul) {
    vec3 p = d * sc, id = floor(p), f = fract(p) - 0.5, h = h33(id);
    if (h.x < thr) return vec3(0.0);
    float pt = 1.0 - smoothstep(rad * 0.15, rad, length(f - (h - 0.5) * 0.25));
    float br = pow(fract(h.y * 19.37), 2.1);
    float tw = 0.72 + 0.28 * sin(uTime * (2.2 + h.z * 3.0) + h.y * 63.0);
    return mix(vec3(0.72, 0.85, 1.0), vec3(1.0, 0.92, 0.80), h.z) * pt * br * tw * bMul;
  }
  vec4 clouds(vec3 d) {
    float fade = smoothstep(0.008, 0.15, d.y);
    if (fade <= 0.001) return vec4(0.0);
    float t = (sqrt(d.y * d.y + 0.028) - d.y) * 36.0;
    float distFade = fade * exp(-max(t - 2.2, 0.0) * 0.18);
    vec2 drift = vec2(uTime * 0.015, uTime * 0.008);
    vec2 p = d.xz * t * 0.55 - drift;
    vec2 warp = vec2(noise2(p * 0.85 + vec2(1.7, 3.1)), noise2(p * 0.85 + vec2(5.2, -2.4))) - 0.5;
    float cum = smoothstep(0.47, 0.82, fbm(p + warp * 0.65));
    if (cum < 0.002) return vec4(0.0);
    vec3 L = uSun.y > -0.05 ? uSun : uMoon;
    vec2 lDir = L.xz / max(abs(L.y) + 0.35, 0.45);
    float sh = smoothstep(0.41, 0.82, fbm(p + lDir * 0.12 + warp * 0.4)) * 0.6 + smoothstep(0.41, 0.82, fbm(p + lDir * 0.28 + warp * 0.3)) * 0.4;
    float mu = max(dot(d, L), 0.0);
    float beer = exp(-1.75 * sh) * (0.52 + 0.48 * (1.0 - exp(-cum * 2.8)));
    vec3 amb = mix(clearSky(normalize(vec3(d.x, 0.08, d.z))), clearSky(vec3(0.0, 1.0, 0.0)), 0.48) * 0.78
      + mix(vec3(0.55, 0.36, 0.26), vec3(0.92, 0.52, 0.24), uEve) * clamp(uMorn * 0.5 + uEve, 0.0, 1.0) * smoothstep(-0.1, 0.08, uSun.y) * 0.48;
    vec3 c = amb * mix(0.82, 1.12, smoothstep(0.2, 0.85, cum))
      + (uSunCol * (1.28 + 0.58 * pow(mu, 5.0) + 1.85 * pow(mu, 18.0)) + uMoonCol * (0.55 + 0.85 * pow(mu, 8.0))) * beer;
    float nightDim = 1.0 - 0.42 * (1.0 - smoothstep(-0.14, 0.02, uSun.y));
    return vec4(mix(clearSky(d), c, clamp(distFade + 0.18, 0.0, 1.0)), clamp(cum * distFade * 0.88 * nightDim, 0.0, 1.0));
  }
  void main() {
    vec3 d = normalize(vWorldDir);
    vec3 col = clearSky(d);
    float night = 1.0 - smoothstep(-0.14, 0.02, uSun.y);
    if (night > 0.01 && d.y > 0.0) {
      float vis = night * smoothstep(0.01, 0.16, d.y);
      col += (starLayer(d, 220.0, 0.26, 0.945, 1.2) + starLayer(d, 110.0, 0.20, 0.975, 2.1)) * vis;
      float md = dot(d, uMoon);
      if (md > 0.992 && uMoon.y > -0.02) {
        float mEdge = smoothstep(0.992, 0.996, md);
        col = mix(col, vec3(0.92, 0.95, 1.0) * 1.4, mEdge * night);
      }
    }
    vec4 cl = clouds(d);
    col = mix(col, cl.rgb, cl.a) + sunGlow(d) * (1.0 - cl.a * 0.55);
    vec3 x = col * uExposure;
    col = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    gl_FragColor = vec4(pow(max(col, vec3(0.0)), vec3(1.0 / 2.2)), 1.0);
  }
`;


const SITE_URL = 'https://portfolio-b1973.web.app';
const PROFILE_IMG = '/isha.ndisha_1785611777_3954320607764516452_77465641188.webp';
const RESUME_CONFIG = { phone: '', cgpa: '', schoolXII: '', schoolX: '' };
const CAR_CANDIDATES = ['/aventador.glb', '/car.glb', '/lamborghini_aventador_roadster__www.vecarz.com.glb'];
const MODELS = { tree: '/tree.glb', buildings: '/buildings.glb', road: '/road.glb' };
const OPTIONAL_MODELS = { cone: '/cone.glb', lamp: '/lamp.glb' };
const ICONS = { Camera, Globe, Layers, BookOpen, Smartphone, Orbit, MonitorSmartphone, SmilePlus, Gamepad2, Puzzle, Waves, Car, Flame, Trees };
const SHLOKA_AUDIO = '/shloka.mpeg';

const PROJECTS = [
  ['GalleryBox', 'Android', 'Camera', 'text-pink-500', 'https://play.google.com/store/apps/details?id=com.gallerybox', 'All-in-one Android multimedia suite with gallery, stories, trash lifecycle, duo music player, radio, and video tools.', 'गैलरी, स्टोरीज़, ट्रैश, डुओ म्यूज़िक प्लेयर, रेडियो और वीडियो टूल्स वाला संपूर्ण एंड्रॉइड मल्टीमीडिया ऐप।', ['Kotlin', 'Compose', 'Hilt', 'Room']],
  ['Ananta Brahmanda', 'Android', 'Globe', 'text-purple-500', 'https://play.google.com/store/apps/details?id=com.brahmanda', 'Interactive astronomy and cosmic exploration Android app with planetary insights and space visuals.', 'ग्रहों की जानकारी और अंतरिक्ष विज़ुअल्स के साथ इंटरैक्टिव खगोल विज्ञान एंड्रॉइड ऐप।', ['Kotlin', 'Compose', 'OpenGL']],
  ['ResumeMakers', 'Android', 'Layers', 'text-blue-500', 'https://play.google.com/store/apps/details?id=com.ishanmall.resumemaker', 'Offline Android resume builder with Room storage, Apache POI DOCX/Excel export, and clean ATS layouts.', 'Room डेटाबेस और Apache POI एक्सपोर्ट के साथ ऑफ़लाइन एंड्रॉइड रिज़्यूमे बिल्डर।', ['Kotlin', 'Room', 'Apache POI']],
  ['Ananta Gita', 'Android', 'BookOpen', 'text-orange-500', 'https://play.google.com/store/apps/details?id=com.anantagita', 'Bilingual Bhagavad Gita reader with structured chapters, Sanskrit shlokas, and clear translations.', 'संस्कृत श्लोकों और स्पष्ट अनुवाद के साथ द्विभाषी भगवद् गीता ऐप।', ['Kotlin', 'Compose', 'TTS']],
  ['Water Ejector', 'Android', 'Smartphone', 'text-cyan-500', 'https://play.google.com/store/apps/details?id=com.waterejector', 'Acoustic frequency generator designed to expel moisture and dust from smartphone speakers.', 'स्मार्टफोन स्पीकर से पानी और धूल निकालने के लिए ध्वनि आवृत्ति जनरेटर।', ['Kotlin', 'AudioTrack', 'DSP']],
  ['Water Simulator', '3D Simulators', 'Waves', 'text-sky-500', 'https://realistic-water.web.app/', 'Real-time 3D WebGL ocean water simulator featuring custom GLSL wave shaders, caustics, and interactive hydrodynamics.', 'कस्टम GLSL वेव शेडर्स, कॉस्टिक्स और इंटरैक्टिव हाइड्रोडायनामिक्स वाला रीयल-टाइम 3D WebGL वॉटर सिमुलेटर।', ['Three.js', 'GLSL', 'WebGL']],
  ['Realistic Volcano Simulator', '3D Simulators', 'Flame', 'text-orange-600', 'https://realistic-volcano.web.app/', 'Real-time 3D WebGL volcano simulator featuring procedural terrain, glowing lava flow shaders, and eruption particle physics.', 'प्रोसीजरल टेरेन, चमकते लावा शेडर्स और इरप्शन पार्टिकल फिजिक्स वाला रीयल-टाइम 3D WebGL ज्वालामुखी सिमुलेटर।', ['Three.js', 'GLSL', 'WebGL']],
  ['Realistic Jungle Simulator', '3D Simulators', 'Trees', 'text-emerald-600', 'https://realistic-jungle.web.app/', 'Interactive 3D WebGL jungle environment with procedural dense foliage, dynamic lighting, and real-time atmospheric rendering.', 'प्रोसीजरल घने जंगल, डायनामिक लाइटिंग और रीयल-टाइम एटमॉस्फेरिक रेंडरिंग वाला इंटरैक्टिव 3D WebGL जंगल सिमुलेटर।', ['Three.js', 'WebGL', 'Procedural 3D']],
  ['Realistic Solar System Simulator', '3D Simulators', 'Orbit', 'text-amber-500', 'https://realistic-solar-system.web.app/', 'Interactive 3D WebGL solar system simulation with orbital mechanics, textured planets, and real-time space exploration.', 'ऑर्बिटल मैकेनिक्स, टेक्सचर्ड ग्रहों और रीयल-टाइम अंतरिक्ष एक्सप्लोरेशन वाला इंटरैक्टिव 3D WebGL सौरमंडल सिमुलेटर।', ['Three.js', 'WebGL', 'Astronomy']],
  ['Ananta View', '3D Simulators', 'Globe', 'text-violet-500', 'https://ananta-view.web.app/', 'Interactive 3D simulator providing an immersive visual exploration experience with real-time 3D rendering and interactive navigation.', 'रीयल-टाइम 3D रेंडरिंग और इंटरैक्टिव नेविगेशन के साथ इमर्सिव विज़ुअल एक्सप्लोरेशन सिमुलेटर।', ['Three.js', 'WebGL', '3D Simulation']],
  ['Realistic Car Simulator', '3D Simulators', 'Car', 'text-red-500', 'https://realisitc-car.web.app/', 'Interactive 3D WebGL car driving simulator featuring realistic vehicle physics, responsive steering, and real-time 3D rendering.', 'रीयल-टाइम 3D रेंडरिंग, रिस्पॉन्सिव स्टीयरिंग और रियलिस्टिक व्हीकल फिजिक्स वाला इंटरैक्टिव 3D WebGL कार सिमुलेटर।', ['Three.js', 'WebGL', 'Vehicle Physics']],
  ['Realistic Sand Simulator', '3D Simulators', 'Waves', 'text-amber-500', 'https://realistic-sand.web.app/', 'Interactive realistic sand simulation featuring granular physics, dynamic particle movement, and real-time material interactions.', 'ग्रेन्युलर फिजिक्स, डायनामिक पार्टिकल मूवमेंट और रीयल-टाइम मटेरियल इंटरैक्शन वाला इंटरैक्टिव सैंड सिमुलेटर।', ['JavaScript', 'WebGL', 'Particle Physics']],
  ['Cosmic Codex', '3D Simulators', 'Orbit', 'text-indigo-500', 'https://cosmic-codex-14559.web.app/', 'Real-time 3D astrophysics web suite simulating Kerr black holes, white dwarfs, and neutron stars.', 'केर ब्लैक होल, व्हाइट ड्वार्फ और न्यूट्रॉन स्टार्स का रीयल-टाइम 3D एस्ट्रोफिजिक्स सिमुलेटर।', ['React', 'Three.js', 'GLSL']],
  ['Premium Portfolio 3D', 'Websites', 'MonitorSmartphone', 'text-pink-500', 'https://portfolio-b1973.web.app/', 'Scroll-driven interactive 3D Aventador city portfolio with bilingual EN/HI UI, TTS, and 1-page PDF resume.', 'स्क्रॉल-संचालित 3D अवेंटाडोर पोर्टफोलियो, द्विभाषी UI, वॉइस असिस्ट और 1-पेज PDF रिज़्यूमे।', ['React', 'R3F', 'Firebase']],
  ['Gaystiny', 'Websites', 'SmilePlus', 'text-yellow-500', 'https://gaystiny-a5016.web.app/', 'Interactive modern web platform built for fast, responsive community engagement.', 'तेज़ और रिस्पॉन्सिव कम्युनिटी अनुभव के लिए आधुनिक वेब प्लेटफॉर्म।', ['React', 'Tailwind', 'Firebase']],
  ['Mandir Dharshan', 'Websites', 'Globe', 'text-orange-500', 'https://mandir-dharshan.web.app/', 'Digital temple exploration portal presenting cultural heritage and sacred architecture.', 'सांस्कृतिक विरासत और मंदिर वास्तुकला का डिजिटल दर्शन पोर्टल।', ['React', 'Tailwind', 'Firebase']],
  ['Who Is God?', 'Websites', 'BookOpen', 'text-amber-500', 'https://who-is-god.web.app/', 'Philosophical interactive web experience exploring spiritual texts and perspectives.', 'आध्यात्मिक ग्रंथों और दृष्टिकोणों का इंटरैक्टिव वेब अनुभव।', ['React', 'Framer', 'Firebase']],
  ['3D World Car Game', 'Website Games', 'Car', 'text-emerald-500', 'https://car-game-28bba.web.app/', 'Basic beginner outline of a 3D world driving game featuring custom shaders, vehicle physics, and open terrain.', 'कस्टम शेडर्स, व्हीकल फिजिक्स और ओपन टेरेन के साथ 3D वर्ल्ड गेम की शुरुआती बुनियादी रूपरेखा।', ['React', 'R3F', '3D World']],
  ['3D Dinosaur Game', 'Website Games', 'Globe', 'text-green-500', 'https://dinosaur-8f282.web.app/', '3D WebGL reimagining of the classic desert runner with procedural obstacles and crisp controls.', 'क्लासिक डेजर्ट रनर का 3D WebGL संस्करण।', ['Three.js', 'WebGL', 'Physics']],
  ['3D Ludo Game', 'Website Games', 'Gamepad2', 'text-emerald-500', 'https://ludo-bf2b4.web.app/', '3D board adaptation of classic Ludo with animated dice physics and AI opponents.', 'एनिमेटेड पासा फिजिक्स और AI के साथ 3D लूडो बोर्ड गेम।', ['Three.js', 'React', 'Game AI']],
  ['3D Carrom Game', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://carrom-9315f.web.app/', 'Physics-driven 3D Carrom striker and coin collision simulation for desktop and touch.', 'डेस्कटॉप और मोबाइल के लिए फिजिक्स-आधारित 3D कैरम गेम।', ['Three.js', 'Rigid-Body', 'Touch']],
  ['3D Chess Game', 'Website Games', 'Gamepad2', 'text-purple-500', 'https://chess-27194.web.app/', 'Full-rule 3D Chess featuring move highlights, castling, promotion, and AI play.', 'पूर्ण नियमों और AI के साथ 3D शतरंज गेम।', ['Three.js', 'Minimax AI', 'React']],
  ['3D Tic-Tac-Toe Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://tic-tac-toe-2fa6d.web.app/', 'Bright 3D Tic-Tac-Toe with responsive camera angles and unbeatable AI mode.', 'रिस्पॉन्सिव 3D टिक-टैक-टो और स्मार्ट AI मोड।', ['Three.js', 'React', 'Firebase']],
  ['3D Business Board Game', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://bussiness-tycoon-6ec83.web.app/', '3D property trading tycoon board game with dice rolls, rent economics, and turn logic.', 'प्रॉपर्टी ट्रेडिंग और किराया इकोनॉमिक्स वाला 3D बिज़नेस बोर्ड गेम।', ['Three.js', 'React', 'State']],
  ['3D Indian Chess', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://indian-chess-bc1e1.web.app/', 'Authentic 3D Chaturanga / Chaturaji ancient Indian chess ruleset and 3D pieces.', 'प्राचीन भारतीय शतरंज (चतुरंग / चतुरजी) का प्रामाणिक 3D संस्करण।', ['Three.js', 'Chaturanga', 'AI']],
  ['3D Pachisi', 'Website Games', 'Gamepad2', 'text-orange-500', 'https://pachisi-c241a.web.app/', 'Traditional cross-and-circle Indian board game in 3D with cowrie shell throws.', 'कौड़ी पासे और पारंपरिक नियमों के साथ 3D पचीसी गेम।', ['Three.js', 'React', 'Firebase']],
  ['3D Sudoku', 'Website Games', 'Gamepad2', 'text-blue-500', 'https://sudoku-ebba7.web.app/', 'Interactive 3D Sudoku board with solver validation, hints, and difficulty tiers.', 'हिंट्स और सॉल्वर वैलिडेशन के साथ 3D सुडोकू पज़ल।', ['Three.js', 'Backtracking', 'UI']],
  ['3D Snake Game', 'Website Games', 'Gamepad2', 'text-green-500', 'https://snake-d9f59.web.app/', 'High-contrast 3D arcade Snake with smooth grid interpolation and mobile swipe support.', 'स्मूद ग्रिड इंटरपोलेशन और स्वाइप कंट्रोल के साथ 3D स्नेक गेम।', ['Three.js', 'Arcade', 'Touch']],
  ['3D 2048 Game', 'Website Games', 'Gamepad2', 'text-rose-500', 'https://classic-2048-1fa97.web.app/', 'Tactile 3D sliding tile puzzle with animated merges and score persistence.', 'एनिमेटेड टाइल मर्ज और स्कोर ट्रैकिंग के साथ 3D 2048।', ['Three.js', 'React', 'Animations']],
  ['3D Air Hockey Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://air-hockey-14d65.web.app/', 'Fast 2D/3D puck impulse physics Air Hockey with responsive paddle tracking and AI.', 'तेज़ पक कोलिज़न फिजिक्स और AI के साथ 3D एयर हॉकी।', ['Three.js', 'Kinematics', 'AI']],
  ['3D Checkers Game', 'Website Games', 'Gamepad2', 'text-red-500', 'https://checkers-89ecf.web.app/', '3D Draughts / Checkers with multi-jump captures, king promotions, and AI opponent.', 'मल्टी-जंप और किंग प्रमोशन के साथ 3D चेकर्स गेम।', ['Three.js', 'Board AI', 'React']],
  ['3D Doodle Jump', 'Website Games', 'Gamepad2', 'text-green-500', 'https://doodle-jump-96a59.web.app/', 'Vertical platformer powered by explicit parabolic gravity and spring-boost kinematics.', 'गुरुत्वाकर्षण और स्प्रिंग किनेमेटिक्स पर आधारित 3D डूडल जंप।', ['Three.js', 'Kinematics', 'Touch']],
  ['3D Flappy Bird', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://flappy-bird-10665.web.app/', 'Crisp 3D side-scrolling obstacle dodger with responsive tap impulse physics.', 'तेज़ टैप इम्पल्स फिजिक्स के साथ 3D फ्लैपी बर्ड।', ['Three.js', 'Physics', 'WebGL']],
  ["3D Rubik's Cube Solver", 'Website Games', 'Gamepad2', 'text-blue-500', 'https://rubiks-49a51.web.app/', 'Simulator covering 108 cube variations with scramble, hint, auto-solve, undo, and redo.', '108 क्यूब वेरिएशन, स्क्रैम्बल, हिंट और ऑटो-सॉल्व वाला 3D रूबिक्स क्यूब।', ['Three.js', '108 Modes', 'Solver']],
  ['InstaSwift', 'Extensions', 'Puzzle', 'text-pink-600', 'https://github.com/ishanmall/InstaSwift', 'Chrome extension for fast media discovery and background-persistent workflow tools on Instagram.', 'इंस्टाग्राम के लिए तेज़ मीडिया स्कैनिंग और बैकग्राउंड टूल्स क्रोम एक्सटेंशन।', ['JavaScript', 'Chrome MV3', 'DOM']],
  ['FacebookSwift', 'Extensions', 'Puzzle', 'text-blue-600', 'https://github.com/ishanmall/FacebookSwift', 'Chrome utility extension optimizing media scanning and navigation on Facebook.', 'फेसबुक मीडिया स्कैनिंग और नेविगेशन के लिए क्रोम एक्सटेंशन।', ['JavaScript', 'Chrome MV3', 'Workers']],
  ['WhatsAppSwift', 'Extensions', 'Puzzle', 'text-green-600', 'https://github.com/ishanmall/WhatsAppSwift', 'Productivity browser extension streamlining WhatsApp Web utilities and quick actions.', 'व्हाट्सएप वेब प्रोडक्टिविटी और क्विक एक्शंस के लिए क्रोम एक्सटेंशन।', ['JavaScript', 'Chrome MV3', 'Web']],
];

const WIP_PROJECTS = [
  ['Ananta Sanatan', 'Kotlin • Compose • Firestore', 'https://github.com/ishanmall/AnantaSanatan'],
  ['Portfolio Website', 'React • Three.js • Firebase', 'https://github.com/ishanmall/Portfolio-Website'],
];

const TRAINING = [
  { org: ['NASA', 'नासा'], icon: Rocket, color: 'text-blue-500', courses: [
    ['Fundamentals of Remote Sensing', 'रिमोट सेंसिंग के मूल सिद्धांत'],
    ['Fundamentals of Remote Sensing for Air Quality Application', 'वायु गुणवत्ता अनुप्रयोग के लिए रिमोट सेंसिंग के मूल सिद्धांत'],
    ['Hyperspectral Data for Land and Coastal Systems', 'भूमि और तटीय प्रणालियों के लिए हाइपरस्पेक्ट्रल डेटा'],
    ['Sustainable Earth Science Applications', 'सतत पृथ्वी विज्ञान अनुप्रयोग'],
    ['NASA Open Science 101', 'नासा ओपन साइंस 101'],
    ['NASA Open Science Essentials', 'नासा ओपन साइंस एसेंशियल्स'],
    ['Introduction to Satellite Remote Sensing for Air Quality Applications', 'वायु गुणवत्ता अनुप्रयोगों के लिए उपग्रह रिमोट सेंसिंग का परिचय'],
  ] },
  { org: ['ISRO / IIRS', 'इसरो / आईआईआरएस'], icon: Globe, color: 'text-orange-500', courses: [
    ['Aerosols: Measurement, Retrieval and Impacts', 'एरोसोल: मापन, पुनर्प्राप्ति और प्रभाव'],
    ['AI/ML for Geodata Analysis', 'जियोडेटा विश्लेषण के लिए एआई/एमएल'],
    ['Climate Change Induced Disasters', 'जलवायु परिवर्तन से प्रेरित आपदाएं'],
    ['Earth Observations & Tropical Cyclone Monitoring and Forecasting', 'पृथ्वी अवलोकन और उष्णकटिबंधीय चक्रवात निगरानी और पूर्वानुमान'],
    ['AI/ML for Hydroinformatics', 'हाइड्रोइंफॉर्मेटिक्स के लिए एआई/एमएल'],
    ['NISAR Applications', 'निसार अनुप्रयोग'],
    ['Science Discussion (Vigyan Charcha)', 'विज्ञान चर्चा'],
    ['Basics of Remote Sensing, Geographical Information System (GIS) and Global Navigation Satellite System (GNSS)', 'सुदूर संवेदन, भौगोलिक सूचना प्रणाली (GIS) और वैश्विक नेविगेशन उपग्रह प्रणाली (GNSS) के मूल सिद्धांत'],
    ['Remote Sensing, Geographical Information System and Global Navigation Satellite System', 'सुदूर संवेदन, भौगोलिक सूचना प्रणाली और वैश्विक नेविगेशन उपग्रह प्रणाली'],
    ['Microwave Remote Sensing Applications in Agriculture', 'कृषि में माइक्रोवेव रिमोट सेंसिंग के अनुप्रयोग'],
    ['Raman Spectroscopy for Earth and Planetary Science', 'पृथ्वी और ग्रह विज्ञान के लिए रमन स्पेक्ट्रोस्कोपी'],
    ['Remote Sensing and In-situ Observations of the Moon', 'चंद्रमा का रिमोट सेंसिंग और प्रत्यक्ष स्थल-आधारित अवलोकन'],
    ['Space Technology Applications in Sustaining Himalayan Ecology', 'हिमालयी पारिस्थितिकी के संरक्षण में अंतरिक्ष प्रौद्योगिकी के अनुप्रयोग'],
  ] },
  { org: ['Android App Development', 'एंड्रॉइड ऐप डेवलपमेंट'], icon: Smartphone, color: 'text-green-500', courses: [['Android App Development', 'एंड्रॉइड ऐप डेवलपमेंट'], ['Android App Development with AI', 'एआई के साथ एंड्रॉइड ऐप डेवलपमेंट']] },
  { org: ['Artificial Intelligence', 'आर्टिफिशियल इंटेलिजेंस'], icon: BrainCircuit, color: 'text-purple-500', courses: [['YUVA AI for ALL', 'सभी के लिए युवा एआई'], ['Operating Systems Basics', 'ऑपरेटिंग सिस्टम बेसिक्स']] },
  { org: ['Achievements', 'उपलब्धियाँ'], icon: Award, color: 'text-pink-500', courses: [['TATA Crucible Campus Quiz 2025', 'टाटा क्रूसिबल कैंपस क्विज़ 2025'], ["Puzzler's Pursuit", 'पज़लर्स परस्यूट']] },
];

const CAR_PAINTS = [
  { id: 'giallo', labelEn: 'Giallo Orion', labelHi: 'जियालो ओरियन', hex: '#f5b800', roughness: 0.09, metalness: 0.58, clearcoat: 1.0, ccRough: 0.035, env: 1.95 },
  { id: 'rosso', labelEn: 'Rosso Mars', labelHi: 'रोसो मार्स', hex: '#cc1622', roughness: 0.09, metalness: 0.62, clearcoat: 1.0, ccRough: 0.035, env: 1.95 },
  { id: 'blu', labelEn: 'Blu Cepheus', labelHi: 'ब्लू सेफियस', hex: '#0274b8', roughness: 0.08, metalness: 0.68, clearcoat: 1.0, ccRough: 0.03, env: 2.05 },
  { id: 'verde', labelEn: 'Verde Mantis', labelHi: 'वेर्दे मैंटिस', hex: '#18b54f', roughness: 0.09, metalness: 0.55, clearcoat: 1.0, ccRough: 0.035, env: 1.9 },
  { id: 'nero', labelEn: 'Nero Nemesis', labelHi: 'नीरो नेमेसिस', hex: '#14181f', roughness: 0.34, metalness: 0.42, clearcoat: 0.35, ccRough: 0.14, env: 1.45 },
  { id: 'bianco', labelEn: 'Bianco Isis', labelHi: 'बियांको आइसिस', hex: '#f4f7fb', roughness: 0.10, metalness: 0.24, clearcoat: 1.0, ccRough: 0.03, env: 1.85 },
];

const SCENE_THEMES = {
  day: { top: '#1d7ed6', mid: '#8fd3fe', horizon: '#e4eef8', fog: '#dce8f5', hemiSky: '#dff2ff', hemiGround: '#475569', hemiInt: 0.95, sunPos: [28, 42, 18], sunInt: 2.75, sunColor: '#fff8e8', sunDir: [0.46, 0.72, -0.52], sunGlowColor: '#fff7d6', cloudColor: '#ffffff', starOpacity: 0, fillInt: 0.55, fillColor: '#93c5fd', lampGlow: 1.1, lampConeOpacity: 0, windowGlow: 0, headGlow: 2.8, beamOpacity: 0, roadWetness: 0.22, exposure: 1.04, envTop: '#ffffff', envSide: '#bae6fd', envInt: 1.85 },
  sunset: { top: '#1e1348', mid: '#d95b96', horizon: '#fca965', fog: '#e8a27c', hemiSky: '#fed7aa', hemiGround: '#1e293b', hemiInt: 0.75, sunPos: [-28, 14, -24], sunInt: 3.1, sunColor: '#ff8a3d', sunDir: [-0.54, 0.20, -0.8], sunGlowColor: '#ff6e2e', cloudColor: '#ffcfb3', starOpacity: 0.3, fillInt: 0.5, fillColor: '#a855f7', lampGlow: 3.4, lampConeOpacity: 0.08, windowGlow: 0.95, headGlow: 5.8, beamOpacity: 0.16, roadWetness: 0.65, exposure: 1.06, envTop: '#fdba74', envSide: '#f472b6', envInt: 1.65 },
  night: { top: '#02040f', mid: '#091124', horizon: '#16233b', fog: '#0b1324', hemiSky: '#38bdf8', hemiGround: '#020617', hemiInt: 0.38, sunPos: [-18, 32, 16], sunInt: 0.85, sunColor: '#93c5fd', sunDir: [-0.42, 0.65, -0.63], sunGlowColor: '#dbeafe', cloudColor: '#1e293b', starOpacity: 1, fillInt: 0.42, fillColor: '#38bdf8', lampGlow: 5.8, lampConeOpacity: 0.18, windowGlow: 1.85, headGlow: 8.8, beamOpacity: 0.28, roadWetness: 0.92, exposure: 1.05, envTop: '#1e293b', envSide: '#38bdf8', envInt: 1.35 },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, inLanguage: ['en', 'hi'], name: 'Ishan Mall — Android Developer, Software Engineer & 3D Web Portfolio', description: 'Official portfolio of Ishan Mall featuring published Android apps, 3D WebGL/React websites, water & astrophysics simulators, 3D web games, Chrome extensions, and NASA/ISRO certifications.', publisher: { '@id': `${SITE_URL}/#person` } },
    { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Ishan Mall', url: SITE_URL, image: `${SITE_URL}${PROFILE_IMG}`, email: 'mailto:ishanmall789@gmail.com', jobTitle: 'Android Developer & Software Engineer', address: { '@type': 'PostalAddress', addressLocality: 'Gorakhpur', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' }, alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU) — B.Tech CSE (2024–2027)' }], sameAs: ['https://play.google.com/store/apps/dev?id=4926136840256493221', 'https://github.com/ishanmall', 'https://www.linkedin.com/in/ishan-mall-4b20ab296/', 'https://www.youtube.com/@ishanmall9527', 'https://www.credly.com/users/ishan-mall/'], hasCredential: TRAINING.flatMap((g) => g.courses.map(([c]) => ({ '@type': 'EducationalOccupationalCredential', name: `${g.org[0]} — ${c}`, credentialCategory: 'certificate' }))) },
    { '@type': 'ItemList', '@id': `${SITE_URL}/#projects`, name: 'Ishan Mall Projects', itemListElement: [...PROJECTS.map(([name, cat, , , url, desc], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': cat === 'Android' ? 'MobileApplication' : cat === 'Extensions' ? 'SoftwareApplication' : 'WebApplication', name, description: desc || name, url, author: { '@id': `${SITE_URL}/#person` } } })), ...WIP_PROJECTS.map(([name, tag, url], i) => ({ '@type': 'ListItem', position: PROJECTS.length + i + 1, item: { '@type': 'SoftwareSourceCode', name, description: tag, codeRepository: url, author: { '@id': `${SITE_URL}/#person` } } }))] },
  ],
};

const mkSeed = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const applyMatrices = (mesh, list) => { if (!mesh) return; list.forEach((m, i) => mesh.setMatrixAt(i, m)); mesh.instanceMatrix.needsUpdate = true; };
const headCheck = async (url) => { try { const r = await fetch(url, { method: 'HEAD' }); return r.ok && !(r.headers.get('content-type') || '').includes('text/html'); } catch { return false; } };

class GLTFMeshGpuInstancingExtension {
  constructor(parser) { this.parser = parser; this.name = 'EXT_mesh_gpu_instancing'; }
  createNodeMesh(nodeIndex) {
    const nodeDef = this.parser.json.nodes[nodeIndex];
    if (!nodeDef?.extensions?.[this.name] || nodeDef.mesh === undefined) return null;
    const a = nodeDef.extensions[this.name].attributes || {};
    return Promise.all([
      this.parser.getDependency('mesh', nodeDef.mesh),
      a.TRANSLATION !== undefined ? this.parser.getDependency('accessor', a.TRANSLATION) : null,
      a.ROTATION !== undefined ? this.parser.getDependency('accessor', a.ROTATION) : null,
      a.SCALE !== undefined ? this.parser.getDependency('accessor', a.SCALE) : null,
    ]).then(([meshObj, tA, rA, sA]) => {
      const count = (tA || rA || sA)?.count || 0;
      if (!count) return meshObj;
      const mats = [], pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), mat = new THREE.Matrix4();
      for (let i = 0; i < count; i++) {
        tA ? pos.set(tA.getX(i), tA.getY(i), tA.getZ(i)) : pos.set(0, 0, 0);
        rA ? quat.set(rA.getX(i), rA.getY(i), rA.getZ(i), rA.getW(i)).normalize() : quat.identity();
        sA ? scl.set(sA.getX(i), sA.getY(i), sA.getZ(i)) : scl.set(1, 1, 1);
        mats.push(mat.compose(pos, quat, scl).clone());
      }
      const toInst = (src) => {
        const inst = new THREE.InstancedMesh(src.geometry, src.material, count);
        inst.name = src.name; applyMatrices(inst, mats); inst.computeBoundingBox(); inst.computeBoundingSphere(); return inst;
      };
      if (meshObj.isMesh) return toInst(meshObj);
      const group = new THREE.Group(); group.name = meshObj.name;
      meshObj.children.forEach((c) => group.add(c.isMesh ? toInst(c) : c.clone(true)));
      return group;
    });
  }
}

const extendGLTFLoader = (loader) => {
  if (loader._hasGpuInstancingExt) return;
  loader._hasGpuInstancingExt = true;
  loader.register((parser) => new GLTFMeshGpuInstancingExtension(parser));
};

const cloneObjectSafe = (src) => {
  if (src.isInstancedMesh) {
    const inst = new THREE.InstancedMesh(src.geometry, src.material, src.count);
    inst.name = src.name; inst.position.copy(src.position); inst.quaternion.copy(src.quaternion); inst.scale.copy(src.scale);
    inst.instanceMatrix.copy(src.instanceMatrix); inst.instanceMatrix.needsUpdate = true;
    if (src.instanceColor) inst.instanceColor = src.instanceColor.clone();
    inst.computeBoundingBox(); inst.computeBoundingSphere(); return inst;
  }
  const clone = src.clone(false);
  src.children.forEach((c) => clone.add(cloneObjectSafe(c)));
  return clone;
};

const normalizeGLB = (rawScene, targetHeight) => {
  const cloned = cloneObjectSafe(rawScene), size = new THREE.Vector3(), center = new THREE.Vector3();
  cloned.updateWorldMatrix(true, true);
  new THREE.Box3().setFromObject(cloned).getSize(size);
  if (targetHeight && size.y > 1e-4) { cloned.scale.multiplyScalar(targetHeight / size.y); cloned.updateWorldMatrix(true, true); }
  const b = new THREE.Box3().setFromObject(cloned); b.getCenter(center);
  cloned.position.set(cloned.position.x - center.x, cloned.position.y - b.min.y, cloned.position.z - center.z);
  const w = new THREE.Group(); w.add(cloned); return w;
};

const HELV_W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const HELV_B = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

const generatePortfolioPDF = () => {
  const PAGE_W = 595.28, PAGE_H = 841.89, M = 38, RIGHT_X = PAGE_W - M;
  const NAVY = [0.06, 0.10, 0.19], INDIGO = [0.15, 0.24, 0.56], CYAN = [0.02, 0.62, 0.78], PINK = [0.88, 0.22, 0.54];
  const BLUE = [0.05, 0.35, 0.78], DARK = [0.22, 0.26, 0.34], BLACK = [0.08, 0.10, 0.14], WHITE = [1, 1, 1], SKY = [0.78, 0.91, 0.99], LINK_LT = [0.42, 0.90, 0.99];
  const cmds = [], annots = [];

  const measureText = (str, size, bold = false) => {
    const tbl = bold ? HELV_B : HELV_W; let u = 0;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); u += c === 0x2022 ? 350 : c === 0x2013 ? 556 : c === 0x2014 ? 1000 : c >= 32 && c <= 126 ? tbl[c - 32] : 500; }
    return (u / 1000) * size;
  };
  const enc = (str) => [...str].map((ch) => { const c = ch.charCodeAt(0); return ch === '\\' ? '\\\\' : ch === '(' ? '\\(' : ch === ')' ? '\\)' : c === 0x2022 ? '\\225' : c === 0x2013 ? '-' : c === 0x2014 ? '-' : c === 0x2018 || c === 0x2019 ? "'" : c === 0x201c || c === 0x201d ? '"' : c >= 32 && c <= 126 ? ch : ' '; }).join('');
  const fillRect = (x, yy, w, h, rgb) => cmds.push(`${rgb.join(' ')} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const strokeRect = (x, yy, w, h, rgb, lw = 1) => cmds.push(`${rgb.join(' ')} RG ${lw} w ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  const drawLine = (x1, y1, x2, y2, rgb, lw = 0.8) => cmds.push(`${rgb.join(' ')} RG ${lw} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  const drawPoly = (pts, rgb, lw = 0.8, fill = false) => {
    const p = pts.map(([x, y], i) => `${x.toFixed(2)} ${y.toFixed(2)} ${i === 0 ? 'm' : 'l'}`).join(' ');
    cmds.push(fill ? `${rgb.join(' ')} rg ${p} h f` : `${rgb.join(' ')} RG ${lw} w ${p} h S`);
  };
  const drawEllipse = (cx, cy, rx, ry, rotDeg, rgb, lw = 0.7, fill = false, segs = 36) => {
    const rad = (rotDeg * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad), pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2, lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      pts.push([cx + lx * cos - ly * sin, cy + lx * sin + ly * cos]);
    }
    drawPoly(pts, rgb, lw, fill);
  };
  const drawStar = (cx, cy, r, rgb) => {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, d = i % 2 === 0 ? r : r * 0.28;
      pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    drawPoly(pts, rgb, 0.5, true);
  };
  const drawText = (txt, x, yy, s = 9.5, b = false, rgb = BLACK) => cmds.push(`BT /${b ? 'F2' : 'F1'} ${s.toFixed(2)} Tf ${rgb.join(' ')} rg 1 0 0 1 ${x.toFixed(2)} ${yy.toFixed(2)} Tm (${enc(txt)}) Tj ET`);
  const drawLink = (lbl, uri, x, yy, s = 9.5, b = false, rgb = BLUE) => {
    const cl = String(lbl).trim(), w = measureText(cl, s, b);
    drawText(cl, x, yy, s, b, rgb);
    cmds.push(`${rgb.join(' ')} RG 0.55 w ${x.toFixed(2)} ${(yy - 1.5).toFixed(2)} m ${(x + w).toFixed(2)} ${(yy - 1.5).toFixed(2)} l S`);
    annots.push({ rect: [x, yy - 2, x + w, yy + s * 0.92], uri }); return w;
  };

  // 1. Page background & outer border frame
  fillRect(0, 0, PAGE_W, PAGE_H, [0.985, 0.99, 0.998]);
  fillRect(18, 18, PAGE_W - 36, PAGE_H - 36, WHITE);
  strokeRect(18, 18, PAGE_W - 36, PAGE_H - 36, [0.80, 0.86, 0.94], 1.2);

  // 2. Faint Geometric Mandala Watermark (centered behind content)
  const wmX = PAGE_W / 2, wmY = 360, wmCol = [0.955, 0.968, 0.988];
  for (let a = 0; a < 180; a += 15) drawEllipse(wmX, wmY, 128, 36, a, wmCol, 0.8, false, 32);
  drawEllipse(wmX, wmY, 134, 134, 0, wmCol, 0.9, false, 48);
  drawEllipse(wmX, wmY, 72, 72, 0, wmCol, 0.7, false, 40);

  // 3. Ornamental Corner Flourishes
  const drawCorner = (x, yy, dx, dy, col) => {
    drawLine(x, yy, x + dx * 22, yy, col, 1.6);
    drawLine(x, yy, x, yy + dy * 22, col, 1.6);
    drawLine(x + dx * 4, yy + dy * 4, x + dx * 14, yy + dy * 4, col, 0.7);
    drawLine(x + dx * 4, yy + dy * 4, x + dx * 4, yy + dy * 14, col, 0.7);
    drawStar(x + dx * 8, yy + dy * 8, 2.4, col);
  };
  drawCorner(18, 18, 1, 1, CYAN);
  drawCorner(PAGE_W - 18, 18, -1, 1, PINK);

  // 4. Header Banner + Cosmic Orbital Art (top-right)
  const BANNER_H = 92, BANNER_Y = PAGE_H - 18 - BANNER_H;
  fillRect(18, BANNER_Y, PAGE_W - 36, BANNER_H, NAVY);
  fillRect(18, BANNER_Y, (PAGE_W - 36) * 0.55, 3.5, CYAN);
  fillRect(18 + (PAGE_W - 36) * 0.55, BANNER_Y, (PAGE_W - 36) * 0.45, 3.5, PINK);
  drawCorner(18, PAGE_H - 18, 1, -1, CYAN);
  drawCorner(PAGE_W - 18, PAGE_H - 18, -1, -1, PINK);

  // Cosmic wireframe planet, orbital rings & stars
  const orbX = RIGHT_X - 42, orbY = BANNER_Y + 48;
  drawEllipse(orbX, orbY, 34, 11, 22, [0.16, 0.52, 0.68], 0.85);
  drawEllipse(orbX, orbY, 30, 10, -28, [0.72, 0.24, 0.48], 0.85);
  drawEllipse(orbX, orbY, 16, 16, 0, [0.10, 0.20, 0.36], 0.6, true);
  drawEllipse(orbX, orbY, 16, 16, 0, [0.35, 0.82, 0.96], 0.9);
  drawEllipse(orbX, orbY, 7, 16, 0, [0.22, 0.60, 0.78], 0.55);
  drawEllipse(orbX, orbY, 16, 6, 0, [0.22, 0.60, 0.78], 0.55);
  drawStar(orbX - 34, orbY + 20, 3.2, LINK_LT);
  drawStar(orbX + 30, orbY + 24, 2.4, PINK);
  drawStar(orbX + 34, orbY - 18, 2.8, LINK_LT);
  drawStar(orbX - 24, orbY - 22, 2.0, WHITE);

  drawText('ISHAN MALL', M, BANNER_Y + 60, 22, true, WHITE);
  drawText('Android Developer & Software Engineer  |  Gorakhpur, Uttar Pradesh, India', M, BANNER_Y + 41, 10.2, false, SKY);

  const contacts = [
    ...(RESUME_CONFIG.phone.trim() ? [{ text: RESUME_CONFIG.phone.trim() }] : []),
    { label: 'ishanmall789@gmail.com', uri: 'mailto:ishanmall789@gmail.com' },
    { label: 'Portfolio 3D', uri: SITE_URL },
    { label: 'GitHub', uri: 'https://github.com/ishanmall' },
    { label: 'LinkedIn', uri: 'https://www.linkedin.com/in/ishan-mall-4b20ab296/' },
    { label: 'Play Store', uri: 'https://play.google.com/store/apps/dev?id=4926136840256493221' },
    { label: 'Credly', uri: 'https://www.credly.com/users/ishan-mall/' },
  ];
  let cx = M, pw = measureText('  |  ', 9.2, false);
  contacts.forEach((c, i) => {
    cx += c.uri ? drawLink(c.label, c.uri, cx, BANNER_Y + 19, 9.2, false, LINK_LT) : (drawText(c.text, cx, BANNER_Y + 19, 9.2, false, SKY), measureText(c.text, 9.2));
    if (i < contacts.length - 1) { drawText('  |  ', cx, BANNER_Y + 19, 9.2, false, [0.45, 0.55, 0.70]); cx += pw; }
  });

  let y = BANNER_Y - 10;

  // 6. Section Headers with Mini Vector Icons
  const drawSectionIcon = (type, ix, iy, col) => {
    if (type === 'summary') {
      drawStar(ix + 4.5, iy + 4.5, 4.5, col);
    } else if (type === 'edu') {
      drawPoly([[ix, iy + 5], [ix + 5, iy + 8], [ix + 10, iy + 5], [ix + 5, iy + 2]], col, 0.6, true);
      drawLine(ix + 2, iy + 3.5, ix + 2, iy + 1, col, 0.9);
      drawLine(ix + 8, iy + 3.5, ix + 8, iy + 1, col, 0.9);
      drawLine(ix + 2, iy + 1, ix + 8, iy + 1, col, 0.9);
    } else if (type === 'skills') {
      drawLine(ix + 3.5, iy + 8, ix + 0.5, iy + 4.5, col, 1.1);
      drawLine(ix + 0.5, iy + 4.5, ix + 3.5, iy + 1, col, 1.1);
      drawLine(ix + 6.5, iy + 8, ix + 9.5, iy + 4.5, col, 1.1);
      drawLine(ix + 9.5, iy + 4.5, ix + 6.5, iy + 1, col, 1.1);
    } else if (type === 'projects') {
      drawPoly([[ix + 5, iy + 9], [ix + 9.5, iy + 6.5], [ix + 5, iy + 4], [ix + 0.5, iy + 6.5]], col, 0.8);
      drawLine(ix + 0.5, iy + 4.5, ix + 5, iy + 2, col, 0.9);
      drawLine(ix + 9.5, iy + 4.5, ix + 5, iy + 2, col, 0.9);
      drawLine(ix + 0.5, iy + 2.5, ix + 5, iy, col, 0.9);
      drawLine(ix + 9.5, iy + 2.5, ix + 5, iy, col, 0.9);
    } else if (type === 'certs') {
      drawEllipse(ix + 5, iy + 6.2, 3.2, 3.2, 0, col, 1.0);
      drawLine(ix + 3.2, iy + 3.2, ix + 2.2, iy, col, 1.0);
      drawLine(ix + 6.8, iy + 3.2, ix + 7.8, iy, col, 1.0);
    }
  };

  const drawSection = (title, accent = CYAN, iconType = 'summary', first = false) => {
    y -= first ? 14 : 18;
    fillRect(M, y - 4, RIGHT_X - M, 18, [0.94, 0.965, 0.995]);
    fillRect(M, y - 4, 3.8, 18, accent);
    drawSectionIcon(iconType, M + 9, y + 0.2, accent);
    drawText(title.toUpperCase(), M + 24, y + 1, 10.6, true, INDIGO);
    drawLine(M, y - 4, RIGHT_X, y - 4, [0.82, 0.87, 0.94], 0.7);
    y -= 18;
  };

  const drawPara = (txt, x, s = 9.4, b = false, rgb = DARK) => {
    const lh = s * 1.3, maxW = RIGHT_X - x; let line = '';
    for (const w of String(txt).trim().split(/\s+/)) {
      const test = line ? `${line} ${w}` : w;
      if (measureText(test, s, b) > maxW && line) { drawText(line, x, y, s, b, rgb); y -= lh; line = w; } else line = test;
    }
    if (line) { drawText(line, x, y, s, b, rgb); y -= lh; }
  };

  const drawBullet = ({ prefix = '', text = '', size = 9.2, dotColor = CYAN }) => {
    const lh = size * 1.26, bx = M + 4, tx = bx + 11, sw = measureText(' ', size, false);
    fillRect(bx, y + 2.2, 3.5, 3.5, dotColor);
    const toks = [
      ...(prefix ? prefix.trim().split(/\s+/).map((txt) => ({ txt, bold: true, rgb: BLACK })) : []),
      ...(text ? text.trim().split(/\s+/).map((txt) => ({ txt, bold: false, rgb: DARK })) : []),
    ];
    let x = tx, first = true;
    for (const tok of toks) {
      const w = measureText(tok.txt, size, tok.bold);
      if (!first && x + sw + w > RIGHT_X) { y -= lh; x = tx; first = true; }
      if (!first) x += sw;
      drawText(tok.txt, x, y, size, tok.bold, tok.rgb);
      x += w; first = false;
    }
    y -= lh + 3;
  };

  drawSection('Professional Summary', CYAN, 'summary', true);
  drawPara('Software engineer specializing in Android development (Kotlin, Jetpack Compose), modern web technologies (React, TypeScript, Three.js), and interactive 3D experiences. Experienced in scientific visualization, astrophysics simulations, multimedia systems, AI/ML, computer vision, and building scalable, high-performance applications.', M);

  drawSection('Education', PINK, 'edu');
  drawText('B.Tech in Computer Science & Engineering', M, y, 9.7, true, BLACK);
  drawText('2024 - 2027', RIGHT_X - measureText('2024 - 2027', 9.4, true), y, 9.4, true, INDIGO); y -= 13.5;
  drawText(`Institute of Technology & Management, GIDA, Gorakhpur (AKTU)${RESUME_CONFIG.cgpa.trim() ? `  |  CGPA: ${RESUME_CONFIG.cgpa.trim()}` : ''}`, M, y, 9.2, false, DARK); y -= 13;
  drawText(`Class XII (Science)${RESUME_CONFIG.schoolXII.trim() ? ` - ${RESUME_CONFIG.schoolXII.trim()}` : ''} (2022)   |   Class X${RESUME_CONFIG.schoolX.trim() ? ` - ${RESUME_CONFIG.schoolX.trim()}` : ''} (2020)`, M, y, 9.1, false, DARK); y -= 4;

  drawSection('Technical Skills', INDIGO, 'skills');
  [
    ['Android Development:', 'Kotlin, Jetpack Compose, Hilt (DI), Room DB, Paging 3, Coil, Apache POI, Coroutines & Flow, Gradle KTS, Google Play Console'],
    ['3D & Web Engineering:', 'React, TypeScript, Three.js, React Three Fiber (R3F), WebGL / GLSL Shaders, Tailwind CSS, Framer Motion, Lenis, Vite'],
    ['Cloud, Tools & Extensions:', 'Firebase (Hosting, Firestore), Git & GitHub, Chrome Extensions (MV3), glTF-Transform / Draco, Node.js, REST APIs'],
    ['AI/ML, Space & GIS:', 'Python, AI/ML for Geodata, Computer Vision, NASA Remote Sensing, ISRO / IIRS GIS & GNSS, Hyperspectral & Microwave RS'],
  ].forEach(([prefix, text]) => drawBullet({ prefix, text, dotColor: CYAN }));

  drawSection('Projects', PINK, 'projects');
  const drawProjectLinks = (num, label, cat, size = 9.2) => {
    const list = PROJECTS.filter((p) => p[1] === cat);
    if (!list.length) return;
    const lh = size * 1.28, bx = M + 2, tx = bx + 15, spW = measureText(' ', size, false), sepW = measureText(', ', size, false);
    drawText(`${num}.`, bx, y, size, true, PINK);
    let x = tx;
    const pref = `${label}:`;
    drawText(pref, x, y, size, true, BLACK);
    x += measureText(pref, size, true) + spW;
    list.forEach(([name, , , , uri], idx) => {
      const w = measureText(name, size, false);
      const isLast = idx === list.length - 1;
      if (x + w + (isLast ? 0 : sepW) > RIGHT_X && x > tx) { y -= lh; x = tx; }
      drawLink(name, uri, x, y, size, false, BLUE);
      x += w;
      if (!isLast) { drawText(', ', x, y, size, false, DARK); x += sepW; }
    });
    y -= lh + 3.5;
  };

  [
    ['Android', 'Android'],
    ['3D Simulators', '3D Simulators'],
    ['Websites', 'Websites'],
    ['Website Games', 'Website Games'],
    ['Extensions', 'Extensions'],
  ].forEach(([label, cat], i) => drawProjectLinks(i + 1, label, cat));

  drawSection('Certifications & Training', CYAN, 'certs');
  [
    ['NASA (ARSET & Open Science):', 'Completed 7 certifications in Fundamentals of Remote Sensing, Air Quality Applications, Hyperspectral Data for Land & Coastal Systems, Sustainable Earth Science, and NASA Open Science 101.'],
    ['ISRO / IIRS (13 Specialized Courses):', 'Certified in AI/ML for Geodata Analysis & Hydroinformatics, GIS & GNSS, Microwave & Hyperspectral Remote Sensing, NISAR Applications, Tropical Cyclone Forecasting, and Planetary Raman Spectroscopy.'],
    ['Android & Artificial Intelligence:', 'Certified in Android App Development with AI, YUVA AI for All, and Operating Systems Basics.'],
    ['Achievements:', "Participant, TATA Crucible Campus Quiz 2025 and Puzzler's Pursuit."],
  ].forEach(([prefix, text]) => drawBullet({ prefix, text, size: 9.0, dotColor: PINK }));

  // Subtle bottom accent bar
  fillRect(18, 18, (PAGE_W - 36) * 0.55, 3, CYAN);
  fillRect(18 + (PAGE_W - 36) * 0.55, 18, (PAGE_W - 36) * 0.45, 3, PINK);

  const objects = [];
  const addObj = (body) => (objects.push(body), objects.length);
  addObj(''); addObj('');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const stream = cmds.join('\n'), cid = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  const aids = annots.map((a) => addObj(`<< /Type /Annot /Subtype /Link /Rect [${a.rect.map((n) => n.toFixed(2)).join(' ')}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${enc(a.uri)}) >> >>`));
  const pid = addObj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R${aids.length ? ` /Annots [${aids.map((id) => `${id} 0 R`).join(' ')}]` : ''} >>`);
  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pid} 0 R] /Count 1 >>`;

  let pdf = '%PDF-1.4\n', offsets = [0];
  objects.forEach((b, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${b}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('') + `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })), download: 'Ishan_Mall_Resume.pdf' });
  document.body.appendChild(link); link.click();
  setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 1500);
};

const SEOHead = ({ lang = 'en' }) => {
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    const title = lang === 'hi' ? 'ईशान मल्ल (Ishan Mall) — एंड्रॉइड डेवलपर, सॉफ्टवेयर इंजीनियर, ऐप्स, वेबसाइट्स व प्रमाणपत्र' : 'Ishan Mall — Android Developer, Software Engineer | Apps, 3D Websites & Certifications';
    const desc = 'Official portfolio of Ishan Mall (B.Tech CSE, AKTU, Gorakhpur). Published Android apps, 3D WebGL/React websites, water & astrophysics simulators, 3D web games, Chrome extensions, and NASA/ISRO certifications.';
    document.title = title;
    const setM = (a, k, c) => { let el = document.head.querySelector(`meta[${a}="${k}"]`); if (!el) { el = document.createElement('meta'); el.setAttribute(a, k); document.head.appendChild(el); } el.setAttribute('content', c); };
    [['name', 'description', desc], ['name', 'author', 'Ishan Mall'], ['name', 'robots', 'index, follow'], ['property', 'og:type', 'profile'], ['property', 'og:url', SITE_URL], ['property', 'og:title', title], ['property', 'og:description', desc], ['property', 'og:image', `${SITE_URL}${PROFILE_IMG}`], ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', title], ['name', 'twitter:description', desc], ['name', 'twitter:image', `${SITE_URL}${PROFILE_IMG}`]].forEach(([a, k, c]) => setM(a, k, c));
    const link = document.head.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }));
    link.href = `${SITE_URL}/`;
    const s = document.getElementById('ishan-mall-jsonld') || document.head.appendChild(Object.assign(document.createElement('script'), { id: 'ishan-mall-jsonld', type: 'application/ld+json' }));
    s.textContent = JSON.stringify(STRUCTURED_DATA);
  }, [lang]);
  return null;
};

let audioCtx = null;
const playUISound = () => {
  if (typeof window === 'undefined') return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), t = audioCtx.currentTime;
    osc.frequency.setValueAtTime(600, t); osc.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
    gain.gain.setValueAtTime(0.12, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
    osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(t + 0.05);
  } catch {}
};

const TranslationContext = React.createContext({ lang: 'en', t: (en) => en });

const Text3D = ({ as: Tag = 'span', id, children, className = '', depth = 4, gradient = null, color = 'text-slate-900', shadowColor = '#cbd5e1', isMobile = false, onClick }) => {
  const d = isMobile ? Math.max(1, Math.floor(depth / 2)) : depth;
  const shadow = Array.from({ length: d }, (_, i) => `${i + 1}px ${i + 1}px 0px ${shadowColor}`).join(', ');
  return (
    <Tag id={id} onClick={onClick} className={`relative ${Tag === 'span' ? 'inline-block' : 'block'} ${className} group cursor-default`}>
      <span aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ color: 'transparent', textShadow: shadow, zIndex: -1 }}>{children}</span>
      <span className={`relative z-10 block ${gradient ? `bg-clip-text text-transparent bg-gradient-to-r ${gradient}` : color}`}>{children}</span>
    </Tag>
  );
};

class SceneErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.warn('3D fallback:', err?.message || err); }
  render() { return this.state.hasError ? (this.props.fallback ?? null) : this.props.children; }
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const ROAD_HALF = 3.8, SIDEWALK_OUTER = 6.8, DECK_Y = 0, GROUND_Y = -0.08, SCROLL_T_START = 0.24, SCROLL_T_END = 0.74;
const scrollToT = (s) => SCROLL_T_START + THREE.MathUtils.clamp(s, 0, 1) * (SCROLL_T_END - SCROLL_T_START);

const trackCurve = new THREE.CatmullRomCurve3([
  [0, 0, 96], [0, 0, 52], [0, 0, 12], [10, 0, -24], [6, 0, -60], [-10, 0, -96],
  [-12, 0, -132], [7, 0, -168], [0, 0, -206], [-5, 0, -248], [-2, 0, -294],
].map((p) => new THREE.Vector3(...p)), false, 'centripetal', 0.5);

const TRACK_SAMPLES = Array.from({ length: 240 }, (_, i) => trackCurve.getPointAt(i / 239));
const minTrackDistXZ = (x, z) => { let b = Infinity; for (const p of TRACK_SAMPLES) { const d = (x - p.x) ** 2 + (z - p.z) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
const getTrackFrame = (rawT, out = null) => {
  const t = THREE.MathUtils.clamp(rawT, 0, 1), point = trackCurve.getPointAt(t), tangent = trackCurve.getTangentAt(t).normalize(), right = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  return out ? (out.point.copy(point), out.tangent.copy(tangent), out.right.copy(right), out) : { point, tangent, right };
};
const START_POINT = trackCurve.getPointAt(SCROLL_T_START);

const buildRibbonGeo = (segs, lOff, rOff, y, uMax, vMax) => {
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, { point, right } = getTrackFrame(t);
    pos.push(point.x + right.x * lOff, y, point.z + right.z * lOff, point.x + right.x * rOff, y, point.z + right.z * rOff);
    uvs.push(0, t * vMax, uMax, t * vMax);
    if (i < segs) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(), uv = new THREE.Float32BufferAttribute(uvs, 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', uv); g.setAttribute('uv1', uv); g.setIndex(idx); g.computeVertexNormals();
  return g;
};

const buildSidewalkGeo = (segs, side) => {
  const pos = [], uvs = [], idx = [], inner = side * ROAD_HALF, outer = side * SIDEWALK_OUTER;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, { point, right } = getTrackFrame(t);
    const xI = point.x + right.x * inner, zI = point.z + right.z * inner, xO = point.x + right.x * outer, zO = point.z + right.z * outer;
    pos.push(xI, GROUND_Y, zI, xI, DECK_Y + 0.16, zI, xO, DECK_Y + 0.16, zO, xO, GROUND_Y, zO);
    uvs.push(0, t * 92, 0.15, t * 92, 1, t * 92, 1.15, t * 92);
    if (i < segs) {
      const a = i * 4, b = a + 4;
      for (let k = 0; k < 3; k++) side > 0 ? idx.push(a + k, a + k + 1, b + k + 1, a + k, b + k + 1, b + k) : idx.push(a + k, b + k + 1, a + k + 1, a + k, b + k, b + k + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};

const makeCanvasTex = (w, h, draw, opts = {}) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  if (opts.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.flipY !== undefined) { t.flipY = opts.flipY; t.needsUpdate = true; }
  return t;
};

const makeAsphaltFallbackTex = () => makeCanvasTex(256, 256, (ctx) => {
  ctx.fillStyle = '#364050'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) { const v = 42 + ((Math.random() * 34) | 0); ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`; ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
}, { repeat: [2, 92] });

const makeFacadeFallbackTex = (hue, warm, mask = false) => makeCanvasTex(256, 512, (ctx) => {
  ctx.fillStyle = mask ? '#000' : warm ? '#d6d3ce' : '#cbd5e1'; ctx.fillRect(0, 0, 256, 512);
  for (let y = 18; y < 492; y += 34) {
    if (!mask) { ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, y - 4, 256, 3); }
    for (let x = 14; x < 242; x += 38) {
      if (mask) { if (((x * 17 + y * 31) % 7) > 2) { ctx.fillStyle = (x + y) % 3 === 0 ? '#fde68a' : '#bae6fd'; ctx.fillRect(x + 2, y + 2, 22, 18); } }
      else { ctx.fillStyle = `hsl(${hue},38%,${32 + ((x * y) % 18)}%)`; ctx.fillRect(x, y, 26, 22); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 2, y + 2, 22, 6); }
    }
  }
}, { wrap: true });

const makeMilestoneSignTex = (title, sub, accent) => makeCanvasTex(512, 160, (ctx) => {
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = accent; ctx.fillRect(24, 28, 12, 104);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 44px system-ui,sans-serif'; ctx.fillText(title, 54, 78);
  ctx.fillStyle = '#94a3b8'; ctx.font = '700 22px monospace'; ctx.fillText(sub, 54, 118);
});

const makeBillboardTex = (eyebrow, title, sub, accent, flipY = false) => makeCanvasTex(1024, 410, (ctx) => {
  const bg = ctx.createLinearGradient(0, 0, 1024, 410);
  bg.addColorStop(0, '#0b1120'); bg.addColorStop(0.6, '#111827'); bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 410);
  ctx.strokeStyle = accent; ctx.lineWidth = 14; ctx.strokeRect(18, 18, 988, 374);
  ctx.fillStyle = accent; ctx.fillRect(46, 54, 16, 302); ctx.font = '800 30px monospace'; ctx.fillText(eyebrow, 92, 114);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 84px system-ui,sans-serif'; ctx.fillText(title, 92, 224);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '700 34px system-ui,sans-serif'; ctx.fillText(sub, 92, 302);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(92, 330, 840, 6);
}, { flipY });

const makeGlowPoolTex = (inner, mid) => makeCanvasTex(256, 256, (ctx) => {
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, inner); g.addColorStop(0.45, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
});

function SkyDome({ themeMode = 'day' }) {
  const matRef = React.useRef(null);
  const atmo = React.useMemo(() => computeSkyAtmosphere(themeMode), [themeMode]);
  const uniforms = React.useMemo(() => ({
    uSun: { value: new THREE.Vector3(...atmo.sun) },
    uMoon: { value: new THREE.Vector3(...atmo.moon) },
    uSunCol: { value: new THREE.Vector3(...atmo.sunCol) },
    uMoonCol: { value: new THREE.Vector3(...atmo.moonCol) },
    uTime: { value: 0 },
    uTurb: { value: atmo.turb },
    uMorn: { value: atmo.morn },
    uEve: { value: atmo.eve },
    uExposure: { value: atmo.exposure },
  }), []);

  React.useEffect(() => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    u.uSun.value.set(...atmo.sun);
    u.uMoon.value.set(...atmo.moon);
    u.uSunCol.value.set(...atmo.sunCol);
    u.uMoonCol.value.set(...atmo.moonCol);
    u.uTurb.value = atmo.turb;
    u.uMorn.value = atmo.morn;
    u.uEve.value = atmo.eve;
    u.uExposure.value = atmo.exposure;
  }, [atmo]);

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });

  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[180, 64, 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={SKY_DOME_VS}
        fragmentShader={SKY_DOME_FS}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

const DynamicSunLight = ({ scrollYProgress, themeMode, isMobile }) => {
  const lightRef = useRef(null), targetObj = useMemo(() => new THREE.Object3D(), []);
  const fRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day, sz = isMobile ? 2048 : 4096;
  useEffect(() => { if (lightRef.current) lightRef.current.target = targetObj; }, [targetObj]);
  useFrame(() => {
    if (!lightRef.current) return;
    const { point } = getTrackFrame(scrollToT(THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1)), fRef.current);
    targetObj.position.set(point.x, DECK_Y, point.z - 4); targetObj.updateMatrixWorld();
    lightRef.current.position.set(point.x + theme.sunPos[0], theme.sunPos[1], point.z - 4 + theme.sunPos[2]);
  });
  return <><primitive object={targetObj} /><directionalLight ref={lightRef} castShadow intensity={theme.sunInt} color={theme.sunColor} shadow-mapSize-width={sz} shadow-mapSize-height={sz} shadow-bias={-0.00025} shadow-normalBias={0.02} shadow-camera-near={2} shadow-camera-far={120} shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={28} shadow-camera-bottom={-28} /></>;
};

const SpeedParticles = ({ scrollYProgress, telemetryRef, reducedMotion, themeMode }) => {
  const pointsRef = useRef(null), fRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const { geo, mat } = useMemo(() => {
    const count = 160, pos = new Float32Array(count * 3), scl = new Float32Array(count), rand = mkSeed(1337);
    for (let i = 0; i < count; i++) { pos[i * 3] = (rand() - 0.5) * 14; pos[i * 3 + 1] = 0.25 + rand() * 5.2; pos[i * 3 + 2] = (rand() - 0.5) * 32; scl[i] = 0.6 + rand() * 1.4; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aScale', new THREE.BufferAttribute(scl, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uSpeed: { value: 0 }, uColor: { value: new THREE.Color('#38bdf8') }, uOpacity: { value: 0.35 } },
      vertexShader: `attribute float aScale;uniform float uTime,uSpeed;varying float vAlpha;void main(){vec3 p=position;p.z=mod(p.z+uTime*(1.2+uSpeed*18.)+16.,32.)-16.;p.y+=sin(uTime*1.6+p.x*.7)*.14;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=aScale*(28./max(-mv.z,1.));vAlpha=smoothstep(16.,4.,abs(p.z));gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform vec3 uColor;uniform float uOpacity;varying float vAlpha;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(uColor,pow(1.-d*2.,2.)*vAlpha*uOpacity);}`,
    });
    return { geo: g, mat: m };
  }, []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame(({ clock }) => {
    if (!pointsRef.current || reducedMotion) return;
    const { point } = getTrackFrame(scrollToT(THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1)), fRef.current);
    pointsRef.current.position.set(point.x, DECK_Y, point.z);
    const sp = Math.min(1, (telemetryRef?.current?.speedKmh || 0) / 180);
    mat.uniforms.uTime.value = clock.elapsedTime; mat.uniforms.uSpeed.value = sp;
    mat.uniforms.uColor.value.set(themeMode === 'sunset' ? '#fdba74' : themeMode === 'night' ? '#38bdf8' : '#e0f2fe');
    mat.uniforms.uOpacity.value = (themeMode === 'day' ? 0.22 : 0.42) + sp * 0.35;
  });
  return reducedMotion ? null : <points ref={pointsRef} geometry={geo} material={mat} frustumCulled={false} />;
};

const CityRoadMesh = ({ maps, isMobile, themeMode, hideProceduralLamps = false }) => {
  const dashRef = useRef(null), poleRef = useRef(null), armRef = useRef(null), headRef = useRef(null), coneRef = useRef(null);
  const fallbackRoad = useMemo(() => (maps?.road?.map ? null : makeAsphaltFallbackTex()), [maps]);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day, wetU = useRef({ value: SCENE_THEMES.day.roadWetness });

  const roadMaterial = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: maps?.road?.map ? '#646e7d' : '#ffffff', map: maps?.road?.map || fallbackRoad, normalMap: maps?.road?.normalMap || null,
      normalScale: new THREE.Vector2(1.05, 1.05), roughnessMap: maps?.road?.roughnessMap || null, metalnessMap: maps?.road?.metalnessMap || null,
      aoMap: maps?.road?.aoMap || null, aoMapIntensity: maps?.road?.aoMap ? 1.0 : 0, roughness: maps?.road?.roughnessMap ? 0.68 : 0.62,
      metalness: maps?.road?.metalnessMap ? 0.38 : 0.18, envMapIntensity: 1.9,
    });
    m.customProgramCacheKey = () => 'wet-asphalt-pbr-v3';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWetness = wetU.current;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', 'varying vec3 vRoadW;\n#include <common>').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRoadW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `uniform float uWetness;varying vec3 vRoadW;float rH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rH(i),rH(i+vec2(1,0)),f.x),mix(rH(i+vec2(0,1)),rH(i+vec2(1,1)),f.x),f.y);}\n#include <common>`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nfloat pMask=smoothstep(.44,.72,rN(vRoadW.xz*.13)*.62+rN(vRoadW.xz*.38)*.38)*uWetness;float grain=(rH(floor(vRoadW.xz*26.))-.5)*.045;diffuseColor.rgb=diffuseColor.rgb*(1.-pMask*.42)+grain;`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.035,pMask);`);
    };
    return m;
  }, [maps, fallbackRoad]);

  useEffect(() => () => roadMaterial.dispose(), [roadMaterial]);
  useFrame((_, d) => { wetU.current.value = THREE.MathUtils.lerp(wetU.current.value, (SCENE_THEMES[themeMode] || SCENE_THEMES.day).roadWetness, 1 - Math.exp(-Math.min(d, 0.1) * 4)); });

  const assets = useMemo(() => {
    const segs = isMobile ? 220 : 380, dashes = [], poles = [], arms = [], heads = [], cones = [];
    const basis = new THREE.Matrix4(), negT = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    const dashN = isMobile ? 76 : 124, lampN = isMobile ? 20 : 34;
    for (let i = 0; i < dashN; i++) {
      const { point, tangent, right } = getTrackFrame((i + 0.5) / dashN); negT.copy(tangent).negate();
      dashes.push(basis.clone().makeBasis(right, WORLD_UP, negT).setPosition(point.x, DECK_Y + 0.03, point.z));
    }
    for (let i = 1; i < lampN; i++) {
      const { point, tangent, right } = getTrackFrame(i / lampN); q.setFromAxisAngle(WORLD_UP, Math.atan2(tangent.x, tangent.z));
      for (const s of [-1, 1]) {
        const bx = point.x + right.x * s * (ROAD_HALF + 0.55), bz = point.z + right.z * s * (ROAD_HALF + 0.55);
        const hx = bx - right.x * s * 1.15, hz = bz - right.z * s * 1.15;
        poles.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 2.7, bz), q, one));
        arms.push(new THREE.Matrix4().compose(new THREE.Vector3(bx - right.x * s * 0.65, DECK_Y + 5.15, bz - right.z * s * 0.65), q, one));
        heads.push(new THREE.Matrix4().compose(new THREE.Vector3(hx, DECK_Y + 5.05, hz), q, one));
        cones.push(new THREE.Matrix4().compose(new THREE.Vector3(hx, DECK_Y + 2.55, hz), q, one));
      }
    }
    return {
      roadGeo: buildRibbonGeo(segs, -ROAD_HALF, ROAD_HALF, DECK_Y + 0.01, 2, 92),
      leftEdgeGeo: buildRibbonGeo(segs, -ROAD_HALF + 0.14, -ROAD_HALF + 0.28, DECK_Y + 0.025, 1, 1),
      rightEdgeGeo: buildRibbonGeo(segs, ROAD_HALF - 0.28, ROAD_HALF - 0.14, DECK_Y + 0.025, 1, 1),
      leftWalkGeo: buildSidewalkGeo(segs, -1), rightWalkGeo: buildSidewalkGeo(segs, 1),
      dashes, poles, arms, heads, cones,
    };
  }, [isMobile]);

  useEffect(() => {
    applyMatrices(dashRef.current, assets.dashes);
    if (!hideProceduralLamps) {
      applyMatrices(poleRef.current, assets.poles); applyMatrices(armRef.current, assets.arms);
      applyMatrices(headRef.current, assets.heads); applyMatrices(coneRef.current, assets.cones);
    }
  }, [assets, hideProceduralLamps, theme.lampConeOpacity]);

  useEffect(() => () => { [assets.roadGeo, assets.leftEdgeGeo, assets.rightEdgeGeo, assets.leftWalkGeo, assets.rightWalkGeo].forEach((g) => g.dispose()); fallbackRoad?.dispose(); }, [assets, fallbackRoad]);

  return (
    <group>
      <mesh position={[0, GROUND_Y, -100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[520, 560]} /><meshStandardMaterial color={themeMode === 'night' ? '#334155' : maps?.ground?.map ? '#cbd5e1' : '#dbe3ec'} map={maps?.ground?.map || null} normalMap={maps?.ground?.normalMap || null} normalScale={new THREE.Vector2(0.35, 0.35)} roughness={0.92} /></mesh>
      <mesh geometry={assets.roadGeo} material={roadMaterial} receiveShadow />
      <mesh geometry={assets.leftEdgeGeo} receiveShadow><meshStandardMaterial color="#f8fafc" roughness={0.6} /></mesh>
      <mesh geometry={assets.rightEdgeGeo} receiveShadow><meshStandardMaterial color="#f8fafc" roughness={0.6} /></mesh>
      <mesh geometry={assets.leftWalkGeo} receiveShadow castShadow><meshStandardMaterial color={themeMode === 'night' ? '#64748b' : '#d9e0e8'} map={maps?.sidewalk?.map || null} roughness={0.86} /></mesh>
      <mesh geometry={assets.rightWalkGeo} receiveShadow castShadow><meshStandardMaterial color={themeMode === 'night' ? '#64748b' : '#d9e0e8'} map={maps?.sidewalk?.map || null} roughness={0.86} /></mesh>
      <instancedMesh ref={dashRef} args={[null, null, assets.dashes.length]} frustumCulled={false} receiveShadow><boxGeometry args={[0.16, 0.02, 1.55]} /><meshStandardMaterial color="#fef08a" roughness={0.55} /></instancedMesh>
      {!hideProceduralLamps && (<>
        <instancedMesh ref={poleRef} args={[null, null, assets.poles.length]} frustumCulled={false} castShadow receiveShadow><cylinderGeometry args={[0.06, 0.09, 5.1, 8]} /><meshStandardMaterial color="#334155" metalness={0.72} roughness={0.28} /></instancedMesh>
        <instancedMesh ref={armRef} args={[null, null, assets.arms.length]} frustumCulled={false} castShadow><boxGeometry args={[1.35, 0.08, 0.08]} /><meshStandardMaterial color="#334155" metalness={0.72} roughness={0.28} /></instancedMesh>
        <instancedMesh ref={headRef} args={[null, null, assets.heads.length]} frustumCulled={false}><boxGeometry args={[0.55, 0.12, 0.24]} /><meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={theme.lampGlow} toneMapped={false} /></instancedMesh>
        {theme.lampConeOpacity > 0 && <instancedMesh ref={coneRef} args={[null, null, assets.cones.length]} frustumCulled={false}><coneGeometry args={[2.1, 4.9, 12, 1, true]} /><meshBasicMaterial color="#fef08a" transparent opacity={theme.lampConeOpacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></instancedMesh>}
      </>)}
    </group>
  );
};

const TexturedCityRoad = ({ isMobile, themeMode, hideProceduralLamps }) => {
  const { scene } = useGLTF(MODELS.road, true, true, extendGLTFLoader);
  const maps = useMemo(() => {
    let mat = null; scene.traverse((c) => { if (c.isMesh && c.material && !mat) mat = c.material; });
    if (!mat) return null;
    const prep = (tex, rx, ry, isColor = false) => {
      if (!tex) return null;
      const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = isMobile ? 4 : 16;
      if (isColor) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
    };
    return {
      road: { map: prep(mat.map, 1.8, 92, true), normalMap: prep(mat.normalMap, 1.8, 92), roughnessMap: prep(mat.roughnessMap, 1.8, 92), metalnessMap: prep(mat.metalnessMap, 1.8, 92), aoMap: prep(mat.aoMap, 1.8, 92) },
      sidewalk: { map: prep(mat.map, 0.8, 92, true) },
      ground: { map: prep(mat.map, 84, 90, true), normalMap: prep(mat.normalMap, 84, 90) },
    };
  }, [scene, isMobile]);
  useEffect(() => () => { if (maps) Object.values(maps).forEach((g) => Object.values(g).forEach((t) => t?.dispose())); }, [maps]);
  return <CityRoadMesh maps={maps} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={hideProceduralLamps} />;
};

const CityBuildingsMesh = ({ facadeMaps, isMobile, themeMode }) => {
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)], theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const fb = useMemo(() => ({ a: facadeMaps?.a ? null : makeFacadeFallbackTex(210, false), b: facadeMaps?.b ? null : makeFacadeFallbackTex(200, true), c: facadeMaps?.c ? null : makeFacadeFallbackTex(198, false), mask: makeFacadeFallbackTex(210, false, true) }), [facadeMaps]);
  const lists = useMemo(() => {
    const out = [[], [], [], []], placed = [], rand = mkSeed(42), q = new THREE.Quaternion();
    const rows = isMobile ? [{ dist: 12.2, count: 40, minH: 10, maxH: 22 }] : [{ dist: 12, count: 52, minH: 10, maxH: 24 }, { dist: 21.5, count: 34, minH: 18, maxH: 36 }];
    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.count; i++) {
        const { point, tangent, right } = getTrackFrame(0.01 + (i / Math.max(1, row.count - 1)) * 0.98);
        for (const side of [-1, 1]) {
          const w = 4.8 + rand() * 3.4, d = 4.8 + rand() * 3, h = row.minH + rand() * (row.maxH - row.minH), lat = row.dist + (rand() - 0.5) * 1.6;
          const x = point.x + right.x * side * lat, z = point.z + right.z * side * lat, rad = Math.max(w, d) * 0.55;
          if (minTrackDistXZ(x, z) < SIDEWALK_OUTER + Math.max(w, d) * 0.56 || placed.some(([px, pz, pr]) => (px - x) ** 2 + (pz - z) ** 2 < (pr + rad) ** 2)) continue;
          q.setFromAxisAngle(WORLD_UP, Math.atan2(tangent.x, tangent.z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2));
          out[(i + rIdx * 2 + (side > 0 ? 1 : 0)) % 3].push(new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + h / 2, z), q, new THREE.Vector3(w, h, d)));
          out[3].push(new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + h + 0.45, z), q, new THREE.Vector3(w * 0.72, 0.9, d * 0.72)));
          placed.push([x, z, rad]);
        }
      }
    });
    return out;
  }, [isMobile]);

  useEffect(() => { lists.forEach((l, i) => applyMatrices(refs[i].current, l)); }, [lists]);
  useEffect(() => () => Object.values(fb).forEach((t) => t?.dispose()), [fb]);
  const specs = [
    { color: '#f1f5f9', map: facadeMaps?.a || fb.a, em: '#fef08a', emI: theme.windowGlow, r: 0.54, m: 0.26, env: 1.2 },
    { color: '#f8fafc', map: facadeMaps?.b || facadeMaps?.a || fb.b, em: '#bae6fd', emI: theme.windowGlow * 0.85, r: 0.6, m: 0.2, env: 1.15 },
    { color: '#dbeafe', map: facadeMaps?.c || facadeMaps?.a || fb.c, em: '#38bdf8', emI: theme.windowGlow * 0.95, r: 0.2, m: 0.75, env: 1.55, gR: facadeMaps?.glassRough || null },
  ];
  return (
    <group>
      {specs.map((s, i) => lists[i].length > 0 && (
        <instancedMesh key={i} ref={refs[i]} args={[null, null, lists[i].length]} frustumCulled={false} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={s.color} map={s.map} roughnessMap={s.gR || null} metalnessMap={s.gR || null} emissive={s.em} emissiveMap={fb.mask} emissiveIntensity={s.emI} roughness={s.r} metalness={s.m} envMapIntensity={s.env} />
        </instancedMesh>
      ))}
      {lists[3].length > 0 && <instancedMesh ref={refs[3]} args={[null, null, lists[3].length]} frustumCulled={false} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#64748b" map={facadeMaps?.roof || null} roughness={0.75} metalness={0.22} /></instancedMesh>}
    </group>
  );
};

const TexturedCityBuildings = ({ isMobile, themeMode }) => {
  const { scene } = useGLTF(MODELS.buildings, true, true, extendGLTFLoader);
  const facadeMaps = useMemo(() => {
    const byName = {}, any = []; let glassRough = null;
    scene.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const n = c.material.name || '';
      if (c.material.map) { byName[n] ||= c.material.map; if (!any.includes(c.material.map)) any.push(c.material.map); }
      if (!glassRough && /Material\.002|Material\.005|Material\.010/i.test(n)) glassRough = c.material.roughnessMap || c.material.metalnessMap || null;
    });
    const ct = (tex, rx, ry, col = true) => { if (!tex) return null; const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = isMobile ? 4 : 16; if (col) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
    const m1 = byName['Material.001'] || any[0] || null;
    return { a: ct(m1, 1, 2), b: ct(byName['Material.004'] || byName['Material.007'] || any[1] || m1, 1, 2), c: ct(byName['Material.009'] || byName['Material.011'] || byName['Material.002'] || byName['Material.005'] || any[2] || m1, 1, 2), roof: ct(byName['Material.003'] || null, 1, 1), glassRough: ct(glassRough, 1, 2, false) };
  }, [scene]);
  useEffect(() => () => Object.values(facadeMaps).forEach((t) => t?.dispose()), [facadeMaps]);
  return <CityBuildingsMesh facadeMaps={facadeMaps} isMobile={isMobile} themeMode={themeMode} />;
};

const RoadsideTrees = ({ isMobile, reducedMotion }) => {
  const { scene } = useGLTF(MODELS.tree, true, true, extendGLTFLoader);
  const trunkRef = useRef(null), leafRef = useRef(null), planterRef = useRef(null), windU = useRef({ value: 0 });
  const data = useMemo(() => {
    scene.updateWorldMatrix(true, true);
    const meshes = []; scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) meshes.push(o); });
    if (!meshes.length) return null;
    const instL = meshes.find((m) => m.isInstancedMesh) || null;
    const trunks = meshes.filter((m) => m !== instL).sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    const trunkMesh = trunks[0] || meshes[0], leafMesh = instL || trunks.find((m) => m !== trunkMesh) || null;
    const leafMat = leafMesh?.material ? leafMesh.material.clone() : null;
    if (leafMat) {
      Object.assign(leafMat, { alphaTest: 0.25, side: THREE.DoubleSide, transparent: false });
      leafMat.customProgramCacheKey = () => 'roadside-tree-wind-v1';
      leafMat.onBeforeCompile = (sh) => {
        sh.uniforms.uWindTime = windU.current;
        sh.vertexShader = `uniform float uWindTime;\n${sh.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat ph=position.y*.8;\n#ifdef USE_INSTANCING\nph+=instanceMatrix[3].x*.35+instanceMatrix[3].z*.35;\n#endif\ntransformed.x+=sin(uWindTime*1.9+ph)*.14;transformed.z+=cos(uWindTime*1.4+ph)*.09;`);
      };
      leafMat.needsUpdate = true;
    }
    const spots = [], count = isMobile ? 28 : 50, rand = mkSeed(91);
    for (let i = 0; i < count; i++) {
      const { point, right } = getTrackFrame(0.01 + (i / Math.max(1, count - 1)) * 0.98);
      for (const s of [-1, 1]) {
        if (isMobile && (i + (s > 0 ? 1 : 0)) % 2 === 0) continue;
        const x = point.x + right.x * s * 5.75, z = point.z + right.z * s * 5.75;
        if (minTrackDistXZ(x, z) < ROAD_HALF + 1.6 || spots.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 42)) continue;
        spots.push({ x, z, scale: 0.28 + rand() * 0.08, rot: rand() * Math.PI * 2 });
      }
    }
    const trunkMats = [], leafMats = [], planterMats = [], lpt = isMobile ? 24 : 44;
    const dummy = new THREE.Object3D(), tw = new THREE.Matrix4(), q = new THREE.Quaternion(), im = new THREE.Matrix4();
    spots.forEach(({ x, z, scale, rot }) => {
      q.setFromAxisAngle(WORLD_UP, rot);
      tw.compose(new THREE.Vector3(x, DECK_Y + 0.14, z), q, new THREE.Vector3(scale, scale, scale));
      trunkMats.push(tw.clone().multiply(trunkMesh.matrixWorld));
      planterMats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, DECK_Y + 0.2, z), q, new THREE.Vector3(1.15, 0.14, 1.15)));
      if (leafMesh) {
        if (leafMesh.isInstancedMesh && leafMesh.count > 0) {
          const step = Math.max(1, Math.floor(leafMesh.count / lpt)), base = tw.clone().multiply(leafMesh.matrixWorld);
          for (let k = 0; k < leafMesh.count; k += step) { leafMesh.getMatrixAt(k, im); leafMats.push(base.clone().multiply(im)); }
        } else {
          for (let k = 0; k < lpt; k++) {
            const th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1), r = 1.6 + rand() * 3.8, ls = 1 + rand() * 0.85;
            dummy.position.set(Math.sin(ph) * Math.cos(th) * r, 11 + Math.cos(ph) * 4.2, Math.sin(ph) * Math.sin(th) * r);
            dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI); dummy.scale.set(ls, ls, ls); dummy.updateMatrix();
            leafMats.push(tw.clone().multiply(dummy.matrix));
          }
        }
      }
    });
    return { trunkGeo: trunkMesh.geometry, trunkMat: trunkMesh.material, leafGeo: leafMesh?.geometry || null, leafMat, trunkMats, leafMats, planterMats };
  }, [scene, isMobile]);
  useEffect(() => { if (!data) return; applyMatrices(trunkRef.current, data.trunkMats); applyMatrices(leafRef.current, data.leafMats); applyMatrices(planterRef.current, data.planterMats); }, [data]);
  useFrame(({ clock }) => { if (!reducedMotion) windU.current.value = clock.elapsedTime; });
  useEffect(() => () => data?.leafMat?.dispose(), [data]);
  if (!data?.trunkMats.length) return null;
  return (
    <group>
      <instancedMesh ref={planterRef} args={[null, null, data.planterMats.length]} frustumCulled={false} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#57534e" roughness={0.9} /></instancedMesh>
      <instancedMesh ref={trunkRef} args={[data.trunkGeo, data.trunkMat, data.trunkMats.length]} frustumCulled={false} castShadow receiveShadow />
      {data.leafGeo && data.leafMats.length > 0 && <instancedMesh ref={leafRef} args={[data.leafGeo, data.leafMat, data.leafMats.length]} frustumCulled={false} castShadow receiveShadow />}
    </group>
  );
};

const RoadsideMilestones = ({ lang, themeMode }) => {
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const stops = useMemo(() => [
    { t: 0.31, en: 'EXPERIENCE', hi: 'अनुभव', sub: '01 • ANDROID & 3D', accent: '#06b6d4' },
    { t: 0.44, en: 'PROJECTS', hi: 'प्रोजेक्ट्स', sub: `02 • ${PROJECTS.length} BUILDS`, accent: '#ec4899' },
    { t: 0.56, en: 'IN THE LAB', hi: 'प्रयोगशाला', sub: '03 • ACTIVE REPOS', accent: '#f59e0b' },
    { t: 0.67, en: 'CERTIFICATIONS', hi: 'प्रमाणपत्र', sub: '04 • NASA & ISRO', accent: '#8b5cf6' },
  ].map((s) => {
    const { point, tangent } = getTrackFrame(s.t);
    return { ...s, point, yaw: Math.atan2(tangent.x, tangent.z), tex: makeMilestoneSignTex(lang === 'hi' ? s.hi : s.en, s.sub, s.accent) };
  }), [lang]);
  useEffect(() => () => stops.forEach((s) => s.tex.dispose()), [stops]);
  return (
    <group>{stops.map(({ en, point, yaw, tex, accent }) => (
      <group key={en} position={[point.x, DECK_Y, point.z]} rotation={[0, yaw, 0]}>
        {[-4.55, 4.55].map((x) => <mesh key={x} position={[x, 3.1, 0]} castShadow receiveShadow><cylinderGeometry args={[0.14, 0.18, 6.2, 8]} /><meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} /></mesh>)}
        <mesh position={[0, 6.1, 0]} castShadow receiveShadow><boxGeometry args={[9.4, 0.24, 0.28]} /><meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} /></mesh>
        <mesh position={[0, 5.45, 0.16]} castShadow><planeGeometry args={[5.4, 1.65]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={themeMode === 'night' ? 1.05 : themeMode === 'sunset' ? 0.55 : 0.22} roughness={0.32} /></mesh>
        <mesh position={[0, 5.45, -0.16]} rotation={[0, Math.PI, 0]}><planeGeometry args={[5.4, 1.65]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={themeMode === 'night' ? 0.75 : 0.16} roughness={0.32} /></mesh>
        <mesh position={[0, 6.26, 0]}><boxGeometry args={[5.6, 0.08, 0.34]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={theme.lampGlow} toneMapped={false} /></mesh>
      </group>
    ))}</group>
  );
};

const OptionalStreetLamps = ({ url, isMobile, themeMode }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader), coneRef = useRef(null), meshRefs = useRef([]);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const data = useMemo(() => {
    const norm = normalizeGLB(scene, 5.6); norm.updateWorldMatrix(true, true);
    const placements = [], cones = [], stops = isMobile ? 16 : 26, q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 1; i < stops; i++) {
      const { point, tangent, right } = getTrackFrame(i / stops), yaw = Math.atan2(tangent.x, tangent.z);
      for (const s of [-1, 1]) {
        const bx = point.x + right.x * s * (ROAD_HALF + 0.72), bz = point.z + right.z * s * (ROAD_HALF + 0.72);
        if (minTrackDistXZ(bx, bz) < ROAD_HALF + 0.45) continue;
        q.setFromAxisAngle(WORLD_UP, yaw + (s > 0 ? -Math.PI / 2 : Math.PI / 2));
        placements.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 0.16, bz), q, one));
        cones.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 2.65, bz), q, one));
      }
    }
    const parts = [], glowMats = [], im = new THREE.Matrix4();
    norm.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const sm = Array.isArray(o.material) ? o.material[0] : o.material; if (!sm) return;
      const isGlow = /glass|bulb|lamp|light|emissive/i.test(sm.name || '') || /glass|bulb/i.test(o.name || '') || (sm.emissiveIntensity || 0) > 1;
      const mat = sm.clone();
      if (isGlow) { mat.toneMapped = false; if (!mat.emissive || mat.emissive.getHex() === 0) mat.emissive = new THREE.Color('#fef08a'); glowMats.push(mat); }
      const matrices = [];
      for (const pl of placements) {
        const base = pl.clone().multiply(o.matrixWorld);
        if (o.isInstancedMesh && o.count > 0) for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, im); matrices.push(base.clone().multiply(im)); }
        else matrices.push(base);
      }
      parts.push({ geometry: o.geometry, material: mat, matrices, isGlow });
    });
    return { parts, glowMats, cones };
  }, [scene, isMobile]);
  useEffect(() => { const v = themeMode === 'night' ? 8.5 : themeMode === 'sunset' ? 4.4 : 1.3; data.glowMats.forEach((m) => { m.emissiveIntensity = v; m.needsUpdate = true; }); }, [themeMode, data]);
  useEffect(() => { data.parts.forEach((p, i) => applyMatrices(meshRefs.current[i], p.matrices)); applyMatrices(coneRef.current, data.cones); }, [data, theme.lampConeOpacity]);
  useEffect(() => () => data.parts.forEach((p) => p.material?.dispose()), [data]);
  if (!data.parts.length) return null;
  return (
    <group>
      {data.parts.map((p, i) => <instancedMesh key={i} ref={(el) => { meshRefs.current[i] = el; }} args={[p.geometry, p.material, p.matrices.length]} frustumCulled={false} castShadow={!p.isGlow} receiveShadow={!p.isGlow} />)}
      {theme.lampConeOpacity > 0 && data.cones.length > 0 && <instancedMesh ref={coneRef} args={[null, null, data.cones.length]} frustumCulled={false}><coneGeometry args={[2.3, 5.1, 12, 1, true]} /><meshBasicMaterial color="#fef08a" transparent opacity={theme.lampConeOpacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></instancedMesh>}
    </group>
  );
};

const OptionalStaticProp = ({ url, height, placements }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const items = useMemo(() => { const base = normalizeGLB(scene, height); return placements.map((p) => ({ ...p, obj: cloneObjectSafe(base) })); }, [scene, height, placements]);
  return <group>{items.map((p, i) => <primitive key={i} object={p.obj} position={p.pos} rotation={[0, p.rot || 0, 0]} />)}</group>;
};

const OptionalGLBProps = ({ avail, isMobile, themeMode }) => {
  const coneP = useMemo(() => [-1, 1].flatMap((s) => [0, 1, 2].map((k) => { const { point, right } = getTrackFrame(0.555 + k * 0.008); return { pos: [point.x + right.x * s * (ROAD_HALF - 0.35), DECK_Y + 0.015, point.z + right.z * s * (ROAD_HALF - 0.35)] }; })), []);
  const wrap = (ok, el) => ok ? <SceneErrorBoundary><Suspense fallback={null}>{el}</Suspense></SceneErrorBoundary> : null;
  return (
    <group>
      {wrap(avail.lamp, <OptionalStreetLamps url={OPTIONAL_MODELS.lamp} isMobile={isMobile} themeMode={themeMode} />)}
      {wrap(avail.cone, <OptionalStaticProp url={OPTIONAL_MODELS.cone} height={0.72} placements={coneP} />)}
    </group>
  );
};

const CameraRig = ({ scrollYProgress, isMobile, reducedMotion, cameraMode, telemetryRef }) => {
  const { camera } = useThree(), orbitRef = useRef(null), offset = useRef(new THREE.Vector3(-2.4, 2.7, 8.6));
  const lookAt = useRef(new THREE.Vector3()), pos = useRef(new THREE.Vector3()), targetOff = useRef(new THREE.Vector3()), targetPos = useRef(new THREE.Vector3()), ahead = useRef(new THREE.Vector3());
  const fRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() }), phys = useRef({ last: 0, speed: 0, dir: 0, reversing: false });

  useFrame((_, delta) => {
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1), dt = Math.min(Math.max(delta, 1e-4), 0.1), t = scrollToT(s), f = getTrackFrame(t, fRef.current);
    pos.current.copy(f.point);
    const p = phys.current, ds = s - p.last; p.last = s;
    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds; if (p.dir > 0.002) p.reversing = false; else if (p.dir < -0.002) p.reversing = true;
    p.speed = THREE.MathUtils.lerp(p.speed, Math.abs(ds / dt) * 0.01, 0.15);
    if (telemetryRef?.current) {
      const kmh = Math.min(350, Math.round(p.speed * 26000));
      telemetryRef.current.speedKmh = kmh; telemetryRef.current.gear = kmh < 2 ? 'P' : p.reversing ? 'R' : 'D'; telemetryRef.current.progress = s;
    }
    if (cameraMode === 'orbit') {
      if (orbitRef.current) { orbitRef.current.target.lerp(ahead.current.set(pos.current.x, pos.current.y + 0.72, pos.current.z), 0.14); orbitRef.current.update(); }
      return;
    }
    if (cameraMode === 'hood') {
      targetPos.current.copy(pos.current).addScaledVector(f.tangent, -0.2); targetPos.current.y += 1.22;
      camera.position.lerp(targetPos.current, reducedMotion ? 0.45 : 0.16);
      ahead.current.copy(pos.current).addScaledVector(f.tangent, 18); ahead.current.y += 0.95;
      lookAt.current.lerp(ahead.current, 0.2); camera.lookAt(lookAt.current); return;
    }
    if (s < 0.3) targetOff.current.set(isMobile ? -2.2 : -2.6, isMobile ? 2.9 : 2.5, isMobile ? 9.2 : 8.4);
    else if (s < 0.65) targetOff.current.set(isMobile ? 2.0 : 2.5, 2.9, 8.4);
    else targetOff.current.set(0, isMobile ? 3.2 : 2.8, isMobile ? 10 : 9.2);
    const k = reducedMotion ? 0.35 : 0.06;
    offset.current.lerp(targetOff.current, reducedMotion ? 0.35 : 0.045);
    camera.position.lerp(targetPos.current.copy(pos.current).add(offset.current), k);
    trackCurve.getPointAt(Math.min(1, t + 0.085), ahead.current); ahead.current.y += 1.25;
    if (!lookAt.current.lengthSq()) lookAt.current.copy(ahead.current);
    lookAt.current.lerp(ahead.current, k); camera.lookAt(lookAt.current);
  });
  return cameraMode === 'orbit' ? <OrbitControls ref={orbitRef} enableDamping dampingFactor={0.07} minDistance={3.2} maxDistance={13} maxPolarAngle={Math.PI * 0.48} minPolarAngle={0.18} /> : null;
};

const CarSoftShadow = () => {
  const tex = useMemo(() => makeCanvasTex(256, 512, (ctx) => {
    ctx.save(); ctx.translate(128, 256); ctx.scale(1, 2);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
    g.addColorStop(0, 'rgba(6,10,20,0.78)'); g.addColorStop(0.55, 'rgba(6,10,20,0.44)'); g.addColorStop(0.82, 'rgba(6,10,20,0.12)'); g.addColorStop(1, 'rgba(6,10,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return <mesh position={[0, DECK_Y + 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.75, 5.4]} /><meshBasicMaterial map={tex} transparent depthWrite={false} /></mesh>;
};

const VolumetricBeamMaterial = ({ opacity }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uOpacity: { value: opacity }, uColor: { value: new THREE.Color('#fff9db') } },
    vertexShader: `varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uOpacity;uniform vec3 uColor;varying vec2 vUv;varying vec3 vN,vV;void main(){gl_FragColor=vec4(uColor,pow(clamp(vUv.y,0.,1.),1.7)*pow(abs(dot(normalize(vN),normalize(vV))),1.35)*uOpacity);}`,
  }), []);
  useEffect(() => { mat.uniforms.uOpacity.value = opacity; }, [opacity, mat]);
  useEffect(() => () => mat.dispose(), [mat]);
  return <primitive object={mat} attach="material" />;
};

const FallbackRoadster = ({ scrollYProgress, reducedMotion, carPaint, roofOpen }) => {
  const ref = useRef(null), fRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() }), phys = useRef({ last: 0, dir: 0, reversing: false, yaw: 0 });
  const paint = CAR_PAINTS.find((p) => p.id === carPaint) || CAR_PAINTS[0];
  useFrame((_, delta) => {
    if (!ref.current) return;
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1), dt = Math.min(Math.max(delta, 1e-4), 0.1), p = phys.current, ds = s - p.last; p.last = s;
    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds; if (p.dir > 0.002) p.reversing = false; else if (p.dir < -0.002) p.reversing = true;
    const f = getTrackFrame(scrollToT(s), fRef.current);
    ref.current.position.lerp(f.point, reducedMotion ? 0.4 : 0.18);
    const ty = p.reversing ? Math.atan2(f.tangent.x, f.tangent.z) : Math.atan2(-f.tangent.x, -f.tangent.z);
    p.yaw += Math.atan2(Math.sin(ty - p.yaw), Math.cos(ty - p.yaw)) * (reducedMotion ? 0.5 : 1 - Math.exp(-dt * 7));
    ref.current.rotation.set(0, p.yaw, 0);
  });
  return (
    <group ref={ref} position={[START_POINT.x, START_POINT.y, START_POINT.z]}>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow><boxGeometry args={[2, 0.5, 4.5]} /><meshPhysicalMaterial color={paint.hex} metalness={paint.metalness} roughness={paint.roughness} clearcoat={paint.clearcoat} clearcoatRoughness={0.08} /></mesh>
      {!roofOpen && <mesh position={[0, 0.85, 0.15]} castShadow><boxGeometry args={[1.45, 0.34, 1.9]} /><meshPhysicalMaterial color="#0f172a" metalness={0.85} roughness={0.12} clearcoat={1} /></mesh>}
      {[[-0.95, 0.34, -1.35], [0.95, 0.34, -1.35], [-0.95, 0.34, 1.35], [0.95, 0.34, 1.35]].map((pos, i) => <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.34, 0.34, 0.28, 16]} /><meshStandardMaterial color="#1e293b" roughness={0.7} /></mesh>)}
      <CarSoftShadow />
    </group>
  );
};

const AventadorCar = ({ url, scrollYProgress, isMobile, reducedMotion, carPaint, roofOpen, wingMode, themeMode }) => {
  const carGroup = useRef(null), targetPos = useRef(new THREE.Vector3()), nextT = useRef(new THREE.Vector3()), crossTmp = useRef(new THREE.Vector3());
  const fRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const phys = useRef({ last: 0, speed: 0, dir: 0, reversing: false, yaw: 0, brakeGlow: 3.5, steerAngle: 0, roofAnim: 0, wingAnim: 0 });
  const { scene: rawScene } = useGLTF(url, true, true, extendGLTFLoader), theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const glowPools = useMemo(() => ({ head: makeGlowPoolTex('rgba(255,250,220,0.42)', 'rgba(255,244,195,0.14)'), tail: makeGlowPoolTex('rgba(255,36,36,0.38)', 'rgba(255,20,20,0.12)') }), []);
  useEffect(() => () => { glowPools.head.dispose(); glowPools.tail.dispose(); }, [glowPools]);

  const { carScene, rig, transform } = useMemo(() => {
    const cloned = cloneObjectSafe(rawScene); cloned.updateWorldMatrix(true, true);
    const fullBox = new THREE.Box3().setFromObject(cloned), size = new THREE.Vector3(), center = new THREE.Vector3(), wp = new THREE.Vector3();
    fullBox.getSize(size); fullBox.getCenter(center);
    const maxH = Math.max(size.x, size.z, 1e-3), normScale = maxH > 8 || maxH < 2 ? 4.6 / maxH : 1;
    let lfZ = null, lrZ = null;
    cloned.traverse((o) => { const n = (o.name || '').toLowerCase(); if (/^wheel_lf/.test(n)) { o.getWorldPosition(wp); lfZ = wp.z; } if (/^wheel_lr/.test(n)) { o.getWorldPosition(wp); lrZ = wp.z; } });
    const frontIsPosZ = lfZ !== null && lrZ !== null ? lfZ > lrZ : true, modelFlipY = frontIsPosZ ? Math.PI : 0;
    const wheels = [], frontWheels = [], frontSusps = [], brakes = [], heads = [], bodies = [], extraMats = [];
    let steerWheel = null, steerBaseRot = null, roofNode = null, roofBasePos = null, wingNode = null, wingBasePos = null, intakeL = null, intakeLBaseZ = 0, intakeR = null, intakeRBaseZ = 0, gaugeArrow = null, gaugeBaseY = 0;

    cloned.traverse((o) => {
      const n = (o.name || '').toLowerCase();
      if (/^wheel_(lf|rf)/.test(n)) { o.rotation.order = 'ZXY'; wheels.push(o); frontWheels.push(o); }
      else if (/^wheel_(lr|rr)/.test(n)) { o.rotation.order = 'ZXY'; wheels.push(o); }
      else if (/^susp_(lf|rf)/.test(n)) frontSusps.push(o);
      else if (/^steer_hr/.test(n) && !steerWheel) { steerWheel = o; steerBaseRot = o.rotation.clone(); }
      else if (/^roof1/.test(n) && !roofNode) { roofNode = o; roofBasePos = o.position.clone(); }
      else if (/^wing1/.test(n) && !wingNode) { wingNode = o; wingBasePos = o.position.clone(); }
      else if (/^intake_/.test(n) && !intakeL) { intakeL = o; intakeLBaseZ = o.rotation.z; }
      else if (/^intaker_/.test(n) && !intakeR) { intakeR = o; intakeRBaseZ = o.rotation.z; }
      else if (/^arrow_\d+/.test(n) && !gaugeArrow) { gaugeArrow = o; gaugeBaseY = o.rotation.y; }
    });

    const mBox = new THREE.Box3(), mC = new THREE.Vector3(), mS = new THREE.Vector3();
    const carLen = Math.max(1, fullBox.max.z - fullBox.min.z), carH = Math.max(0.5, fullBox.max.y - fullBox.min.y);
    const bodyMap = new Map(), headMap = new Map(), brakeMap = new Map();
    const cacheMat = (map, arr, mat, fn) => { let cm = map.get(mat); if (!cm) { cm = mat.clone(); fn(cm); map.set(mat, cm); arr.push(cm); } return cm; };

    cloned.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const mat = c.material, mn = (mat.name || '').toLowerCase(), pn = (c.parent?.parent?.name || c.parent?.name || '').toLowerCase();
      c.castShadow = !mat.transparent; c.receiveShadow = true; ["map","normalMap","roughnessMap","metalnessMap"].forEach((k) => { if (mat[k]) { mat[k].anisotropy = 16; mat[k].needsUpdate = true; } });
      mBox.setFromObject(c); mBox.getCenter(mC); mBox.getSize(mS);
      const relZ = frontIsPosZ ? (mC.z - fullBox.min.z) / carLen : (fullBox.max.z - mC.z) / carLen, relY = (mC.y - fullBox.min.y) / carH;
      const isBody = !mat.transparent && (/steer_circle_leather_(7|14|37|69|82)$|^palettematerial004$/.test(mn) || (mat.clearcoat !== undefined && mat.clearcoat > 0.5 && !mat.map));
      const isRear = !isBody && ((relZ < 0.14 && relY > 0.45 && relY < 0.74 && Math.abs(mC.x) > 0.2 * normScale && mS.z < 0.6 / normScale) || /r_turn|tail|brake/.test(pn));
      const isFront = !isBody && ((relZ > 0.84 && relY > 0.28 && relY < 0.6 && Math.abs(mC.x) > 0.45 * normScale && mS.z < 0.7 / normScale) || /headlight|high_beam/.test(pn));
      if (isBody) c.material = cacheMat(bodyMap, bodies, mat, (cm) => { cm.map = null; cm.metalnessMap = null; cm.roughnessMap = null; cm.envMapIntensity = 1.85; if ('clearcoat' in cm) { cm.clearcoat = 1.0; cm.clearcoatRoughness = 0.035; } if ('reflectivity' in cm) cm.reflectivity = 1.0; });
      else if (isRear) c.material = cacheMat(brakeMap, brakes, mat, (cm) => { cm.toneMapped = false; cm.emissive = new THREE.Color('#ff1414'); cm.emissiveIntensity = 3.8; });
      else if (isFront) c.material = cacheMat(headMap, heads, mat, (cm) => { cm.toneMapped = false; cm.emissive = new THREE.Color('#fff9db'); cm.emissiveIntensity = 3.2; });
      else if (/disc|wheel|rim/.test(pn)) { const cm = mat.clone(); cm.metalness = Math.max(cm.metalness ?? 0, 0.92); cm.roughness = Math.min(cm.roughness ?? 1, 0.16); cm.envMapIntensity = 2.2; extraMats.push(cm); c.material = cm; }
      else if (mat.transparent || /glass|window|windshield/i.test(mn)) { const cm = mat.clone(); cm.envMapIntensity = 2.4; if ('roughness' in cm) cm.roughness = 0.04; if ('metalness' in cm) cm.metalness = 0.18; if ('clearcoat' in cm) { cm.clearcoat = 1.0; cm.clearcoatRoughness = 0.03; } extraMats.push(cm); c.material = cm; }
    });

    return {
      carScene: cloned,
      rig: { wheels, frontWheels, frontSusps, steerWheel, steerBaseRot, roofNode, roofBasePos, wingNode, wingBasePos, intakeL, intakeLBaseZ, intakeR, intakeRBaseZ, gaugeArrow, gaugeBaseY, brakes, heads, bodies, extraMats },
      transform: { normScale, modelFlipY, frontIsPosZ, minY: Number.isFinite(fullBox.min.y) && fullBox.min.y > -0.15 ? fullBox.min.y : 0, centerX: Number.isFinite(center.x) ? center.x : 0, centerZ: Number.isFinite(center.z) ? center.z : 0, sizeY: size.y, sizeZ: size.z },
    };
  }, [rawScene]);

  useEffect(() => () => [...rig.bodies, ...rig.brakes, ...rig.heads, ...rig.extraMats].forEach((m) => m?.dispose()), [rig]);
  useEffect(() => { phys.current.last = scrollYProgress.get(); const { tangent } = getTrackFrame(scrollToT(phys.current.last)); phys.current.yaw = Math.atan2(-tangent.x, -tangent.z); }, [scrollYProgress]);
  useEffect(() => {
    const pt = CAR_PAINTS.find((p) => p.id === carPaint) || CAR_PAINTS[0];
    rig.bodies.forEach((m) => { m.color.set(pt.hex); m.roughness = pt.roughness; m.metalness = pt.metalness; m.envMapIntensity = pt.env ?? 1.85; if ('clearcoat' in m) { m.clearcoat = pt.clearcoat; m.clearcoatRoughness = pt.ccRough ?? 0.035; } m.needsUpdate = true; });
  }, [carPaint, rig]);
  useEffect(() => { const v = isMobile ? theme.headGlow * 0.75 : theme.headGlow; rig.heads.forEach((m) => { m.emissiveIntensity = v; }); }, [theme, isMobile, rig]);

  useFrame((_, delta) => {
    if (!carGroup.current) return;
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1), dt = Math.min(Math.max(delta, 1e-4), 0.1), p = phys.current, ds = s - p.last; p.last = s;
    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds; if (p.dir > 0.002) p.reversing = false; else if (p.dir < -0.002) p.reversing = true;
    p.speed = THREE.MathUtils.lerp(p.speed, Math.abs(ds / dt) * 0.01, 0.15);

    const t = scrollToT(s), f = getTrackFrame(t, fRef.current);
    carGroup.current.position.lerp(targetPos.current.copy(f.point), reducedMotion ? 0.4 : 0.18);
    const ty = p.reversing ? Math.atan2(f.tangent.x, f.tangent.z) : Math.atan2(-f.tangent.x, -f.tangent.z);
    p.yaw += Math.atan2(Math.sin(ty - p.yaw), Math.cos(ty - p.yaw)) * (reducedMotion ? 0.5 : 1 - Math.exp(-dt * 7));
    carGroup.current.rotation.set(0, p.yaw, -p.steerAngle * Math.min(0.14, p.speed * 10));

    trackCurve.getTangentAt(Math.min(1, t + 0.025), nextT.current).normalize();
    const ts = THREE.MathUtils.clamp(crossTmp.current.crossVectors(f.tangent, nextT.current).y * 4.5 * (p.reversing ? -1 : 1), -0.32, 0.32);
    p.steerAngle = THREE.MathUtils.lerp(p.steerAngle, ts, 1 - Math.exp(-dt * 8));
    rig.frontWheels.forEach((w) => { w.rotation.z = p.steerAngle; }); rig.frontSusps.forEach((su) => { su.rotation.z = p.steerAngle; });
    if (rig.steerWheel && rig.steerBaseRot) rig.steerWheel.rotation.y = rig.steerBaseRot.y - p.steerAngle * 2.2;
    const vent = THREE.MathUtils.clamp(p.speed * 18, 0, 0.24);
    if (rig.intakeL) rig.intakeL.rotation.z = rig.intakeLBaseZ + vent;
    if (rig.intakeR) rig.intakeR.rotation.z = rig.intakeRBaseZ - vent;
    if (rig.gaugeArrow) rig.gaugeArrow.rotation.y = rig.gaugeBaseY - THREE.MathUtils.clamp(p.speed * 180, 0, 2.4);
    if (rig.roofNode && rig.roofBasePos) {
      p.roofAnim = THREE.MathUtils.lerp(p.roofAnim, roofOpen ? 1 : 0, 1 - Math.exp(-dt * 7));
      rig.roofNode.position.set(rig.roofBasePos.x, rig.roofBasePos.y, rig.roofBasePos.z - p.roofAnim * 0.65);
      rig.roofNode.visible = p.roofAnim < 0.92;
    }
    if (rig.wingNode && rig.wingBasePos) {
      p.wingAnim = THREE.MathUtils.lerp(p.wingAnim, wingMode === 'up' || (wingMode === 'auto' && p.speed > 0.004) ? 1 : 0, 1 - Math.exp(-dt * 6));
      rig.wingNode.position.set(rig.wingBasePos.x, rig.wingBasePos.y, rig.wingBasePos.z - p.wingAnim * 0.14);
    }
    p.brakeGlow = THREE.MathUtils.lerp(p.brakeGlow, p.reversing || p.speed < 0.0025 ? (isMobile ? 4.2 : 7) : 1.8, 1 - Math.exp(-dt * 8));
    rig.brakes.forEach((b) => { b.emissiveIntensity = p.brakeGlow; });
    if (!reducedMotion && p.speed > 1e-4) { const sp = p.speed * 145 * (p.reversing ? -1 : 1); rig.wheels.forEach((w) => { w.rotation.x += sp; }); }
  });

  const fs = transform.normScale * (isMobile ? 0.9 : 1), sign = transform.frontIsPosZ ? 1 : -1;
  const beamZ = -Math.max(1.8, transform.sizeZ * fs * 0.48), beamY = Math.max(0.45, transform.sizeY * fs * 0.44);
  return (
    <group ref={carGroup} position={[START_POINT.x, START_POINT.y, START_POINT.z]}>
      <group rotation={[0, transform.modelFlipY, 0]} position={[sign * transform.centerX * fs, DECK_Y + 0.02 - transform.minY * fs, sign * transform.centerZ * fs]} scale={fs}><primitive object={carScene} /></group>
      {theme.beamOpacity > 0 && (
        <group position={[0, beamY, beamZ]}>
          {[-0.68, 0.68].map((x) => <mesh key={x} position={[x, -0.16, -3.4]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}><coneGeometry args={[1.35, 7.2, 20, 1, true]} /><VolumetricBeamMaterial opacity={theme.beamOpacity} /></mesh>)}
          <mesh position={[0, -beamY + 0.04, -4.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[5.4, 8.6]} /><meshBasicMaterial map={glowPools.head} transparent opacity={themeMode === 'night' ? 0.95 : 0.48} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          <mesh position={[0, -beamY + 0.04, Math.abs(beamZ) * 2.1 + 1.2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 3.6]} /><meshBasicMaterial map={glowPools.tail} transparent opacity={themeMode === 'night' ? 0.85 : 0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        </group>
      )}
      <CarSoftShadow />
    </group>
  );
};

const SmartRacingCar = (props) => {
  const [carUrl, setCarUrl] = useState(null);
  useEffect(() => {
    let ok = true;
    (async () => { for (const c of CAR_CANDIDATES) if (await headCheck(c)) { if (ok) setCarUrl(c); return; } })();
    return () => { ok = false; };
  }, []);
  return carUrl ? <SceneErrorBoundary fallback={<FallbackRoadster {...props} />}><Suspense fallback={<FallbackRoadster {...props} />}><AventadorCar url={carUrl} {...props} /></Suspense></SceneErrorBoundary> : <FallbackRoadster {...props} />;
};

Object.values(MODELS).forEach((p) => useGLTF.preload(p, true, true, extendGLTFLoader));

const LoaderOverlay = () => {
  const { progress, active, loaded, total } = useProgress();
  const { t } = useContext(TranslationContext);
  const [show, setShow] = useState(true);
  const [pct, setPct] = useState(0);
  const maxSeenRef = useRef(0);
  const hasLoadedAnyRef = useRef(false);

  useEffect(() => {
    if (active || total > 0 || loaded > 0) hasLoadedAnyRef.current = true;
    const raw = total > 0 ? Math.round((loaded / total) * 100) : Math.round(progress);
    const capped = active ? Math.min(96, raw) : Math.min(100, raw);
    if (capped > maxSeenRef.current) {
      maxSeenRef.current = capped;
      setPct(capped);
    }
  }, [active, loaded, total, progress]);

  useEffect(() => {
    if (!show) return;
    if (!active && hasLoadedAnyRef.current && progress >= 100) {
      const doneTimer = setTimeout(() => {
        setPct(100);
        setTimeout(() => setShow(false), 380);
      }, 650);
      return () => clearTimeout(doneTimer);
    }
    if (!active && !hasLoadedAnyRef.current) {
      const fallbackTimer = setTimeout(() => {
        setPct(100);
        setTimeout(() => setShow(false), 350);
      }, 3000);
      return () => clearTimeout(fallbackTimer);
    }
  }, [active, progress, show]);

  useEffect(() => {
    document.body.style.overflow = show ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="no-tts fixed inset-0 z-[120] flex flex-col items-center justify-center bg-slate-950 text-white overflow-hidden select-none px-6"
        >
          <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-pink-500/15 blur-3xl" />

          {/* GPU-composited pure CSS spinner (stays smooth during GLB parsing) */}
          <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
            <div
              className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-pink-500 animate-spin will-change-transform"
              style={{ animationDuration: '1.4s' }}
            />
            <div
              className="absolute inset-2.5 rounded-full border-2 border-transparent border-b-indigo-400 border-l-cyan-300 opacity-80 animate-spin will-change-transform"
              style={{ animationDuration: '2.2s', animationDirection: 'reverse' }}
            />
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900/90 border border-white/10 shadow-inner">
              <span className="text-lg font-black font-mono tabular-nums bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-pink-400">
                {pct}%
              </span>
            </div>
          </div>

          <div className="text-center space-y-1.5 mb-7">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-pink-500 to-indigo-400">
              ISHAN MALL
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-slate-400">
              {t('Portfolio 3D Experience', 'पोर्टफोलियो 3D अनुभव')}
            </p>
          </div>

          <div className="w-full max-w-xs space-y-2.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90 border border-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-500 to-indigo-500 shadow-[0_0_14px_rgba(34,211,238,0.6)] transition-[width] duration-300 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-center text-xs font-medium text-slate-400">
              {pct < 100
                ? t('Loading 3D City & Aventador...', '3D शहर और अवेंटाडोर लोड हो रहा है...')
                : t('Launching Experience...', 'अनुभव शुरू हो रहा है...')}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Global3DScene = ({ scrollYProgress, isMobile, reducedMotion, themeMode, carPaint, roofOpen, wingMode, cameraMode, telemetryRef, lang , uiHidden = false }) => {
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day, [avail, setAvail] = useState({});
  useEffect(() => {
    let ok = true;
    Promise.all(Object.entries(OPTIONAL_MODELS).map(async ([k, u]) => [k, await headCheck(u)])).then((e) => { if (ok) setAvail(Object.fromEntries(e)); });
    return () => { ok = false; };
  }, []);
  return (
    <div aria-hidden={cameraMode !== 'orbit'} className={`fixed inset-0 transition-opacity ${cameraMode === 'orbit' ? 'pointer-events-auto z-30 cursor-grab active:cursor-grabbing' : 'pointer-events-none z-0'}`} style={{ backgroundColor: theme.fog }}>
      <Canvas
        dpr={[1, 3]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          precision: 'highp',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        shadows="soft"
        camera={{ position: [START_POINT.x - 2.6, START_POINT.y + 2.5, START_POINT.z + 8.4], fov: isMobile ? 56 : 48, near: 0.3, far: 220 }}
        onCreated={({ gl }) => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setClearColor(theme.fog); }}
      >
        <CameraRig scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} cameraMode={cameraMode} telemetryRef={telemetryRef} />
        <SkyDome themeMode={themeMode} />
        <SceneErrorBoundary>
          <Environment key={themeMode} resolution={isMobile ? 256 : 512} frames={1}>
            <Lightformer form="rect" intensity={theme.envInt * 1.35} color={theme.envTop} position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[34, 10, 1]} />
            <Lightformer form="rect" intensity={theme.envInt * 0.9} color="#ffffff" position={[0, 12, -16]} rotation={[Math.PI / 2.4, 0, 0]} scale={[26, 6, 1]} />
            <Lightformer form="ring" intensity={theme.envInt * 1.25} color={theme.envSide} position={[14, 5, 8]} rotation={[0, -Math.PI / 2, 0]} scale={[14, 14, 1]} />
            <Lightformer form="rect" intensity={theme.envInt * 1.05} color={theme.horizon} position={[-14, 4, -8]} rotation={[0, Math.PI / 2, 0]} scale={[24, 6, 1]} />
            <Lightformer form="circle" intensity={theme.envInt * 2.1} color={theme.sunGlowColor} position={theme.sunPos} scale={9} />
            <Lightformer form="rect" intensity={theme.envInt * 0.35} color={theme.hemiGround} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[40, 40, 1]} />
          </Environment>
        </SceneErrorBoundary>
        <hemisphereLight args={[theme.hemiSky, theme.hemiGround, theme.hemiInt]} />
        <DynamicSunLight scrollYProgress={scrollYProgress} themeMode={themeMode} isMobile={isMobile} />
        <directionalLight position={[-20, 18, -24]} intensity={theme.fillInt} color={theme.fillColor} />
        <fog attach="fog" args={[theme.fog, 48, isMobile ? 115 : 165]} />
        <SceneErrorBoundary fallback={<CityRoadMesh maps={null} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} />}><Suspense fallback={<CityRoadMesh maps={null} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} />}><TexturedCityRoad isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} /></Suspense></SceneErrorBoundary>
        <SceneErrorBoundary fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} themeMode={themeMode} />}><Suspense fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} themeMode={themeMode} />}><TexturedCityBuildings isMobile={isMobile} themeMode={themeMode} /></Suspense></SceneErrorBoundary>
        <SceneErrorBoundary><Suspense fallback={null}><RoadsideTrees isMobile={isMobile} reducedMotion={reducedMotion} /></Suspense></SceneErrorBoundary>
        {!uiHidden && <RoadsideMilestones lang={lang} themeMode={themeMode} />}
        <SmartRacingCar scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} carPaint={carPaint} roofOpen={roofOpen} wingMode={wingMode} themeMode={themeMode} />
        <SpeedParticles scrollYProgress={scrollYProgress} telemetryRef={telemetryRef} reducedMotion={reducedMotion} themeMode={themeMode} />
        <OptionalGLBProps avail={avail} scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} lang={lang} themeMode={themeMode} />
      </Canvas>
    </div>
  );
};

const CarControlsAndHUD = ({ carPaint, setCarPaint, roofOpen, setRoofOpen, wingMode, setWingMode, cameraMode, setCameraMode, telemetryRef }) => {
  const { t, lang } = useContext(TranslationContext), [expanded, setExpanded] = useState(false);
  const speedRef = useRef(null), gearRef = useRef(null), barRef = useRef(null), sectRef = useRef(null);
  useEffect(() => {
    let raf = 0;
    const cps = [[0.14, 'Hero', 'होम'], [0.28, 'Experience', 'अनुभव'], [0.56, 'Projects', 'प्रोजेक्ट्स'], [0.72, 'Lab', 'प्रयोगशाला'], [0.88, 'Certifications', 'प्रमाणपत्र'], [1.01, 'Contact', 'संपर्क']];
    const tick = () => {
      const d = telemetryRef.current;
      if (d) {
        if (speedRef.current) speedRef.current.textContent = String(d.speedKmh).padStart(3, '0');
        if (gearRef.current) { gearRef.current.textContent = d.gear; gearRef.current.className = `px-1.5 py-0.5 rounded text-[10px] font-black font-mono ${d.gear === 'R' ? 'bg-rose-500 text-white' : d.gear === 'D' ? 'bg-cyan-500 text-white' : 'bg-slate-200 text-slate-700'}`; }
        if (barRef.current) barRef.current.style.width = `${Math.min(100, (d.speedKmh / 240) * 100)}%`;
        if (sectRef.current) { const cp = cps.find(([l]) => d.progress <= l) || cps[0]; sectRef.current.textContent = lang === 'hi' ? cp[2] : cp[1]; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [telemetryRef, lang]);

  return (
    <>
      {cameraMode === 'orbit' && (
        <div className="no-tts fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-slate-900/90 text-white px-4 py-2 rounded-full shadow-xl border border-white/15 backdrop-blur-md">
          <Orbit size={15} className="text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-xs font-bold">{t('Aventador 360° View — Drag to rotate, scroll to zoom', 'अवेंटाडोर 360° व्यू — घुमाने के लिए ड्रैग करें')}</span>
          <button onClick={() => { playUISound(); setCameraMode('chase'); }} className="ml-1 px-2.5 py-1 rounded-full bg-pink-500 hover:bg-pink-600 text-[11px] font-black">{t('Exit', 'बाहर')}</button>
        </div>
      )}
      <div className="no-tts fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        <AnimatePresence>{expanded && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.96 }} className="p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl space-y-3 w-64">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5"><Palette size={12} className="text-pink-500" />{t('Aventador Paint', 'अवेंटाडोर पेंट')}</div>
              <div className="flex items-center gap-2 flex-wrap">{CAR_PAINTS.map((p) => <button key={p.id} title={t(p.labelEn, p.labelHi)} aria-label={p.labelEn} onClick={() => { playUISound(); setCarPaint(p.id); }} className={`h-7 w-7 rounded-full border-2 transition-transform ${carPaint === p.id ? 'scale-110 border-pink-500 ring-2 ring-pink-300' : 'border-slate-300 hover:scale-105'}`} style={{ backgroundColor: p.hex }} />)}</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5"><Car size={12} className="text-amber-500" />{t('Roadster Top', 'रोडस्टर रूफ')}</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button onClick={() => { playUISound(); setRoofOpen(false); }} className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${!roofOpen ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{t('Roof On', 'रूफ बंद')}</button>
                <button onClick={() => { playUISound(); setRoofOpen(true); }} className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${roofOpen ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{t('Open Top', 'ओपन टॉप')}</button>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5"><Rocket size={12} className="text-indigo-500" />{t('Active Aero Wing', 'एक्टिव एयरो विंग')}</div>
              <div className="grid grid-cols-3 gap-1">{[['auto', t('Auto', 'ऑटो')], ['up', t('Up', 'ऊपर')], ['down', t('Down', 'नीचे')]].map(([id, lbl]) => <button key={id} onClick={() => { playUISound(); setWingMode(id); }} className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${wingMode === id ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{lbl}</button>)}</div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5"><Video size={12} className="text-cyan-500" />{t('Camera View', 'कैमरा व्यू')}</div>
              <div className="grid grid-cols-3 gap-1">{[['chase', t('Chase', 'चेज़')], ['hood', t('Hood', 'हुड')], ['orbit', t('Orbit', 'ऑर्बिट')]].map(([id, lbl]) => <button key={id} onClick={() => { playUISound(); setCameraMode(id); }} className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${cameraMode === id ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{lbl}</button>)}</div>
            </div>
          </motion.div>
        )}</AnimatePresence>
        <div className="flex items-center gap-2">
          <button onClick={() => { playUISound(); setExpanded((v) => !v); }} className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 hover:bg-white backdrop-blur-md border border-slate-200/90 shadow-lg text-xs font-black text-slate-800"><Palette size={14} className="text-pink-500" /><span>{t('3D Garage', '3D गैराज')}</span></button>
          <div aria-hidden="true" className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg pointer-events-none">
            <Gauge size={16} className="text-cyan-600 shrink-0" />
            <div className="min-w-[82px]">
              <div className="flex items-baseline justify-between gap-2"><div className="flex items-baseline gap-1"><span ref={speedRef} className="text-sm font-black font-mono text-slate-900 tabular-nums">000</span><span className="text-[9px] font-bold text-slate-500">KM/H</span></div><span ref={gearRef} className="px-1.5 py-0.5 rounded text-[10px] font-black font-mono bg-slate-200 text-slate-700">P</span></div>
              <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden my-0.5"><div ref={barRef} className="h-full bg-gradient-to-r from-cyan-500 via-pink-500 to-indigo-600 transition-all duration-75" style={{ width: '0%' }} /></div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 truncate"><span ref={sectRef}>{t('Hero', 'होम')}</span></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const CARD_URL = `${SITE_URL}/?card=1`;

const buildQRMatrix = (str) => {
  const N = 29, mat = Array.from({ length: N }, () => new Array(N).fill(-1));
  const set = (r, c, v) => { if (r >= 0 && r < N && c >= 0 && c < N) mat[r][c] = v; };
  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const on = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      set(r0 + dr, c0 + dc, on ? 1 : 0);
    }
  };
  finder(0, 0); finder(0, 22); finder(22, 0);
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(22 + dr, 22 + dc, Math.max(Math.abs(dr), Math.abs(dc)) === 1 ? 0 : 1);
  for (let i = 8; i < 21; i++) { set(6, i, i % 2 === 0 ? 1 : 0); set(i, 6, i % 2 === 0 ? 1 : 0); }
  set(21, 8, 1);
  for (let i = 0; i < 9; i++) { if (mat[8][i] === -1) mat[8][i] = 2; if (mat[i][8] === -1) mat[i][8] = 2; }
  for (let i = 21; i < 29; i++) { if (mat[8][i] === -1) mat[8][i] = 2; if (i > 21 && mat[i][8] === -1) mat[i][8] = 2; }

  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(4, 4); pushBits(str.length, 8);
  for (let i = 0; i < str.length; i++) pushBits(str.charCodeAt(i) & 0xff, 8);
  for (let i = 0; i < 4 && bits.length < 440; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
  for (let i = 0; data.length < 55; i++) data.push(i % 2 === 0 ? 0xec : 0x11);

  const gfExp = new Uint8Array(512), gfLog = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { gfExp[i] = x; gfLog[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
  const gfMul = (a, b) => (a && b ? gfExp[gfLog[a] + gfLog[b]] : 0);
  let gen = [1];
  for (let i = 0; i < 15; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]; next[j + 1] ^= gfMul(gen[j], gfExp[i]); }
    gen = next;
  }
  const msg = [...data, ...new Array(15).fill(0)];
  for (let i = 0; i < data.length; i++) { const f = msg[i]; if (f) for (let j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], f); }
  const all = [...data, ...msg.slice(data.length)];

  let bi = 0;
  for (let col = 28; col > 0; col -= 2) {
    if (col === 6) col--;
    const up = ((col > 6 ? 28 - col : 27 - col) >> 1) % 2 === 0;
    for (let step = 0; step < 29; step++) {
      const r = up ? 28 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (mat[r][c] !== -1) continue;
        const b = bi < all.length * 8 ? (all[bi >> 3] >> (7 - (bi & 7))) & 1 : 0;
        bi++;
        mat[r][c] = b ^ ((r + c) % 2 === 0 ? 1 : 0);
      }
    }
  }
  const fmt = 0x77c4;
  const c1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
  const c2 = [[28,8],[27,8],[26,8],[25,8],[24,8],[23,8],[22,8],[8,21],[8,22],[8,23],[8,24],[8,25],[8,26],[8,27],[8,28]];
  for (let i = 0; i < 15; i++) { const bit = (fmt >> (14 - i)) & 1; set(c1[i][0], c1[i][1], bit); set(c2[i][0], c2[i][1], bit); }
  return mat;
};

const QRCodeModal = ({ open, onClose, onOpenCard }) => {
  const { t } = useContext(TranslationContext);
  const mat = useMemo(() => buildQRMatrix(CARD_URL), []);
  const downloadQR = () => {
    playUISound();
    const size = 580, pad = 40, cell = (size - pad * 2) / 29;
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size + 56 });
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#0f172a';
    mat.forEach((row, r) => row.forEach((v, col) => { if (v === 1) ctx.fillRect(pad + col * cell, pad + r * cell, Math.ceil(cell), Math.ceil(cell)); }));
    ctx.font = 'bold 20px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ISHAN MALL • All Projects & Resume', size / 2, size + 24);
    const a = Object.assign(document.createElement('a'), { href: c.toDataURL('image/png'), download: 'Ishan_Mall_Portfolio_QR.png' });
    a.click();
  };
  return (
    <AnimatePresence>{open && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="no-tts fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.94, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 10 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 text-center space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><QrCode size={18} className="text-pink-500" /><h3 className="text-base font-black text-slate-900">{t('Scan All Projects & Resume', 'सभी प्रोजेक्ट्स व रिज़्यूमे स्कैन करें')}</h3></div>
            <button aria-label="Close QR" onClick={onClose} className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"><X size={16} /></button>
          </div>
          <div className="mx-auto w-56 h-56 p-3 rounded-2xl bg-white border-2 border-slate-200 shadow-inner flex items-center justify-center">
            <svg viewBox="0 0 29 29" className="w-full h-full" shapeRendering="crispEdges">
              {mat.map((row, r) => row.map((v, c) => v === 1 ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0f172a" /> : null))}
            </svg>
          </div>
          <p className="text-xs font-medium text-slate-600">{t(`Opens instant mobile card with all ${PROJECTS.length} live projects, social links, certifications, and PDF resume.`, `सभी ${PROJECTS.length} लाइव प्रोजेक्ट्स, सोशल लिंक्स, प्रमाणपत्र और PDF रिज़्यूमे वाला मोबाइल कार्ड खुलता है।`)}</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={downloadQR} className="py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center gap-1.5"><Download size={13} />{t('Save QR', 'QR सेव करें')}</button>
            <button onClick={() => { playUISound(); onClose(); onOpenCard(); }} className="py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow flex items-center justify-center gap-1.5"><ExternalLink size={13} />{t('Open Card', 'कार्ड खोलें')}</button>
          </div>
        </motion.div>
      </motion.div>
    )}</AnimatePresence>
  );
};

const DigitalResumeCard = ({ onExit }) => {
  const [activeCat, setActiveCat] = useState('All');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const cats = ['All', 'Android', '3D Simulators', 'Websites', 'Website Games', 'Extensions'];
  const catColors = {
    Android: 'from-emerald-400 to-cyan-400',
    '3D Simulators': 'from-cyan-400 to-blue-500',
    Websites: 'from-pink-500 to-rose-400',
    'Website Games': 'from-amber-400 to-pink-500',
    Extensions: 'from-violet-400 to-indigo-400',
  };

  const socials = [
    ['Email', 'mailto:ishanmall789@gmail.com'],
    ['Portfolio 3D', SITE_URL],
    ['GitHub', 'https://github.com/ishanmall'],
    ['LinkedIn', 'https://www.linkedin.com/in/ishan-mall-4b20ab296/'],
    ['Play Store', 'https://play.google.com/store/apps/dev?id=4926136840256493221'],
    ['Credly', 'https://www.credly.com/users/ishan-mall/'],
    ['YouTube', 'https://www.youtube.com/@ishanmall9527'],
  ];

  const totalCerts = TRAINING.reduce((sum, g) => sum + (g.courses?.length || 0), 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catOk = activeCat === 'All' || p[1] === activeCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        String(p[0]).toLowerCase().includes(q) ||
        String(p[1]).toLowerCase().includes(q) ||
        String(p[5] || '').toLowerCase().includes(q) ||
        (p[7] || []).some((s) => String(s).toLowerCase().includes(q))
      );
    });
  }, [activeCat, query]);

  const handleShare = async () => {
    playUISound();
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Ishan Mall - Portfolio & Resume', url: CARD_URL });
        return;
      }
      await navigator.clipboard.writeText(CARD_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="relative min-h-screen bg-[#050816] text-slate-100 overflow-x-hidden selection:bg-pink-500/30 selection:text-white font-sans">
      {/* Ambient Background Glows & Subtle Grid */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-pink-500/15 blur-[120px]" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-amber-400/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #94a3b8 1px, transparent 0)', backgroundSize: '28px 28px' }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Hero Profile Card */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[28px] p-[1px] bg-gradient-to-br from-cyan-400/50 via-pink-500/40 to-amber-400/50 shadow-[0_20px_70px_-15px_rgba(34,211,238,0.22)]"
        >
          <div className="rounded-[27px] bg-slate-950/90 backdrop-blur-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="relative shrink-0">
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-400 via-pink-500 to-amber-400 blur-sm opacity-75" />
                  <img
                    src={PROFILE_IMG}
                    alt="Ishan Mall"
                    className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-2 border-slate-950"
                  />
                  <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-400 ring-4 ring-slate-950" title="Available" />
                </div>

                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Digital Showcase Card
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-pink-200">
                    ISHAN MALL
                  </h1>
                  <p className="text-xs sm:text-sm font-semibold text-cyan-300">
                    Android Developer &amp; 3D Web Software Engineer &bull; Gorakhpur, India
                  </p>
                  <p className="text-xs text-slate-400">
                    B.Tech CSE (2024&ndash;2027) &bull; ITM GIDA, Gorakhpur (AKTU)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleShare}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/15 text-slate-200 border border-white/15 transition-all"
                >
                  {copied ? 'Link Copied!' : 'Share Card'}
                </button>
                <button
                  onClick={() => { playUISound(); generatePortfolioPDF(); }}
                  className="px-4 py-2.5 rounded-xl text-xs font-black bg-white text-slate-950 hover:bg-cyan-50 flex items-center gap-1.5 shadow-lg transition-transform active:scale-95"
                >
                  <Download size={14} />
                  Resume PDF
                </button>
                <button
                  onClick={() => { playUISound(); onExit(); }}
                  className="px-4 py-2.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-cyan-500 via-indigo-500 to-pink-500 hover:brightness-110 shadow-[0_0_24px_rgba(236,72,153,0.4)] transition-all active:scale-95"
                >
                  Enter 3D Site
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap gap-2 pt-1">
              {socials.map(([lbl, url]) => (
                <a
                  key={lbl}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/[0.05] hover:bg-gradient-to-r hover:from-cyan-500/20 hover:to-pink-500/20 text-slate-200 hover:text-white border border-white/10 hover:border-cyan-400/40 inline-flex items-center gap-1.5 transition-all"
                >
                  {lbl}
                  <ArrowUpRight size={12} className="text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Projects Showcase with Filter Tabs & Search */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-pink-500" />
                All Projects
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-300 border border-pink-500/30">
                  {filtered.length} / {PROJECTS.length}
                </span>
              </h2>
            </div>

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or stack..."
              className="w-full sm:w-64 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-cyan-400/60"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {cats.map((cat) => {
              const count = cat === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p[1] === cat).length;
              const active = activeCat === cat;
              return (
                <button
                  key={cat}
                  onClick={() => { playUISound(); setActiveCat(cat); }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-transparent shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                      : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {cat} <span className="opacity-70 ml-1">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Glass Project Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filtered.map(([name, cat, , , url, desc, , stack]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative rounded-2xl bg-slate-900/75 hover:bg-slate-900/95 backdrop-blur-md border border-white/10 hover:border-cyan-400/45 p-4 flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_35px_-12px_rgba(34,211,238,0.28)]"
              >
                <div className={`absolute inset-x-4 top-0 h-[2px] rounded-full bg-gradient-to-r ${catColors[cat] || 'from-cyan-400 to-pink-500'} opacity-60 group-hover:opacity-100 transition-opacity`} />

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-black text-white group-hover:text-cyan-300 transition-colors leading-snug">
                      {name}
                    </h3>
                    <span className="p-1.5 rounded-lg bg-white/5 group-hover:bg-cyan-500/20 text-slate-400 group-hover:text-cyan-300 transition-colors shrink-0">
                      <ArrowUpRight size={13} />
                    </span>
                  </div>
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-pink-400/90">
                    {cat}
                  </span>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                    {desc}
                  </p>
                </div>

                {Array.isArray(stack) && stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {stack.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/[0.05] text-slate-300 border border-white/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </a>
            ))}
          </div>
        </section>

        {/* In The Lab */}
        {WIP_PROJECTS.length > 0 && (
          <section className="rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-amber-400/20 p-5 sm:p-6 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-300">In The Lab</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WIP_PROJECTS.map(([title, stack, uri]) => (
                <a
                  key={title}
                  href={uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-all"
                >
                  <div>
                    <div className="text-sm font-black text-white group-hover:text-amber-300 transition-colors">{title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{stack}</div>
                  </div>
                  <ArrowUpRight size={15} className="text-amber-400 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Certifications & Training */}
        <section className="rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-white/10 p-5 sm:p-6 space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">
            Certifications &amp; Training ({totalCerts} Courses)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {TRAINING.map(({ org, courses }) => (
              <div key={org[0]} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-white">{org[0]}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {courses.length}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {courses.map(([c]) => c).join(' • ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-center text-[11px] font-medium text-slate-500 pb-4">
          &copy; {new Date().getFullYear()} Ishan Mall &bull; Auto-synced with Portfolio 3D &amp; Resume PDF
        </footer>
      </div>
    </div>
  );
};

const Nav = ({ voiceEnabled, setVoiceEnabled, lang, setLang, themeMode, cycleTheme, scrollYProgress , onOpenQR , onHideUI }) => {
  const { t } = useContext(TranslationContext), [isOpen, setIsOpen] = useState(false);
  const links = [['Experience', 'अनुभव', '#experience'], ['Projects', 'प्रोजेक्ट्स', '#projects'], ['Lab', 'प्रयोगशाला', '#lab'], ['Certifications', 'प्रमाणपत्र', '#training'], ['Contact', 'संपर्क', '#contact']];
  const toggleVoice = () => { playUISound(); setVoiceEnabled(!voiceEnabled); window.speechSynthesis?.cancel(); };
  const toggleLang = () => { playUISound(); setLang(lang === 'en' ? 'hi' : 'en'); window.speechSynthesis?.cancel(); };
  const handleResume = () => { playUISound(); generatePortfolioPDF(); };
  const ThemeIcon = themeMode === 'day' ? Sun : themeMode === 'sunset' ? Sunset : Moon;
  const themeLabel = themeMode === 'day' ? t('Day', 'दिन') : themeMode === 'sunset' ? t('Sunset', 'सूर्यास्त') : t('Night', 'रात');

  return (
    <header>
      <nav aria-label="Primary Navigation" className="fixed top-0 left-0 right-0 z-50 p-3.5 md:px-7 md:py-3.5 flex justify-between items-center backdrop-blur-md border-b bg-white/90 border-slate-200/80 shadow-sm">
        <a href="#" onClick={playUISound} className="flex items-center gap-2 tts-card"><Text3D depth={3} className="text-xl md:text-2xl font-black tracking-tighter" gradient="from-cyan-400 via-pink-500 to-blue-600">ISHAN</Text3D><span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-600 border border-pink-500/20">PORTFOLIO 3D</span></a>
        <ul className="hidden lg:flex gap-6 text-sm font-bold text-slate-800">{links.map(([en, hi, href]) => <li key={en}><a href={href} onClick={playUISound} className="hover:text-pink-500 transition-colors tts-card">{lang === 'hi' ? hi : en}</a></li>)}</ul>
        <div className="hidden md:flex items-center gap-2">
          <button aria-label="Switch scene theme" onClick={() => { playUISound(); cycleTheme(); }} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><ThemeIcon size={14} className={themeMode === 'night' ? 'text-indigo-500' : 'text-amber-500'} />{themeLabel}</button>
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><Languages size={14} className="text-blue-500" />{lang === 'en' ? 'हिंदी' : 'ENG'}</button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">{voiceEnabled ? <Volume2 size={14} className="text-pink-500 animate-pulse" /> : <VolumeX size={14} />}{voiceEnabled ? t('Voice ON', 'आवाज़ चालू') : t('Voice OFF', 'आवाज़ बंद')}</button>
          <button onClick={() => { playUISound(); onHideUI(); }} aria-label="Hide UI" title="Hide UI (H)" className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><EyeOff size={14} className="text-indigo-500" />{t('Hide UI', 'UI छिपाएं')}</button>
          <button onClick={() => { playUISound(); onOpenQR(); }} aria-label="Show QR Code" className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><QrCode size={14} className="text-pink-500" />QR</button>
          <button onClick={handleResume} className="no-tts flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 shadow-sm"><Download size={13} className="text-cyan-600" />{t('Resume PDF', 'रिज़्यूमे PDF')}</button>
          <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md"><Play size={13} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}</a>
        </div>
        <div className="md:hidden flex items-center gap-1.5">
          <button aria-label="Hide UI" onClick={() => { playUISound(); onHideUI(); }} className="no-tts p-2 bg-slate-100 rounded-full"><EyeOff size={17} className="text-indigo-500" /></button>
          <button aria-label="Show QR Code" onClick={() => { playUISound(); onOpenQR(); }} className="no-tts p-2 bg-slate-100 rounded-full"><QrCode size={17} className="text-pink-500" /></button>
          <button aria-label="Switch scene theme" onClick={() => { playUISound(); cycleTheme(); }} className="no-tts p-2 bg-slate-100 rounded-full"><ThemeIcon size={17} className={themeMode === 'night' ? 'text-indigo-500' : 'text-amber-500'} /></button>
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts p-2 bg-slate-100 rounded-full"><Languages size={17} className="text-blue-500" /></button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts p-2 bg-slate-100 rounded-full">{voiceEnabled ? <Volume2 size={17} className="text-pink-500" /> : <VolumeX size={17} />}</button>
          <button aria-label="Toggle menu" onClick={() => { playUISound(); setIsOpen(!isOpen); }} className="p-2 text-slate-800 no-tts">{isOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
        <motion.div style={{ scaleX: scrollYProgress }} className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-cyan-400 via-pink-500 to-blue-600 pointer-events-none" />
      </nav>
      <AnimatePresence>{isOpen && (
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="fixed inset-0 z-40 bg-white/95 pt-24 px-6 flex flex-col gap-4 md:hidden overflow-y-auto pb-10">
          {links.map(([en, hi, href]) => <a key={en} href={href} onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card text-2xl font-black text-slate-800 hover:text-pink-500 border-b border-slate-100 pb-3">{lang === 'hi' ? hi : en}</a>)}
          <button onClick={() => { handleResume(); setIsOpen(false); }} className="no-tts mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-slate-900 bg-slate-100 border border-slate-200"><Download size={15} className="text-cyan-600" />{t('Download Resume PDF', 'रिज़्यूमे PDF डाउनलोड करें')}</button>
          <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md"><Play size={15} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}</a>
        </motion.div>
      )}</AnimatePresence>
    </header>
  );
};

const Hero = ({ rotateX, rotateY, isMobile, themeMode }) => {
  const { t } = useContext(TranslationContext), dark = themeMode === 'night';
  return (
    <section aria-label="Hero" className="h-[100svh] flex flex-col justify-center p-6 md:p-10 relative z-10 perspective-[1200px] pointer-events-none">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY }} className="w-full max-w-7xl mx-auto pointer-events-auto mt-16 md:mt-20 will-change-transform">
        <h1 className="tts-card text-[14vw] md:text-[8.6vw] leading-[0.88] tracking-tighter uppercase font-black flex flex-col items-start select-none cursor-pointer drop-shadow-[0_4px_18px_rgba(255,255,255,0.45)]">
          <span className="sr-only">Ishan Mall — </span>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={dark ? '#0f172a' : '#ffffff'} color={dark ? 'text-white' : 'text-slate-900'}>{t('ANDROID', 'एंड्रॉइड')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={dark ? '#3b0764' : '#e9d5ff'} gradient="from-pink-500 via-purple-500 to-indigo-600">{t('DEVELOPER', 'डेवलपर')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={dark ? '#164e63' : '#cffafe'} gradient="from-cyan-400 via-blue-500 to-pink-500">{t('ENGINEER', 'इंजीनियर')}</Text3D>
        </h1>
      </motion.div>
    </section>
  );
};

const ProfileAndExperience = () => {
  const { t } = useContext(TranslationContext);
  return (
    <section id="experience" aria-labelledby="heading-experience" className="py-10 md:py-16 px-6 md:px-10 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 pointer-events-auto items-start">
        <div className="lg:col-span-4">
          <div className="w-full max-w-sm mx-auto lg:mx-0 rounded-3xl overflow-hidden border shadow-xl p-2.5 bg-white/95 border-slate-200/80 sticky top-24">
            <div className="tts-card rounded-2xl overflow-hidden aspect-[4/5] relative bg-slate-200 cursor-pointer" onClick={playUISound}>
              <img src={PROFILE_IMG} alt="Ishan Mall — Android Developer & Software Engineer" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/25 to-transparent" />
              <div className="absolute bottom-0 left-0 p-5 w-full space-y-2">
                <Text3D as="h2" depth={3} className="text-2xl font-black" color="text-white" shadowColor="#1e293b">{t('Ishan Mall', 'ईशान मल्ल')}</Text3D>
                <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><GraduationCap size={15} className="text-cyan-400 shrink-0" />{t('B.Tech CSE (2024-2027), AKTU', 'बी.टेक सीएसई (2024-2027), AKTU')}</p>
                <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><Award size={15} className="text-pink-400 shrink-0" />{t('Class XII Science (2022)', 'कक्षा 12 विज्ञान (2022)')}</p>
                <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><BookOpen size={15} className="text-blue-400 shrink-0" />{t('Class X (2020)', 'कक्षा 10 (2020)')}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-8 lg:pl-4 space-y-5">
          <article onClick={playUISound} className="tts-card p-6 md:p-8 rounded-3xl border shadow-xl bg-white/95 backdrop-blur-md border-slate-200/80 text-slate-800 cursor-pointer">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <Text3D as="h2" id="heading-experience" depth={3} className="text-2xl font-black" gradient="from-slate-900 via-blue-900 to-slate-800" shadowColor="#93c5fd">{t('Professional Summary', 'व्यावसायिक सारांश')}</Text3D>
              <button onClick={(e) => { e.stopPropagation(); playUISound(); generatePortfolioPDF(); }} className="no-tts inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black text-white bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 hover:opacity-95 shadow-md"><Download size={14} className="text-cyan-400" />{t('Download 1-Page ATS Resume (PDF)', '1-पेज ATS रिज़्यूमे डाउनलोड करें (PDF)')}</button>
            </div>
            <p className="text-sm md:text-base font-medium leading-relaxed text-slate-700">
              {t('Software engineer specializing in Android development (Kotlin, Jetpack Compose), modern web technologies (React, TypeScript, Three.js), and interactive 3D experiences. Experienced in scientific visualization, astrophysics simulations, multimedia systems, AI/ML, computer vision, and building scalable, high-performance applications.', 'Android डेवलपमेंट (Kotlin, Jetpack Compose), आधुनिक वेब टेक्नोलॉजी (React, TypeScript, Three.js) और इंटरैक्टिव 3D अनुभवों में विशेषज्ञता रखने वाले सॉफ्टवेयर इंजीनियर। वैज्ञानिक विज़ुअलाइज़ेशन, एस्ट्रोफिजिक्स सिमुलेशन, मल्टीमीडिया सिस्टम, AI/ML, कंप्यूटर विज़न और स्केलेबल, हाई-परफॉर्मेंस एप्लिकेशन डेवलपमेंट का अनुभव।')}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
};

const ProjectsSection = () => {
  const { t } = useContext(TranslationContext);
  const [search, setSearch] = useState(''), [cat, setCat] = useState('ALL'), [previewProj, setPreviewProj] = useState(null);
  const filters = [
    ['ALL', t('ALL', 'सभी')], ['Android', t('Android', 'एंड्रॉइड')], ['3D Simulators', t('3D Simulators', '3D सिमुलेटर')],
    ['Websites', t('Websites', 'वेबसाइटें')], ['Website Games', t('Website Games', 'वेबसाइट गेम्स')], ['Extensions', t('Extensions', 'एक्सटेंशन')],
  ];
  const counts = useMemo(() => PROJECTS.reduce((a, [, c]) => ((a[c] = (a[c] || 0) + 1), a), { ALL: PROJECTS.length }), []);
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROJECTS.filter(([title, category, , , , descEn, descHi, stack]) =>
      (cat === 'ALL' || category === cat) && (!q || `${title} ${category} ${descEn} ${descHi} ${(stack || []).join(' ')}`.toLowerCase().includes(q))
    );
  }, [cat, search]);

  return (
    <section id="projects" aria-labelledby="heading-projects" className="py-12 md:py-16 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto">
        <div className="mb-6 inline-block bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-md">
          <Text3D as="h2" id="heading-projects" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t('Projects', 'प्रोजेक्ट्स')}</Text3D>
          <p className="tts-card mt-1 text-xs md:text-sm font-bold text-slate-600">{t(`${PROJECTS.length} live Android apps, 3D simulators, websites, games, and browser extensions.`, `${PROJECTS.length} लाइव एंड्रॉइड ऐप्स, 3D सिमुलेटर, वेबसाइट्स, गेम्स और ब्राउज़र एक्सटेंशन।`)}</p>
        </div>
        <div className="relative max-w-2xl mb-4 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500" size={18} />
          <input type="text" aria-label="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search projects or tech stack...', 'प्रोजेक्ट्स या टेक स्टैक खोजें...')} className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white/95 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 shadow-md" />
        </div>
        <div className="flex flex-wrap gap-2 mb-5">
          {filters.map(([key, label]) => (
            <button key={key} onClick={() => { playUISound(); setCat(key); }} className={`tts-card px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all shadow-sm ${cat === key ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-transparent shadow-md' : 'bg-white/95 text-slate-700 hover:bg-white border-slate-200'}`}>
              {key === 'ALL' && <Filter size={13} />}{label} <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${cat === key ? 'bg-white/25' : 'bg-slate-100 text-slate-500'}`}>{counts[key] || 0}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {items.length ? items.map((proj) => {
            const [title, category, iconName, iconColor, url, descEn, descHi, stack = []] = proj, Icon = ICONS[iconName] || Globe;
            return (
              <div key={title} className="tts-card p-4 rounded-2xl border shadow-md bg-white/95 hover:bg-white hover:-translate-y-0.5 transition-all border-slate-200/80 flex flex-col justify-between gap-2.5 group">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <a href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 shrink-0"><Icon size={18} className={iconColor} /></div>
                      <div className="min-w-0"><h3 className="text-sm font-black text-slate-900 truncate leading-tight group-hover:text-pink-600 transition-colors">{title}</h3><span className="text-[10px] font-bold text-slate-500 uppercase">{category}</span></div>
                    </a>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" aria-label={`Quick preview ${title}`} onClick={() => { playUISound(); setPreviewProj(proj); }} className="no-tts p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-slate-100 transition-colors"><Info size={15} /></button>
                      <a href={url} target="_blank" rel="noopener noreferrer" title={title} onClick={playUISound} className="p-1.5 rounded-lg text-slate-400 hover:text-pink-500 hover:bg-slate-100 transition-colors"><ArrowUpRight size={16} /></a>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-slate-600 line-clamp-2 leading-snug">{t(descEn, descHi)}</p>
                </div>
                <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-100">{stack.map((pill) => <span key={pill} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100/90 text-slate-700">{pill}</span>)}</div>
              </div>
            );
          }) : <div className="col-span-full py-10 text-center bg-white/95 rounded-2xl border border-slate-200 text-slate-600 font-bold">{t('No results found', 'कोई परिणाम नहीं मिला')}</div>}
        </div>
      </div>
      <AnimatePresence>{previewProj && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreviewProj(null)} className="no-tts fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto">
          <motion.div initial={{ opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 12 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {(() => { const Icon = ICONS[previewProj[2]] || Globe; return <div className="p-2.5 rounded-2xl bg-slate-100 border border-slate-200"><Icon size={22} className={previewProj[3]} /></div>; })()}
                <div><h3 className="text-xl font-black text-slate-900">{previewProj[0]}</h3><span className="text-xs font-bold uppercase tracking-wider text-pink-600">{previewProj[1]}</span></div>
              </div>
              <button aria-label="Close preview" onClick={() => setPreviewProj(null)} className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"><X size={18} /></button>
            </div>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">{t(previewProj[5], previewProj[6])}</p>
            <div className="flex flex-wrap gap-1.5">{(previewProj[7] || []).map((pill) => <span key={pill} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">{pill}</span>)}</div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button onClick={() => setPreviewProj(null)} className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">{t('Close', 'बंद करें')}</button>
              <a href={previewProj[4]} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md"><ExternalLink size={14} />{t('Open Project', 'प्रोजेक्ट खोलें')}</a>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </section>
  );
};

const UnderConstructionSection = () => {
  const { t } = useContext(TranslationContext);
  const groups = [
    { label: t('Mobile Applications', 'मोबाइल एप्लिकेशन'), icon: Smartphone, color: 'text-pink-500', items: [WIP_PROJECTS[0]] },
    { label: t('Web Platforms', 'वेब प्लेटफॉर्म'), icon: Globe, color: 'text-blue-500', items: [WIP_PROJECTS[1]] },
  ];
  return (
    <section id="lab" aria-labelledby="heading-lab" className="py-12 md:py-16 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto">
        <div className="tts-card mb-6 inline-flex items-center gap-3.5 bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-md cursor-pointer" onClick={playUISound}>
          <div className="p-3 bg-[#fff9cc] rounded-xl border border-[#fce96a]"><Wrench size={24} className="text-[#d97706]" /></div>
          <div><h2 id="heading-lab" className="text-2xl md:text-3xl font-black text-slate-900">{t('In The Lab', 'प्रयोगशाला में')}</h2><p className="text-xs font-bold text-[#d97706]">{t('Work in Progress', 'प्रगतिरत कार्य')}</p></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {groups.map(({ label, icon: Icon, color, items }) => (
            <div key={label} className="space-y-2.5">
              <h3 className="tts-card inline-flex items-center gap-2 text-sm font-black text-slate-800 bg-white/95 px-3.5 py-1.5 rounded-xl border border-slate-200/80 shadow-sm"><Icon size={16} className={color} />{label}</h3>
              {items.map(([title, stack, url]) => (
                <a key={title} href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center justify-between p-4 rounded-2xl border shadow-md bg-white/95 border-slate-200/80 hover:bg-white group">
                  <div><span className="block text-sm md:text-base font-black text-slate-900">{title}</span><span className="block text-[11px] font-bold text-slate-500 mt-0.5">{stack}</span></div>
                  <ArrowUpRight size={18} className="text-slate-400 group-hover:text-pink-500" />
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const TrainingCertificationsSection = () => {
  const { t } = useContext(TranslationContext);
  return (
    <section id="training" aria-labelledby="heading-training" className="py-12 md:py-16 px-6 md:px-10 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <div className="mb-8 inline-block bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-md">
          <Text3D as="h2" id="heading-training" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t('Certifications & Training', 'प्रमाणपत्र और प्रशिक्षण')}</Text3D>
          <p className="tts-card mt-1 text-xs md:text-sm font-bold text-slate-600">{t('Professional development, specialized training, and foundational knowledge.', 'व्यावसायिक विकास, विशेष प्रशिक्षण और मूलभूत ज्ञान।')}</p>
        </div>
        <div className="space-y-8">
          {TRAINING.map(({ org, icon: Icon, color, courses }) => (
            <div key={org[0]} className="flex flex-col gap-3">
              <div onClick={playUISound} className="tts-card inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-md bg-white/95 border-slate-200/80 self-start cursor-pointer">
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-100"><Icon size={18} className={color} /></div>
                <h3 className="text-base md:text-lg font-black text-slate-900 pr-2">{t(org[0], org[1])}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pl-4 border-l-2 border-white/80 ml-5">
                {courses.map(([en, hi]) => (
                  <article key={en} onClick={playUISound} className="tts-card p-3.5 border rounded-2xl shadow-md border-slate-200/80 bg-white/95 hover:bg-white cursor-pointer flex items-start gap-2">
                    <span aria-hidden="true" className="text-pink-500 font-black text-xs mt-0.5">✦</span>
                    <p className="text-xs md:text-sm font-semibold text-slate-800 leading-snug">{t(en, hi)}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ShlokaTicker = ({ voiceEnabled }) => {
  const { lang } = useContext(TranslationContext), audioRef = useRef(null);
  useEffect(() => {
    const a = new Audio(SHLOKA_AUDIO); audioRef.current = a;
    const stop = () => { a.pause(); a.currentTime = 0; };
    window.addEventListener('stop-shloka', stop);
    return () => { a.pause(); window.removeEventListener('stop-shloka', stop); };
  }, []);
  useEffect(() => { if (!voiceEnabled && audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; } }, [voiceEnabled]);
  const onClick = () => {
    playUISound(); const a = audioRef.current; if (!voiceEnabled || !a) return;
    window.speechSynthesis?.cancel(); a.paused ? (a.currentTime = 0, a.play().catch(() => {})) : a.pause();
  };
  const line = lang === 'hi'
    ? 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥ परित्राणाय साधूनां विनाशाय च दुष्कृताम् । धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥'
    : 'Yadā yadā hi dharmasya glānir bhavati bhārata, abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham. Paritrāṇāya sādhūnāṁ vināśāya ca duṣkṛtām, dharmasaṁsthāpanārthāya sambhavāmi yuge yuge.';
  return (
    <div onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()} className="no-tts w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 hover:bg-white backdrop-blur-md py-3 shadow-md my-6 cursor-pointer transition-colors">
      <motion.div animate={{ x: ['0%', '-50%'] }} transition={{ repeat: Infinity, ease: 'linear', duration: 24 }} className="flex w-max whitespace-nowrap will-change-transform">
        {[0, 1].map((i) => <div key={i} className="flex items-center gap-3 pr-12 text-xs md:text-sm font-black text-slate-900"><BookOpen size={15} className="text-pink-500 shrink-0" /><span>{line}</span></div>)}
      </motion.div>
    </div>
  );
};

const Footer = ({ voiceEnabled }) => {
  const { t } = useContext(TranslationContext), [form, setForm] = useState({ name: '', email: '', message: '' }), [status, setStatus] = useState('idle');
  const onSubmit = async (e) => {
    e.preventDefault(); if (status === 'sending') return;
    playUISound(); setStatus('sending');
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await fetch('https://formsubmit.co/ajax/ishanmall789@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ ...form, _subject: `Portfolio Inquiry from ${form.name}`, _template: 'table', _captcha: 'false' }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.success === 'false' || d.success === false) throw new Error();
      setStatus('sent'); setForm({ name: '', email: '', message: '' }); setTimeout(() => setStatus('idle'), 5000);
    } catch { setStatus('error'); } finally { clearTimeout(timer); }
  };
  const socials = [
    ['GitHub', Code2, 'https://github.com/ishanmall'], ['LinkedIn', Briefcase, 'https://www.linkedin.com/in/ishan-mall-4b20ab296/'],
    ['YouTube', Tv, 'https://www.youtube.com/@ishanmall9527'], ['Credly', Award, 'https://www.credly.com/users/ishan-mall/'],
    ['Google Developer Profile', Camera, 'https://me.developers.google.com/u/114187295149454370660'], ['Google Play Store', Play, 'https://play.google.com/store/apps/dev?id=4926136840256493221'],
  ];
  return (
    <footer id="contact" aria-labelledby="heading-contact" className="relative pt-12 md:pt-16 pb-20 sm:pb-16 px-6 md:px-10 z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto pt-8 pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-6 rounded-2xl border shadow-lg bg-white/95 backdrop-blur-md border-slate-200/80 space-y-3.5">
            <Text3D as="h2" id="heading-contact" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t("Let's build something exceptional.", 'आइए कुछ असाधारण बनाएं।')}</Text3D>
            <p className="tts-card text-sm text-slate-600 font-medium max-w-md leading-relaxed cursor-pointer" onClick={playUISound}>{t('Open to freelance projects, internships, and full-time roles in Android (Kotlin, Jetpack Compose) and 3D Web (React, Three.js, Firebase). Reach out to discuss your next build.', 'Android (Kotlin, Jetpack Compose) और 3D Web (React, Three.js, Firebase) में फ्रीलांस प्रोजेक्ट्स, इंटर्नशिप और फुल-टाइम अवसरों के लिए उपलब्ध। अपने अगले प्रोजेक्ट पर चर्चा के लिए संपर्क करें।')}</p>
            <a href="mailto:ishanmall789@gmail.com" onClick={playUISound} className="tts-card inline-flex items-center gap-2 text-base md:text-lg font-bold text-slate-900 hover:text-pink-600 group"><Mail size={18} className="text-pink-500" />ishanmall789@gmail.com<ArrowUpRight size={18} className="text-pink-500 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></a>
          </div>
          <div className="lg:col-span-5">
            <div className="p-5 rounded-2xl border shadow-lg bg-white/95 backdrop-blur-md border-slate-200/80">
              <h3 className="tts-card text-base font-black text-slate-900 mb-3 flex items-center gap-2"><Send size={15} className="text-cyan-500" />{t('Send Direct Inquiry', 'सीधी पूछताछ भेजें')}</h3>
              {status === 'sent' ? (
                <div className="tts-card p-3.5 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-sm font-bold flex items-center gap-2"><CheckCircle2 size={17} />{t('Message sent! I will get back to you soon.', 'संदेश भेज दिया गया है! मैं जल्द ही उत्तर दूँगा।')}</div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-2.5">
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('Your Name', 'आपका नाम')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm text-slate-900" />
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t('Email Address', 'ईमेल पता')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm text-slate-900" />
                  <textarea rows={2} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t('Project Brief...', 'प्रोजेक्ट संक्षिप्त...')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm text-slate-900 resize-none" />
                  {status === 'error' && <p className="text-xs font-semibold text-rose-600">{t('Could not send automatically. ', 'स्वतः भेजा नहीं जा सका। ')}<a href={`mailto:ishanmall789@gmail.com?subject=Portfolio%20Inquiry&body=${encodeURIComponent(form.message)}`} className="underline">{t('Email directly', 'सीधे ईमेल करें')}</a></p>}
                  <button type="submit" disabled={status === 'sending'} className="tts-card w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 via-pink-500 to-blue-500 shadow-md text-sm disabled:opacity-60">{status === 'sending' ? t('Sending...', 'भेजा जा रहा है...') : t('Submit Project Request', 'प्रोजेक्ट अनुरोध सबमिट करें')}</button>
                </form>
              )}
            </div>
          </div>
        </div>
        <ShlokaTicker voiceEnabled={voiceEnabled} />
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-md">
          <div className="flex flex-wrap gap-2">{socials.map(([lbl, Icon, url]) => <a key={lbl} href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-bold bg-slate-50 border-slate-200 text-slate-700 text-xs hover:bg-white"><Icon size={14} />{lbl}</a>)}</div>
          <p className="tts-card text-xs font-mono font-bold text-slate-600">&copy; {new Date().getFullYear()} {t('Ishan Mall — Gorakhpur, UP, India.', 'ईशान मल्ल — गोरखपुर, उत्तर प्रदेश, भारत।')}</p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [uiHidden, setUiHidden] = useState(false);
  const [qrOpen, setQrOpen] = useState(false), [cardMode, setCardMode] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('card') === '1');
  const [isMobile, setIsMobile] = useState(false), [voiceEnabled, setVoiceEnabled] = useState(false), [lang, setLang] = useState('en');
  const [themeMode, setThemeMode] = useState('day'), [carPaint, setCarPaint] = useState('bianco'), [roofOpen, setRoofOpen] = useState(false);
  const [wingMode, setWingMode] = useState('auto'), [cameraMode, setCameraMode] = useState('chase'), [pendingLink, setPendingLink] = useState(null), [voices, setVoices] = useState([]);
  const telemetryRef = useRef({ speedKmh: 0, gear: 'P', progress: 0 }), pendingTimer = useRef(null), reducedMotion = useReducedMotion(), { scrollYProgress } = useScroll();
  const mouseX = useMotionValue(0), mouseY = useMotionValue(0);
  const rotateX = useTransform(useSpring(mouseY, { stiffness: 120, damping: 24 }), [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(useSpring(mouseX, { stiffness: 120, damping: 24 }), [-0.5, 0.5], [-4, 4]);
  const t = (en, hi) => (lang === 'hi' ? hi : en);
  const cycleTheme = () => setThemeMode((m) => (m === 'day' ? 'sunset' : m === 'sunset' ? 'night' : 'day'));

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onMove = (e) => { if (!isMobile && !reducedMotion) { mouseX.set(e.clientX / window.innerWidth - 0.5); mouseY.set(e.clientY / window.innerHeight - 0.5); } };
    onResize(); window.addEventListener('resize', onResize); window.addEventListener('mousemove', onMove, { passive: true });
    if ('speechSynthesis' in window) { const load = () => setVoices(window.speechSynthesis.getVoices()); load(); window.speechSynthesis.onvoiceschanged = load; }
    return () => {
      window.removeEventListener('resize', onResize); window.removeEventListener('mousemove', onMove);
      if ('speechSynthesis' in window) { window.speechSynthesis.onvoiceschanged = null; window.speechSynthesis.cancel(); }
    };
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    const onClick = (e) => {
      if (!voiceEnabled || !('speechSynthesis' in window) || e.target.closest('.no-tts') || e.target.tagName?.toLowerCase() === 'canvas') return;
      const a = e.target.closest('a');
      if (a?.href && !a.href.includes('mailto') && !a.hasAttribute('download')) {
        e.preventDefault();
        if (pendingLink === a.href) { clearTimeout(pendingTimer.current); window.open(a.href, a.target || '_self'); setPendingLink(null); return; }
        setPendingLink(a.href); clearTimeout(pendingTimer.current); pendingTimer.current = setTimeout(() => setPendingLink(null), 5000);
      }
      const clone = (e.target.closest('.tts-card') || a || e.target).cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"], .no-tts').forEach((n) => n.remove());
      const txt = (clone.textContent || '').replace(/[✦•]/g, '').trim();
      if (txt && txt.length < 2500) {
        window.dispatchEvent(new Event('stop-shloka')); window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = lang === 'hi' ? 'hi-IN' : 'en-US'; u.rate = 0.95;
        u.voice = voices.find((v) => v.lang.includes(lang === 'hi' ? 'hi' : 'en') && /Female|Google|Zira|Swara|Sangeeta|Lekha/.test(v.name)) || null;
        window.speechSynthesis.speak(u);
      }
    };
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('click', onClick); clearTimeout(pendingTimer.current); };
  }, [voiceEnabled, pendingLink, lang, voices]);

  if (cardMode) {
    return (
      <TranslationContext.Provider value={{ lang, t }}>
        <SEOHead lang={lang} />
        <DigitalResumeCard onExit={() => { setCardMode(false); window.history.replaceState({}, '', '/'); }} />
      </TranslationContext.Provider>
    );
  }

  return (
    <TranslationContext.Provider value={{ lang, t }}>
      <SEOHead lang={lang} />
      <ReactLenis root options={{ lerp: isMobile ? 0.1 : 0.07, smoothWheel: cameraMode !== 'orbit' }}>
        <Global3DScene scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} themeMode={themeMode} carPaint={carPaint} roofOpen={roofOpen} wingMode={wingMode} cameraMode={cameraMode} telemetryRef={telemetryRef} lang={lang}  uiHidden={uiHidden} />
          <motion.main className="min-h-screen selection:bg-pink-500 selection:text-white overflow-x-clip font-sans relative" animate={{ opacity: uiHidden ? 0 : 1, y: uiHidden ? 24 : 0, scale: uiHidden ? 0.985 : 1 }} transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }} style={{ pointerEvents: uiHidden ? 'none' : 'auto', userSelect: uiHidden ? 'none' : 'auto' }}>
          <LoaderOverlay />
          
          <div style={{ opacity: uiHidden ? 0 : 1, transform: uiHidden ? 'translateY(-72px)' : 'translateY(0)', transition: 'opacity 0.45s ease, transform 0.45s cubic-bezier(0.22,1,0.36,1)', pointerEvents: uiHidden ? 'none' : 'auto' }}><Nav voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} lang={lang} setLang={setLang} themeMode={themeMode} cycleTheme={cycleTheme} scrollYProgress={scrollYProgress} onOpenQR={() => setQrOpen(true)} onHideUI={() => setUiHidden(true)} /></div>
          <QRCodeModal open={qrOpen} onClose={() => setQrOpen(false)} onOpenCard={() => setCardMode(true)} />
          <div className={cameraMode === 'orbit' ? 'opacity-15 pointer-events-none transition-opacity duration-300' : 'opacity-100 transition-opacity duration-300'}>
            <Hero rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} themeMode={themeMode} />
            <ProfileAndExperience />
            <ProjectsSection />
            <UnderConstructionSection />
            <TrainingCertificationsSection />
            <Footer voiceEnabled={voiceEnabled} />
          </div>
          <motion.div animate={{ opacity: uiHidden ? 0 : 1, y: uiHidden ? 40 : 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className={uiHidden ? 'pointer-events-none select-none' : ''}>
            <div style={{ opacity: uiHidden ? 0 : 1, transform: uiHidden ? 'translateY(40px)' : 'translateY(0)', transition: 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.22,1,0.36,1)', pointerEvents: uiHidden ? 'none' : 'auto' }}><CarControlsAndHUD carPaint={carPaint} setCarPaint={setCarPaint} roofOpen={roofOpen} setRoofOpen={setRoofOpen} wingMode={wingMode} setWingMode={setWingMode} cameraMode={cameraMode} setCameraMode={setCameraMode} telemetryRef={telemetryRef} /></div>
          </motion.div>
          <AnimatePresence>{pendingLink && voiceEnabled && (
            <motion.div initial={{ opacity: 0, y: 40, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 40, x: '-50%' }} className="fixed bottom-8 left-1/2 z-[100] bg-gradient-to-r from-pink-500 to-purple-600 text-white px-5 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2.5 pointer-events-none">
              <Volume2 size={18} className="animate-pulse" />
              <span className="text-sm">{lang === 'hi' ? 'लिंक खोलने के लिए फिर से टैप करें' : 'Tap again to open link'}</span>
            </motion.div>
          )}</AnimatePresence>
        </motion.main>
          <AnimatePresence>
            {uiHidden && (
              <motion.button
                initial={{ opacity: 0, y: -16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.9 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => { playUISound(); setUiHidden(false); }}
                aria-label="Show UI"
                className="no-tts fixed top-4 right-4 z-[95] flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black text-white bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-white/20 shadow-2xl"
              >
                <Eye size={14} className="text-cyan-400" />
                {t('Show UI', 'UI दिखाएं')}
              </motion.button>
            )}
          </AnimatePresence>

      </ReactLenis>
    </TranslationContext.Provider>
  );
}
