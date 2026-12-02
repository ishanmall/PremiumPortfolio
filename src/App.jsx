import React, { useRef, useMemo, Suspense, useEffect, useState, useContext } from 'react';
import { motion, useScroll, useMotionValue, useSpring, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { ArrowUpRight, Code2, Play, Pause, Upload, Briefcase, Camera, Tv, Award, GraduationCap, BookOpen, Menu, X, Smartphone, Layers, CheckCircle2, Mail, Send, Globe, Rocket, BrainCircuit, MonitorSmartphone, Search, Filter, Orbit, Wrench, Volume2, VolumeX, Languages, SmilePlus, Puzzle, Gamepad2 } from 'lucide-react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useProgress } from '@react-three/drei';

const SITE_URL = 'https://portfolio-b1973.web.app';
const PROFILE_IMG = '/isha.ndisha_1785611777_3954320607764516452_77465641188.webp';
const MODELS = { car: '/supercar.glb', tree: '/tree.glb', buildings: '/buildings.glb', road: '/road.glb' };
const ICONS = { Camera, Globe, Layers, BookOpen, Smartphone, Orbit, MonitorSmartphone, SmilePlus, Gamepad2, Puzzle };

const PROJECTS = [
  ['GalleryBox', 'Android', 'Camera', 'text-pink-500', 'https://play.google.com/store/apps/details?id=com.gallerybox'],
  ['Ananta Brahmanda', 'Android', 'Globe', 'text-purple-500', 'https://play.google.com/store/apps/details?id=com.brahmanda'],
  ['ResumeMakers', 'Android', 'Layers', 'text-blue-500', 'https://play.google.com/store/apps/details?id=com.ishanmall.resumemaker'],
  ['Ananta Gita', 'Android', 'BookOpen', 'text-orange-500', 'https://play.google.com/store/apps/details?id=com.anantagita'],
  ['Water Ejector', 'Android', 'Smartphone', 'text-cyan-500', 'https://play.google.com/store/apps/details?id=com.waterejector'],

  ['Cosmic Codex', 'Websites', 'Orbit', 'text-indigo-500', 'https://cosmic-codex-14559.web.app/'],
  ['Premium Portfolio 3D', 'Websites', 'MonitorSmartphone', 'text-pink-500', 'https://portfolio-b1973.web.app/'],
  ['Gaystiny', 'Websites', 'SmilePlus', 'text-yellow-500', 'https://gaystiny-a5016.web.app/'],
  ['Mandir Dharshan', 'Websites', 'Globe', 'text-orange-500', 'https://mandir-dharshan.web.app/'],
  ['Who Is God?', 'Websites', 'BookOpen', 'text-amber-500', 'https://who-is-god.web.app/'],
  ['3D Dinosaur Game', 'Website Games', 'Globe', 'text-green-500', 'https://dinosaur-8f282.web.app/'],

  ['3D Ludo Game', 'Website Games', 'Gamepad2', 'text-emerald-500', 'https://ludo-bf2b4.web.app/'],
  ['3D Carrom Game', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://carrom-9315f.web.app/'],
  ['3D Chess Game', 'Website Games', 'Gamepad2', 'text-purple-500', 'https://chess-27194.web.app/'],
  ['3D Tic-Tac-Toe Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://tic-tac-toe-2fa6d.web.app/'],
  ['3D Business Board Game', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://bussiness-tycoon-6ec83.web.app/'],
  ['3D Indian Chess', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://indian-chess-bc1e1.web.app/'],
  ['3D Pachisi', 'Website Games', 'Gamepad2', 'text-orange-500', 'https://pachisi-c241a.web.app/'],
  ['3D Sudoku', 'Website Games', 'Gamepad2', 'text-blue-500', 'https://sudoku-ebba7.web.app/'],
  ['3D Snake Game', 'Website Games', 'Gamepad2', 'text-green-500', 'https://snake-d9f59.web.app/'],
  ['3D 2048 Game', 'Website Games', 'Gamepad2', 'text-rose-500', 'https://classic-2048-1fa97.web.app/'],
  ['3D Air Hockey Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://air-hockey-14d65.web.app/'],
  ['3D Checkers Game', 'Website Games', 'Gamepad2', 'text-red-500', 'https://checkers-89ecf.web.app/'],
  ['3D Infinite Runner', 'Website Games', 'Gamepad2', 'text-purple-500', 'https://infinite-chase.web.app/'],
  ['3D Doodle Jump', 'Website Games', 'Gamepad2', 'text-green-500', 'https://doodle-jump-96a59.web.app/'],
  ['3D Flappy Bird', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://flappy-bird-10665.web.app/'],
  ["3D Rubik's Cube Solver", 'Website Games', 'Gamepad2', 'text-blue-500', 'https://rubiks-49a51.web.app/'],

  ['InstaSwift', 'Extensions', 'Puzzle', 'text-pink-600', 'https://github.com/ishanmall/InstaSwift'],
  ['FacebookSwift', 'Extensions', 'Puzzle', 'text-blue-600', 'https://github.com/ishanmall/FacebookSwift'],
  ['WhatsAppSwift', 'Extensions', 'Puzzle', 'text-green-600', 'https://github.com/ishanmall/WhatsAppSwift'],
];

const WIP_PROJECTS = [
  ['Ananta Sanatan', 'Kotlin • Compose • Firestore', 'https://github.com/ishanmall/AnantaSanatan'],
  ['Portfolio Website', 'React • Three.js • Firebase', 'https://github.com/ishanmall/Portfolio-Website'],
];

const TRAINING = [
  {
    org: ['NASA', 'नासा'], icon: Rocket, color: 'text-blue-500',
    courses: [
      ['Fundamentals of Remote Sensing', 'रिमोट सेंसिंग के मूल सिद्धांत'],
      ['Fundamentals of Remote Sensing for Air Quality Application', 'वायु गुणवत्ता अनुप्रयोग के लिए रिमोट सेंसिंग के मूल सिद्धांत'],
      ['Hyperspectral Data for Land and Coastal Systems', 'भूमि और तटीय प्रणालियों के लिए हाइपरस्पेक्ट्रल डेटा'],
      ['Sustainable Earth Science Applications', 'सतत पृथ्वी विज्ञान अनुप्रयोग'],
      ['NASA Open Science 101', 'नासा ओपन साइंस 101'],
      ['NASA Open Science Essentials', 'नासा ओपन साइंस एसेंशियल्स'],
      ['Introduction to Satellite Remote Sensing for Air Quality Applications', 'वायु गुणवत्ता अनुप्रयोगों के लिए उपग्रह रिमोट सेंसिंग का परिचय'],
    ],
  },
  {
    org: ['ISRO / IIRS', 'इसरो / आईआईआरएस'], icon: Globe, color: 'text-orange-500',
    courses: [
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
      ['NISAR', 'निसार'],
      ['Raman Spectroscopy for Earth and Planetary Science', 'पृथ्वी और ग्रह विज्ञान के लिए रमन स्पेक्ट्रोस्कोपी'],
      ['Remote Sensing and In-situ Observations of the Moon', 'चंद्रमा का रिमोट सेंसिंग और प्रत्यक्ष स्थल-आधारित अवलोकन'],
      ['Space Technology Applications in Sustaining Himalayan Ecology', 'हिमालयी पारिस्थितिकी के संरक्षण में अंतरिक्ष प्रौद्योगिकी के अनुप्रयोग'],
    ],
  },
  {
    org: ['Android App Development', 'एंड्रॉइड ऐप डेवलपमेंट'], icon: Smartphone, color: 'text-green-500',
    courses: [
      ['Android App Development', 'एंड्रॉइड ऐप डेवलपमेंट'],
      ['Android App Development with AI', 'एआई के साथ एंड्रॉइड ऐप डेवलपमेंट'],
    ],
  },
  {
    org: ['AI / AI Training', 'एआई / एआई प्रशिक्षण'], icon: BrainCircuit, color: 'text-purple-500',
    courses: [
      ['YUVA AI for ALL', 'सभी के लिए युवा एआई'],
      ['YUVA Artificial Intelligence (AI)', 'युवा आर्टिफिशियल इंटेलिजेंस (एआई)'],
    ],
  },
  {
    org: ['Other', 'अन्य'], icon: Award, color: 'text-pink-500',
    courses: [
      ['Operating Systems Basics', 'ऑपरेटिंग सिस्टम बेसिक्स'],
      ['Visit Bharat Online Pledge', 'विजिट भारत ऑनलाइन प्रतिज्ञा'],
      ['TATA Crucible Campus Quiz 2025', 'टाटा क्रूसिबल कैंपस क्विज़ 2025'],
      ["Puzzler's Pursuit", 'पज़लर्स परस्यूट'],
    ],
  },
];

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, inLanguage: ['en', 'hi'],
      name: 'Ishan Mall — Android Developer, Software Engineer & 3D Web Portfolio',
      description: 'Official portfolio of Ishan Mall featuring published Android apps, 3D WebGL/React websites, 3D web games, Chrome extensions, and NASA/ISRO certifications.',
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Ishan Mall', url: SITE_URL,
      image: `${SITE_URL}${PROFILE_IMG}`, email: 'mailto:ishanmall789@gmail.com',
      jobTitle: 'Android Developer & Software Engineer',
      address: { '@type': 'PostalAddress', addressLocality: 'Gorakhpur', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' },
      alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU) — B.Tech CSE (2024–2027)' }],
      sameAs: [
        'https://play.google.com/store/apps/dev?id=4926136840256493221',
        'https://github.com/ishanmall',
        'https://www.linkedin.com/in/ishan-mall-4b20ab296/',
        'https://www.youtube.com/@ishanmall9527',
        'https://www.credly.com/users/ishan-mall/',
      ],
      hasCredential: TRAINING.flatMap((g) => g.courses.map(([c]) => ({
        '@type': 'EducationalOccupationalCredential', name: `${g.org[0]} — ${c}`, credentialCategory: 'certificate',
      }))),
    },
    {
      '@type': 'ItemList', '@id': `${SITE_URL}/#projects`, name: 'Ishan Mall Projects',
      itemListElement: [
        ...PROJECTS.map(([name, cat, , , url], i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': cat === 'Android' ? 'MobileApplication' : cat === 'Extensions' ? 'SoftwareApplication' : 'WebApplication',
            name, description: name, url, author: { '@id': `${SITE_URL}/#person` },
          },
        })),
        ...WIP_PROJECTS.map(([name, tag, url], i) => ({
          '@type': 'ListItem', position: PROJECTS.length + i + 1,
          item: { '@type': 'SoftwareSourceCode', name, description: tag, codeRepository: url, author: { '@id': `${SITE_URL}/#person` } },
        })),
      ],
    },
  ],
};

const SEOHead = ({ lang = 'en' }) => {
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    const title = lang === 'hi'
      ? 'ईशान मल्ल (Ishan Mall) — एंड्रॉइड डेवलपर, सॉफ्टवेयर इंजीनियर, ऐप्स, वेबसाइट्स व प्रमाणपत्र'
      : 'Ishan Mall — Android Developer, Software Engineer | Apps, 3D Websites & Certifications';
    const desc = 'Official portfolio of Ishan Mall (B.Tech CSE, AKTU, Gorakhpur). Published Android apps, 3D WebGL/React websites, 3D web games, Chrome extensions, and NASA/ISRO certifications.';
    document.title = title;
    const setMeta = (a, k, c) => {
      let el = document.head.querySelector(`meta[${a}="${k}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(a, k); document.head.appendChild(el); }
      el.setAttribute('content', c);
    };
    [['name', 'description', desc], ['name', 'author', 'Ishan Mall'], ['name', 'robots', 'index, follow'],
      ['property', 'og:type', 'profile'], ['property', 'og:url', SITE_URL], ['property', 'og:title', title],
      ['property', 'og:description', desc], ['property', 'og:image', `${SITE_URL}${PROFILE_IMG}`],
      ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', title],
      ['name', 'twitter:description', desc], ['name', 'twitter:image', `${SITE_URL}${PROFILE_IMG}`],
    ].forEach(([a, k, c]) => setMeta(a, k, c));
    let link = document.head.querySelector('link[rel="canonical"]') || Object.assign(document.createElement('link'), { rel: 'canonical' });
    link.href = `${SITE_URL}/`;
    if (!link.parentNode) document.head.appendChild(link);
    let s = document.getElementById('ishan-mall-jsonld') || Object.assign(document.createElement('script'), { id: 'ishan-mall-jsonld', type: 'application/ld+json' });
    s.textContent = JSON.stringify(STRUCTURED_DATA);
    if (!s.parentNode) document.head.appendChild(s);
  }, [lang]);
  return null;
};

let audioCtx = null;
const playUISound = () => {
  if (typeof window === 'undefined') return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.05);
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

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const ROAD_HALF = 3.8;
const SIDEWALK_OUTER = 6.8;
const DECK_Y = 0;
const GROUND_Y = -0.08;
const SCROLL_T_START = 0.24;
const SCROLL_T_END = 0.74;
const scrollToT = (s) => SCROLL_T_START + THREE.MathUtils.clamp(s, 0, 1) * (SCROLL_T_END - SCROLL_T_START);

const trackCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 96),
  new THREE.Vector3(0, 0, 52),
  new THREE.Vector3(0, 0, 12),
  new THREE.Vector3(10, 0, -24),
  new THREE.Vector3(6, 0, -60),
  new THREE.Vector3(-10, 0, -96),
  new THREE.Vector3(-12, 0, -132),
  new THREE.Vector3(7, 0, -168),
  new THREE.Vector3(0, 0, -206),
  new THREE.Vector3(-5, 0, -248),
  new THREE.Vector3(-2, 0, -294),
], false, 'centripetal', 0.5);

const TRACK_SAMPLES = Array.from({ length: 240 }, (_, i) => trackCurve.getPointAt(i / 239));
const minTrackDistXZ = (x, z) => {
  let best = Infinity;
  for (let i = 0; i < TRACK_SAMPLES.length; i++) {
    const dx = x - TRACK_SAMPLES[i].x, dz = z - TRACK_SAMPLES[i].z;
    const d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
};

const getTrackFrame = (rawT, out = null) => {
  const t = THREE.MathUtils.clamp(rawT, 0, 1);
  const point = trackCurve.getPointAt(t);
  const tangent = trackCurve.getTangentAt(t).normalize();
  const right = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  if (out) { out.point.copy(point); out.tangent.copy(tangent); out.right.copy(right); return out; }
  return { point, tangent, right };
};

const buildRibbonGeo = (segs, lOff, rOff, y, uMax, vMax) => {
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const { point, right } = getTrackFrame(t);
    pos.push(point.x + right.x * lOff, y, point.z + right.z * lOff, point.x + right.x * rOff, y, point.z + right.z * rOff);
    uvs.push(0, t * vMax, uMax, t * vMax);
    if (i < segs) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const buildSidewalkGeo = (segs, side) => {
  const pos = [], uvs = [], idx = [];
  const inner = side * ROAD_HALF, outer = side * SIDEWALK_OUTER;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const { point, right } = getTrackFrame(t);
    const xIn = point.x + right.x * inner, zIn = point.z + right.z * inner;
    const xOut = point.x + right.x * outer, zOut = point.z + right.z * outer;
    pos.push(xIn, GROUND_Y, zIn, xIn, DECK_Y + 0.16, zIn, xOut, DECK_Y + 0.16, zOut, xOut, GROUND_Y, zOut);
    uvs.push(0, t * 92, 0.15, t * 92, 1, t * 92, 1.15, t * 92);
    if (i < segs) {
      const a = i * 4, b = a + 4;
      for (let k = 0; k < 3; k++) {
        if (side > 0) idx.push(a + k, a + k + 1, b + k + 1, a + k, b + k + 1, b + k);
        else idx.push(a + k, b + k + 1, a + k + 1, a + k, b + k, b + k + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const makeAsphaltFallbackTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#364050';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const v = 42 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 92);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeFacadeFallbackTex = (hue, warm) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = warm ? '#d6d3ce' : '#cbd5e1';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 18; y < 492; y += 34) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, y - 4, 256, 3);
    for (let x = 14; x < 242; x += 38) {
      ctx.fillStyle = `hsl(${hue}, 38%, ${32 + ((x * y) % 18)}%)`;
      ctx.fillRect(x, y, 26, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 2, y + 2, 22, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const SkyDome = () => {
  const domeRef = useRef(null);
  const { camera } = useThree();
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color('#7dd3fc') },
      midColor: { value: new THREE.Color('#bae6fd') },
      horizonColor: { value: new THREE.Color('#e6f0fa') },
    },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 topColor; uniform vec3 midColor; uniform vec3 horizonColor;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.24, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  }), []);

  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => { if (domeRef.current) domeRef.current.position.copy(camera.position); });

  return (
    <mesh ref={domeRef} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[122, 24, 16]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};

const CityRoadMesh = ({ maps, isMobile }) => {
  const dashRef = useRef(null), poleRef = useRef(null), armRef = useRef(null), headRef = useRef(null);
  const fallbackRoad = useMemo(() => (maps?.road?.map ? null : makeAsphaltFallbackTex()), [maps]);

  const assets = useMemo(() => {
    const segs = isMobile ? 160 : 260;
    const roadGeo = buildRibbonGeo(segs, -ROAD_HALF, ROAD_HALF, DECK_Y + 0.01, 2, 92);
    const leftEdgeGeo = buildRibbonGeo(segs, -ROAD_HALF + 0.14, -ROAD_HALF + 0.28, DECK_Y + 0.025, 1, 1);
    const rightEdgeGeo = buildRibbonGeo(segs, ROAD_HALF - 0.28, ROAD_HALF - 0.14, DECK_Y + 0.025, 1, 1);
    const leftWalkGeo = buildSidewalkGeo(segs, -1);
    const rightWalkGeo = buildSidewalkGeo(segs, 1);

    const dashes = [], poles = [], arms = [], heads = [];
    const basis = new THREE.Matrix4(), negT = new THREE.Vector3(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);

    const dashCount = isMobile ? 76 : 124;
    for (let i = 0; i < dashCount; i++) {
      const { point, tangent, right } = getTrackFrame((i + 0.5) / dashCount);
      negT.copy(tangent).negate();
      dashes.push(basis.clone().makeBasis(right, WORLD_UP, negT).setPosition(point.x, DECK_Y + 0.03, point.z));
    }

    const lampStops = isMobile ? 20 : 34;
    for (let i = 1; i < lampStops; i++) {
      const { point, tangent, right } = getTrackFrame(i / lampStops);
      q.setFromAxisAngle(WORLD_UP, Math.atan2(tangent.x, tangent.z));
      for (const side of [-1, 1]) {
        const bx = point.x + right.x * side * (ROAD_HALF + 0.55);
        const bz = point.z + right.z * side * (ROAD_HALF + 0.55);
        poles.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 2.7, bz), q, one));
        arms.push(new THREE.Matrix4().compose(new THREE.Vector3(bx - right.x * side * 0.65, DECK_Y + 5.15, bz - right.z * side * 0.65), q, one));
        heads.push(new THREE.Matrix4().compose(new THREE.Vector3(bx - right.x * side * 1.15, DECK_Y + 5.05, bz - right.z * side * 1.15), q, one));
      }
    }
    return { roadGeo, leftEdgeGeo, rightEdgeGeo, leftWalkGeo, rightWalkGeo, dashes, poles, arms, heads };
  }, [isMobile]);

  useEffect(() => {
    const apply = (ref, list) => {
      if (!ref.current) return;
      list.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(dashRef, assets.dashes);
    apply(poleRef, assets.poles);
    apply(armRef, assets.arms);
    apply(headRef, assets.heads);
  }, [assets]);

  useEffect(() => () => {
    [assets.roadGeo, assets.leftEdgeGeo, assets.rightEdgeGeo, assets.leftWalkGeo, assets.rightWalkGeo].forEach((g) => g.dispose());
    fallbackRoad?.dispose();
  }, [assets, fallbackRoad]);

  return (
    <group>
      <mesh position={[0, GROUND_Y, -100]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[520, 560]} />
        <meshStandardMaterial color={maps?.ground?.map ? '#cbd5e1' : '#dbe3ec'} map={maps?.ground?.map || null} normalMap={maps?.ground?.normalMap || null} normalScale={new THREE.Vector2(0.35, 0.35)} roughness={0.92} />
      </mesh>
      <mesh geometry={assets.roadGeo}>
        <meshStandardMaterial color={maps?.road?.map ? '#9aa6b8' : '#ffffff'} map={maps?.road?.map || fallbackRoad} normalMap={maps?.road?.normalMap || null} normalScale={new THREE.Vector2(0.55, 0.55)} roughnessMap={maps?.road?.roughnessMap || null} roughness={0.68} metalness={0.12} />
      </mesh>
      <mesh geometry={assets.leftEdgeGeo}><meshBasicMaterial color="#f8fafc" /></mesh>
      <mesh geometry={assets.rightEdgeGeo}><meshBasicMaterial color="#f8fafc" /></mesh>
      <mesh geometry={assets.leftWalkGeo}><meshStandardMaterial color="#d9e0e8" map={maps?.sidewalk?.map || null} roughness={0.88} /></mesh>
      <mesh geometry={assets.rightWalkGeo}><meshStandardMaterial color="#d9e0e8" map={maps?.sidewalk?.map || null} roughness={0.88} /></mesh>

      <instancedMesh ref={dashRef} args={[null, null, assets.dashes.length]} frustumCulled={false}>
        <boxGeometry args={[0.16, 0.02, 1.55]} />
        <meshBasicMaterial color="#fef08a" />
      </instancedMesh>
      <instancedMesh ref={poleRef} args={[null, null, assets.poles.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.06, 0.09, 5.1, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[null, null, assets.arms.length]} frustumCulled={false}>
        <boxGeometry args={[1.35, 0.08, 0.08]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[null, null, assets.heads.length]} frustumCulled={false}>
        <boxGeometry args={[0.55, 0.12, 0.24]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={1.6} toneMapped={false} />
      </instancedMesh>
    </group>
  );
};

const TexturedCityRoad = ({ isMobile }) => {
  const { scene } = useGLTF(MODELS.road);
  const maps = useMemo(() => {
    let mat = null;
    scene.traverse((c) => { if (c.isMesh && c.material && !mat) mat = c.material; });
    if (!mat) return null;
    const prep = (tex, rx, ry, isColor = false) => {
      if (!tex) return null;
      const t = tex.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = isMobile ? 2 : 4;
      if (isColor) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    return {
      road: { map: prep(mat.map, 1.8, 92, true), normalMap: prep(mat.normalMap, 1.8, 92), roughnessMap: prep(mat.roughnessMap, 1.8, 92) },
      sidewalk: { map: prep(mat.map, 0.8, 92, true) },
      ground: { map: prep(mat.map, 84, 90, true), normalMap: prep(mat.normalMap, 84, 90) },
    };
  }, [scene, isMobile]);

  useEffect(() => () => { if (maps) Object.values(maps).forEach((g) => Object.values(g).forEach((t) => t?.dispose())); }, [maps]);
  return <CityRoadMesh maps={maps} isMobile={isMobile} />;
};

const CityBuildingsMesh = ({ facadeMaps, isMobile }) => {
  const towerARef = useRef(null), towerBRef = useRef(null), podiumRef = useRef(null), roofRef = useRef(null);
  const fallbackMats = useMemo(() => ({
    a: facadeMaps?.[0] ? null : makeFacadeFallbackTex(210, false),
    b: facadeMaps?.[1] ? null : makeFacadeFallbackTex(200, true),
  }), [facadeMaps]);

  const { listA, listB, podiums, roofs } = useMemo(() => {
    const listA = [], listB = [], podiums = [], roofs = [], placed = [];
    const rows = isMobile
      ? [{ dist: 12.2, count: 40, minH: 10, maxH: 22 }]
      : [{ dist: 12.0, count: 52, minH: 10, maxH: 24 }, { dist: 21.5, count: 34, minH: 18, maxH: 36 }];

    let seed = 42;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const q = new THREE.Quaternion();

    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.count; i++) {
        const t = 0.01 + (i / Math.max(1, row.count - 1)) * 0.98;
        const { point, tangent, right } = getTrackFrame(t);
        for (const side of [-1, 1]) {
          const w = 4.8 + rand() * 3.4;
          const d = 4.8 + rand() * 3.0;
          const h = row.minH + rand() * (row.maxH - row.minH);
          const lat = row.dist + (rand() - 0.5) * 1.6;
          const x = point.x + right.x * side * lat;
          const z = point.z + right.z * side * lat;
          if (minTrackDistXZ(x, z) < SIDEWALK_OUTER + Math.max(w, d) * 0.56) continue;
          if (placed.some(([px, pz, pr]) => (px - x) ** 2 + (pz - z) ** 2 < (pr + Math.max(w, d) * 0.55) ** 2)) continue;

          q.setFromAxisAngle(WORLD_UP, Math.atan2(tangent.x, tangent.z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2));
          const bodyMat = new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + h / 2, z), q, new THREE.Vector3(w, h, d));
          if ((i + rIdx + (side > 0 ? 1 : 0)) % 2 === 0) listA.push(bodyMat);
          else listB.push(bodyMat);

          podiums.push(new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + 1.4, z), q, new THREE.Vector3(w + 0.35, 2.8, d + 0.35)));
          roofs.push(new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + h + 0.45, z), q, new THREE.Vector3(w * 0.72, 0.9, d * 0.72)));
          placed.push([x, z, Math.max(w, d) * 0.55]);
        }
      }
    });
    return { listA, listB, podiums, roofs };
  }, [isMobile]);

  useEffect(() => {
    const apply = (ref, arr) => {
      if (!ref.current) return;
      arr.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(towerARef, listA); apply(towerBRef, listB); apply(podiumRef, podiums); apply(roofRef, roofs);
  }, [listA, listB, podiums, roofs]);

  useEffect(() => () => { fallbackMats.a?.dispose(); fallbackMats.b?.dispose(); }, [fallbackMats]);

  return (
    <group>
      {listA.length > 0 && (
        <instancedMesh ref={towerARef} args={[null, null, listA.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#f1f5f9" map={facadeMaps?.[0] || fallbackMats.a} roughness={0.62} metalness={0.18} />
        </instancedMesh>
      )}
      {listB.length > 0 && (
        <instancedMesh ref={towerBRef} args={[null, null, listB.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#f8fafc" map={facadeMaps?.[1] || facadeMaps?.[0] || fallbackMats.b} roughness={0.68} metalness={0.14} />
        </instancedMesh>
      )}
      {podiums.length > 0 && (
        <instancedMesh ref={podiumRef} args={[null, null, podiums.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.25} />
        </instancedMesh>
      )}
      {roofs.length > 0 && (
        <instancedMesh ref={roofRef} args={[null, null, roofs.length]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#64748b" map={facadeMaps?.[2] || null} roughness={0.75} metalness={0.2} />
        </instancedMesh>
      )}
    </group>
  );
};

const TexturedCityBuildings = ({ isMobile }) => {
  const { scene } = useGLTF(MODELS.buildings);
  const facadeMaps = useMemo(() => {
    const byName = {}, anyMaps = [];
    scene.traverse((c) => {
      if (c.isMesh && c.material?.map) {
        const name = c.material.name || '';
        if (!byName[name]) byName[name] = c.material.map;
        if (!anyMaps.includes(c.material.map)) anyMaps.push(c.material.map);
      }
    });
    const cloneTex = (tex, rx, ry) => {
      if (!tex) return null;
      const t = tex.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    const m1 = byName['Material.001'] || anyMaps[0] || null;
    const m2 = byName['Material.004'] || anyMaps[1] || m1;
    return [cloneTex(m1, 1, 2), cloneTex(m2, 1, 2), cloneTex(byName['Material.003'] || null, 1, 1)];
  }, [scene]);

  useEffect(() => () => facadeMaps.forEach((t) => t?.dispose()), [facadeMaps]);
  return <CityBuildingsMesh facadeMaps={facadeMaps} isMobile={isMobile} />;
};

const RoadsideTrees = ({ isMobile }) => {
  const { scene } = useGLTF(MODELS.tree);
  const trunkRef = useRef(null), leafRef = useRef(null), planterRef = useRef(null);

  const data = useMemo(() => {
    scene.updateWorldMatrix(true, true);
    const meshes = [];
    scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) meshes.push(o); });
    if (!meshes.length) return null;

    meshes.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    const trunkMesh = meshes[0];
    const leafMesh = meshes.find((m) => m !== trunkMesh) || null;
    const leafMat = leafMesh?.material ? leafMesh.material.clone() : null;
    if (leafMat) { leafMat.alphaTest = 0.25; leafMat.side = THREE.DoubleSide; leafMat.transparent = false; leafMat.needsUpdate = true; }

    const spots = [];
    const count = isMobile ? 28 : 50;
    let seed = 91;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    for (let i = 0; i < count; i++) {
      const t = 0.01 + (i / Math.max(1, count - 1)) * 0.98;
      const { point, right } = getTrackFrame(t);
      for (const side of [-1, 1]) {
        if (isMobile && (i + (side > 0 ? 1 : 0)) % 2 === 0) continue;
        const x = point.x + right.x * side * 5.75;
        const z = point.z + right.z * side * 5.75;
        if (minTrackDistXZ(x, z) < ROAD_HALF + 1.6) continue;
        if (spots.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < 42)) continue;
        spots.push({ x, z, scale: 0.28 + rand() * 0.08, rot: rand() * Math.PI * 2 });
      }
    }

    const trunkMats = [], leafMats = [], planterMats = [];
    const leavesPerTree = isMobile ? 14 : 24;
    const dummy = new THREE.Object3D(), treeWorld = new THREE.Matrix4(), q = new THREE.Quaternion();

    spots.forEach(({ x, z, scale, rot }) => {
      q.setFromAxisAngle(WORLD_UP, rot);
      treeWorld.compose(new THREE.Vector3(x, DECK_Y + 0.14, z), q, new THREE.Vector3(scale, scale, scale));
      trunkMats.push(treeWorld.clone().multiply(trunkMesh.matrixWorld));
      planterMats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, DECK_Y + 0.2, z), q, new THREE.Vector3(1.15, 0.14, 1.15)));

      if (leafMesh) {
        for (let k = 0; k < leavesPerTree; k++) {
          const theta = rand() * Math.PI * 2, phi = Math.acos(2 * rand() - 1), r = 1.6 + rand() * 3.8;
          dummy.position.set(Math.sin(phi) * Math.cos(theta) * r, 11.0 + Math.cos(phi) * 4.2, Math.sin(phi) * Math.sin(theta) * r);
          dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
          const ls = 1.0 + rand() * 0.85;
          dummy.scale.set(ls, ls, ls);
          dummy.updateMatrix();
          leafMats.push(treeWorld.clone().multiply(dummy.matrix));
        }
      }
    });

    return { trunkGeo: trunkMesh.geometry, trunkMat: trunkMesh.material, leafGeo: leafMesh?.geometry || null, leafMat, trunkMats, leafMats, planterMats };
  }, [scene, isMobile]);

  useEffect(() => {
    if (!data) return;
    const apply = (ref, list) => {
      if (!ref.current) return;
      list.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(trunkRef, data.trunkMats); apply(leafRef, data.leafMats); apply(planterRef, data.planterMats);
  }, [data]);

  useEffect(() => () => data?.leafMat?.dispose(), [data]);

  if (!data || !data.trunkMats.length) return null;

  return (
    <group>
      <instancedMesh ref={planterRef} args={[null, null, data.planterMats.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[data.trunkGeo, data.trunkMat, data.trunkMats.length]} frustumCulled={false} />
      {data.leafGeo && data.leafMats.length > 0 && (
        <instancedMesh ref={leafRef} args={[data.leafGeo, data.leafMat, data.leafMats.length]} frustumCulled={false} />
      )}
    </group>
  );
};

const CameraRig = ({ scrollYProgress, isMobile, reducedMotion }) => {
  const { camera } = useThree();
  const offset = useRef(new THREE.Vector3(-2.4, 2.7, 8.6));
  const lookAt = useRef(new THREE.Vector3());
  const pos = useRef(new THREE.Vector3());
  const targetOff = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const ahead = useRef(new THREE.Vector3());

  useFrame(() => {
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1);
    const t = scrollToT(s);
    trackCurve.getPointAt(t, pos.current);

    if (s < 0.3) targetOff.current.set(isMobile ? -2.2 : -2.6, isMobile ? 2.9 : 2.5, isMobile ? 9.2 : 8.4);
    else if (s < 0.65) targetOff.current.set(isMobile ? 2.0 : 2.5, 2.9, 8.4);
    else targetOff.current.set(0, isMobile ? 3.2 : 2.8, isMobile ? 10.0 : 9.2);

    const k = reducedMotion ? 0.35 : 0.06;
    offset.current.lerp(targetOff.current, reducedMotion ? 0.35 : 0.045);
    targetPos.current.copy(pos.current).add(offset.current);
    camera.position.lerp(targetPos.current, k);

    trackCurve.getPointAt(Math.min(1, t + 0.085), ahead.current);
    ahead.current.y += 1.25;
    if (!lookAt.current.lengthSq()) lookAt.current.copy(ahead.current);
    lookAt.current.lerp(ahead.current, k);
    camera.lookAt(lookAt.current);
  });
  return null;
};

const RacingCar = ({ scrollYProgress, isMobile, reducedMotion }) => {
  const carGroup = useRef(null), wheelsRef = useRef([]), brakeMatsRef = useRef([]);
  const targetPos = useRef(new THREE.Vector3());
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const phys = useRef({ last: 0, speed: 0, dir: 0, reversing: false, yaw: 0, brakeGlow: 3.5 });
  const { scene: carScene } = useGLTF(MODELS.car);

  const yOffset = useMemo(() => {
    carScene.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(carScene);
    return Number.isFinite(box.min.y) ? DECK_Y + 0.03 - box.min.y : 0.03;
  }, [carScene]);

  useEffect(() => {
    phys.current.last = scrollYProgress.get();
    const { tangent } = getTrackFrame(scrollToT(phys.current.last));
    phys.current.yaw = Math.atan2(-tangent.x, -tangent.z);

    const brakes = [];
    carScene.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const n = (c.material.name || '').toLowerCase();
      if (n.includes('headlight') || n.includes('run_light')) {
        c.material.toneMapped = false;
        c.material.emissiveIntensity = isMobile ? 2.2 : 3.8;
      } else if (n.includes('tail_light') || n.includes('break_light') || n.includes('red_light')) {
        c.material.toneMapped = false;
        c.material.emissiveIntensity = 3.5;
        brakes.push(c.material);
      } else if (n.startsWith('rim.')) {
        c.material.metalness = 0.78;
        c.material.roughness = 0.24;
      }
    });
    brakeMatsRef.current = brakes;
    wheelsRef.current = ['tire 1', 'tire 2', 'tire 3', 'tire 4'].map((n) => carScene.getObjectByName(n)).filter(Boolean);
  }, [carScene, isMobile, scrollYProgress]);

  useFrame((_, delta) => {
    if (!carGroup.current) return;
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1);
    const dt = Math.min(Math.max(delta, 1e-4), 0.1);
    const p = phys.current;
    const ds = s - p.last;
    p.last = s;

    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds;
    if (p.dir > 0.002) p.reversing = false;
    else if (p.dir < -0.002) p.reversing = true;

    p.speed = THREE.MathUtils.lerp(p.speed, Math.abs(ds / dt) * 0.01, 0.15);

    const f = getTrackFrame(scrollToT(s), frameRef.current);
    targetPos.current.copy(f.point);
    carGroup.current.position.lerp(targetPos.current, reducedMotion ? 0.4 : 0.18);

    const targetYaw = p.reversing
      ? Math.atan2(f.tangent.x, f.tangent.z)
      : Math.atan2(-f.tangent.x, -f.tangent.z);
    const yawDiff = Math.atan2(Math.sin(targetYaw - p.yaw), Math.cos(targetYaw - p.yaw));
    p.yaw += yawDiff * (reducedMotion ? 0.5 : 1 - Math.exp(-dt * 7));
    carGroup.current.rotation.set(0, p.yaw, 0);

    const targetBrake = p.reversing || p.speed < 0.0025 ? (isMobile ? 3.5 : 6.0) : 1.6;
    p.brakeGlow = THREE.MathUtils.lerp(p.brakeGlow, targetBrake, 1 - Math.exp(-dt * 8));
    for (let i = 0; i < brakeMatsRef.current.length; i++) {
      brakeMatsRef.current[i].emissiveIntensity = p.brakeGlow;
    }

    if (!reducedMotion && p.speed > 1e-4) {
      wheelsRef.current.forEach((w) => w.rotateX(-p.speed * 140));
    }
  });

  return (
    <group ref={carGroup}>
      <primitive object={carScene} scale={isMobile ? 0.9 : 1} position={[0, yOffset, 0]} />
      <mesh position={[0, DECK_Y + 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.3, 4.7]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.38} depthWrite={false} />
      </mesh>
    </group>
  );
};

Object.values(MODELS).forEach((p) => useGLTF.preload(p));

const LoaderOverlay = () => {
  const { progress, active } = useProgress();
  const { t } = useContext(TranslationContext);
  return (
    <AnimatePresence>
      {active && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} role="status" aria-live="polite" className="fixed right-4 top-20 z-40 pointer-events-none flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 shadow-md">
          <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-xs font-mono font-bold text-slate-600">{t('Loading 3D', '3D लोड हो रहा है')} {Math.round(progress)}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

class SceneErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.warn('3D fallback:', err?.message || err); }
  render() { return this.state.hasError ? (this.props.fallback ?? null) : this.props.children; }
}

const Global3DScene = ({ scrollYProgress, isMobile, reducedMotion }) => (
  <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 bg-[#e6f0fa]">
    <Canvas dpr={isMobile ? 1 : [1, 1.25]} camera={{ fov: isMobile ? 56 : 48, near: 0.3, far: 145 }} gl={{ alpha: false, antialias: !isMobile, powerPreference: 'high-performance' }} onCreated={({ gl }) => gl.setClearColor('#e6f0fa')}>
      <CameraRig scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
      <SkyDome />
      <hemisphereLight args={['#e0f2fe', '#cbd5e1', 1.15]} />
      <directionalLight position={[28, 42, 22]} intensity={1.75} color="#fffcf0" />
      <directionalLight position={[-20, 18, -24]} intensity={0.65} color="#bae6fd" />
      <fog attach="fog" args={['#e6f0fa', 34, isMobile ? 88 : 114]} />

      <SceneErrorBoundary fallback={<CityRoadMesh maps={null} isMobile={isMobile} />}>
        <Suspense fallback={<CityRoadMesh maps={null} isMobile={isMobile} />}>
          <TexturedCityRoad isMobile={isMobile} />
        </Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} />}>
        <Suspense fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} />}>
          <TexturedCityBuildings isMobile={isMobile} />
        </Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary>
        <Suspense fallback={null}><RoadsideTrees isMobile={isMobile} /></Suspense>
      </SceneErrorBoundary>

      <SceneErrorBoundary>
        <Suspense fallback={null}><RacingCar scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} /></Suspense>
      </SceneErrorBoundary>
    </Canvas>
  </div>
);

const Nav = ({ voiceEnabled, setVoiceEnabled, lang, setLang, scrollYProgress }) => {
  const { t } = useContext(TranslationContext);
  const [isOpen, setIsOpen] = useState(false);
  const links = [
    ['Experience', 'अनुभव', '#experience'], ['Projects', 'प्रोजेक्ट्स', '#projects'],
    ['Lab', 'प्रयोगशाला', '#lab'], ['Certifications', 'प्रमाणपत्र', '#training'], ['Contact', 'संपर्क', '#contact'],
  ];
  const toggleVoice = () => { playUISound(); setVoiceEnabled(!voiceEnabled); window.speechSynthesis?.cancel(); };
  const toggleLang = () => { playUISound(); setLang(lang === 'en' ? 'hi' : 'en'); window.speechSynthesis?.cancel(); };

  return (
    <header>
      <nav aria-label="Primary Navigation" className="fixed top-0 left-0 right-0 z-50 p-4 md:px-8 md:py-4 flex justify-between items-center backdrop-blur-md border-b bg-white/90 border-slate-200/80 shadow-sm">
        <a href="#" onClick={playUISound} className="flex items-center gap-2 tts-card">
          <Text3D depth={3} className="text-xl md:text-2xl font-black tracking-tighter" gradient="from-cyan-400 via-pink-500 to-blue-600">ISHAN</Text3D>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-600 border border-pink-500/20">PORTFOLIO 3D</span>
        </a>
        <ul className="hidden md:flex gap-7 text-sm font-bold text-slate-800">
          {links.map(([en, hi, href]) => (
            <li key={en}><a href={href} onClick={playUISound} className="hover:text-pink-500 transition-colors tts-card">{lang === 'hi' ? hi : en}</a></li>
          ))}
        </ul>
        <div className="hidden md:flex items-center gap-2.5">
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><Languages size={15} className="text-blue-500" />{lang === 'en' ? 'हिंदी' : 'ENG'}</button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">{voiceEnabled ? <Volume2 size={15} className="text-pink-500 animate-pulse" /> : <VolumeX size={15} />}{voiceEnabled ? t('Voice ON', 'आवाज़ चालू') : t('Voice OFF', 'आवाज़ बंद')}</button>
          <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md"><Play size={13} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}</a>
        </div>
        <div className="md:hidden flex items-center gap-2">
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts p-2 bg-slate-100 rounded-full"><Languages size={18} className="text-blue-500" /></button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts p-2 bg-slate-100 rounded-full">{voiceEnabled ? <Volume2 size={18} className="text-pink-500" /> : <VolumeX size={18} />}</button>
          <button aria-label="Toggle menu" onClick={() => { playUISound(); setIsOpen(!isOpen); }} className="p-2 text-slate-800 no-tts">{isOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
        <motion.div style={{ scaleX: scrollYProgress }} className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-cyan-400 via-pink-500 to-blue-600 pointer-events-none" />
      </nav>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="fixed inset-0 z-40 bg-white/95 pt-24 px-6 flex flex-col gap-5 md:hidden">
            {links.map(([en, hi, href]) => (
              <a key={en} href={href} onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card text-3xl font-black text-slate-800 hover:text-pink-500 border-b border-slate-100 pb-4">{lang === 'hi' ? hi : en}</a>
            ))}
            <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card mt-2 inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md">
              <Play size={15} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Hero = ({ rotateX, rotateY, isMobile }) => {
  const { t } = useContext(TranslationContext);
  return (
    <section aria-label="Hero" className="h-[100svh] flex flex-col justify-center p-6 md:p-10 relative z-10 perspective-[1200px] pointer-events-none">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY }} className="w-full max-w-7xl mx-auto pointer-events-auto mt-16 md:mt-20 will-change-transform">
        <h1 className="tts-card text-[14vw] md:text-[8.6vw] leading-[0.88] tracking-tighter uppercase font-black flex flex-col items-start select-none cursor-pointer drop-shadow-[0_4px_18px_rgba(255,255,255,0.85)]">
          <span className="sr-only">Ishan Mall — </span>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor="#ffffff" color="text-slate-900">{t('ANDROID', 'एंड्रॉइड')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor="#e9d5ff" gradient="from-pink-500 via-purple-500 to-indigo-600">{t('DEVELOPER', 'डेवलपर')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor="#cffafe" gradient="from-cyan-400 via-blue-500 to-pink-500">{t('ENGINEER', 'इंजीनियर')}</Text3D>
        </h1>
      </motion.div>
    </section>
  );
};

const Statistics = () => {
  const { t } = useContext(TranslationContext);
  const stats = [
    [t('Projects', 'प्रोजेक्ट्स'), '29+'], [t('Web Platforms', 'वेब प्लेटफॉर्म'), '21+'],
    [t('Technologies', 'तकनीकें'), '20+'], [t('Credentials', 'प्रमाणपत्र'), '20+'], [t('Features', 'विशेषताएं'), '100+'],
  ];
  return (
    <section aria-label="Statistics" className="py-10 md:py-16 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-5">
        {stats.map(([label, value], i) => (
          <div key={i} onClick={playUISound} className="tts-card p-4 rounded-2xl border bg-white/95 backdrop-blur-md border-slate-200/80 shadow-md text-center cursor-pointer">
            <Text3D depth={2} className="text-3xl font-black mb-1" gradient="from-pink-500 to-blue-500" shadowColor="#e2e8f0">{value}</Text3D>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{label}</span>
          </div>
        ))}
      </div>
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
        <div className="lg:col-span-8 lg:pl-4">
          <article onClick={playUISound} className="tts-card p-6 md:p-8 rounded-3xl border shadow-xl bg-white/95 backdrop-blur-md border-slate-200/80 text-slate-800 cursor-pointer">
            <Text3D as="h2" id="heading-experience" depth={3} className="text-2xl font-black mb-3" gradient="from-slate-900 via-blue-900 to-slate-800" shadowColor="#93c5fd">{t('Professional Summary', 'व्यावसायिक सारांश')}</Text3D>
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
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('ALL');
  const filters = [
    ['ALL', t('ALL', 'सभी')], ['Websites', t('Websites', 'वेबसाइटें')], ['Website Games', t('Website Games', 'वेबसाइट गेम्स')],
    ['Android', t('Android', 'एंड्रॉइड')], ['Extensions', t('Extensions', 'एक्सटेंशन')],
  ];
  const items = useMemo(() => PROJECTS.filter(([title, category]) =>
    (cat === 'ALL' || category === cat) && `${title} ${category}`.toLowerCase().includes(search.toLowerCase())
  ), [cat, search]);

  return (
    <section id="projects" aria-labelledby="heading-projects" className="py-12 md:py-16 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto">
        <div className="mb-5 inline-block bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-md">
          <Text3D as="h2" id="heading-projects" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t('Projects', 'प्रोजेक्ट्स')}</Text3D>
          <p className="tts-card mt-1 text-xs md:text-sm font-bold text-slate-600">{t('Explore projects, applications, games, and extensions.', 'प्रोजेक्ट्स, एप्लिकेशन, गेम्स और एक्सटेंशन का अन्वेषण करें।')}</p>
        </div>

        <div className="relative max-w-2xl mb-4 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500" size={18} />
          <input type="text" aria-label="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search projects...', 'प्रोजेक्ट्स खोजें...')} className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white/95 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 shadow-md" />
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {filters.map(([key, label]) => (
            <button key={key} onClick={() => { playUISound(); setCat(key); }} className={`tts-card px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all shadow-sm ${cat === key ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-transparent shadow-md' : 'bg-white/95 text-slate-700 hover:bg-white border-slate-200'}`}>
              {key === 'ALL' && <Filter size={13} />}{label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {items.length ? items.map(([title, category, iconName, iconColor, url]) => {
            const Icon = ICONS[iconName] || Globe;
            return (
              <a key={title} href={url} target="_blank" rel="noopener noreferrer" title={title} onClick={playUISound} className="tts-card flex items-center justify-between gap-2.5 p-3.5 rounded-2xl border shadow-md bg-white/95 hover:bg-white hover:-translate-y-0.5 transition-all border-slate-200/80 group">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 shrink-0"><Icon size={18} className={iconColor} /></div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 truncate leading-tight">{title}</h3>
                  </div>
                </div>
                <ArrowUpRight className="shrink-0 text-slate-400 group-hover:text-pink-500 transition-colors" size={17} />
              </a>
            );
          }) : (
            <div className="col-span-full py-10 text-center bg-white/95 rounded-2xl border border-slate-200 text-slate-600 font-bold">{t('No results found', 'कोई परिणाम नहीं मिला')}</div>
          )}
        </div>
      </div>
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
          <div>
            <h2 id="heading-lab" className="text-2xl md:text-3xl font-black text-slate-900">{t('In The Lab', 'प्रयोगशाला में')}</h2>
            <p className="text-xs font-bold text-[#d97706]">{t('Work in Progress', 'प्रगतिरत कार्य')}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {groups.map(({ label, icon: Icon, color, items }) => (
            <div key={label} className="space-y-2.5">
              <h3 className="tts-card inline-flex items-center gap-2 text-sm font-black text-slate-800 bg-white/95 px-3.5 py-1.5 rounded-xl border border-slate-200/80 shadow-sm"><Icon size={16} className={color} />{label}</h3>
              {items.map(([title, , url]) => (
                <a key={title} href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center justify-between p-4 rounded-2xl border shadow-md bg-white/95 border-slate-200/80 hover:bg-white group">
                  <span className="block text-sm md:text-base font-black text-slate-900">{title}</span>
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
          <Text3D as="h2" id="heading-training" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t('Training & Certifications', 'प्रशिक्षण और प्रमाणपत्र')}</Text3D>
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

const SHLOKA_AUDIO = '/shloka.mpeg';

const ShlokaSection = ({ voiceEnabled }) => {
  const { lang, t } = useContext(TranslationContext);
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState(SHLOKA_AUDIO);
  const [audioName, setAudioName] = useState('shloka.mpeg');

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audioRef.current = audio;
    const onEnded = () => setIsPlaying(false);
    const onStop = () => {
      audio.pause();
      setIsPlaying(false);
    };
    audio.addEventListener('ended', onEnded);
    window.addEventListener('stop-shloka', onStop);
    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      window.removeEventListener('stop-shloka', onStop);
    };
  }, [audioSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (voiceEnabled) {
      window.speechSynthesis?.cancel();
      audio.currentTime = 0;
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [voiceEnabled, audioSrc]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    window.speechSynthesis?.cancel();
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setAudioSrc(url);
    setAudioName(file.name);
    setIsPlaying(false);
  };

  return (
    <section aria-label="Bhagavad Gita Shloka" className="py-6 md:py-10 px-6 md:px-10 relative z-10 pointer-events-none">
      <div className="max-w-4xl mx-auto pointer-events-auto">
        <div
          onClick={toggleAudio}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleAudio()}
          className="no-tts p-6 md:p-8 rounded-3xl border border-amber-300/80 bg-white/95 backdrop-blur-md shadow-xl hover:bg-white transition-all cursor-pointer text-center space-y-4 group"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/10 text-amber-700 border border-amber-400/30">
              <BookOpen className="text-amber-600" size={14} />
              {t('Shrimad Bhagavad Gita • 4.7–4.8', 'श्रीमद्भगवद्गीता • ४.७–४.८')}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                title={t('Upload MPEG Audio', 'MPEG ऑडियो अपलोड करें')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
              >
                <Upload size={13} />
                <span className="hidden sm:inline max-w-[110px] truncate">{audioName}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".mpeg,.mpg,.mp3,audio/mpeg,audio/*"
                onChange={handleUpload}
                className="hidden"
              />

              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 shadow-sm">
                {isPlaying ? <Pause fill="currentColor" size={13} /> : <Play fill="currentColor" size={13} />}
                {isPlaying ? t('Pause Audio', 'रोकें') : t('Listen Shloka', 'श्लोक सुनें')}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <p className="text-lg md:text-2xl font-black text-slate-900 leading-relaxed">
              यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।<br />
              अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥<br />
              परित्राणाय साधूनां विनाशाय च दुष्कृताम् ।<br />
              धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥
            </p>

            {lang === 'en' && (
              <p className="text-xs md:text-sm font-semibold italic text-slate-600 leading-relaxed">
                Yadā yadā hi dharmasya glānir bhavati bhārata,<br />
                abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham.<br />
                Paritrāṇāya sādhūnāṁ vināśāya ca duṣkṛtām,<br />
                dharmasaṁsthāpanārthāya sambhavāmi yuge yuge.
              </p>
            )}
          </div>

          <p className="text-xs md:text-sm font-medium text-slate-600 pt-1">
            {t(
              'Whenever righteousness declines and unrighteousness rises, the Divine manifests across ages to protect the virtuous, overcome evil, and re-establish dharma.',
              'जब-जब धर्म की हानि और अधर्म की वृद्धि होती है, तब-तब सज्जनों की रक्षा, दुष्कर्मियों के विनाश और धर्म की पुनः स्थापना के लिए ईश्वर प्रत्येक युग में अवतार लेते हैं।'
            )}
          </p>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const { t } = useContext(TranslationContext);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');

  const onSubmit = async (e) => {
    e.preventDefault();
    playUISound();
    setStatus('sending');
    try {
      const res = await fetch('https://formsubmit.co/ajax/ishanmall789@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          _subject: `Portfolio Inquiry from ${form.name}`,
          _template: 'table',
        }),
      });
      if (!res.ok) throw new Error('Request failed');
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch {
      setStatus('error');
    }
  };

  const socials = [
    ['GitHub', Code2, 'https://github.com/ishanmall'],
    ['LinkedIn', Briefcase, 'https://www.linkedin.com/in/ishan-mall-4b20ab296/'],
    ['YouTube', Tv, 'https://www.youtube.com/@ishanmall9527'],
    ['Credly', Award, 'https://www.credly.com/users/ishan-mall/'],
    ['Google Developer Profile', Camera, 'https://me.developers.google.com/u/114187295149454370660'],
    ['Google Play Store', Play, 'https://play.google.com/store/apps/dev?id=4926136840256493221'],
  ];

  return (
    <footer id="contact" aria-labelledby="heading-contact" className="relative pt-12 md:pt-16 pb-6 px-6 md:px-10 z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto pt-8 pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-start">
          <div className="lg:col-span-7 p-6 rounded-2xl border shadow-lg bg-white/95 backdrop-blur-md border-slate-200/80 space-y-3.5">
            <Text3D as="h2" id="heading-contact" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t("Let's build something exceptional.", 'आइए कुछ असाधारण बनाएं।')}</Text3D>
            <p className="tts-card text-sm text-slate-600 font-medium max-w-md leading-relaxed cursor-pointer" onClick={playUISound}>
              {t('Open to freelance projects, internships, and full-time roles in Android (Kotlin, Jetpack Compose) and 3D Web (React, Three.js, Firebase). Reach out to discuss your next build.', 'Android (Kotlin, Jetpack Compose) और 3D Web (React, Three.js, Firebase) में फ्रीलांस प्रोजेक्ट्स, इंटर्नशिप और फुल-टाइम अवसरों के लिए उपलब्ध। अपने अगले प्रोजेक्ट पर चर्चा के लिए संपर्क करें।')}
            </p>
            <a href="mailto:ishanmall789@gmail.com" onClick={playUISound} className="tts-card inline-flex items-center gap-2 text-base md:text-lg font-bold text-slate-900 hover:text-pink-600 group">
              <Mail size={18} className="text-pink-500" />ishanmall789@gmail.com<ArrowUpRight size={18} className="text-pink-500 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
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
                  {status === 'error' && (
                    <p className="text-xs font-semibold text-rose-600">
                      {t('Could not send automatically. ', 'स्वतः भेजा नहीं जा सका। ')}
                      <a href={`mailto:ishanmall789@gmail.com?subject=Portfolio%20Inquiry&body=${encodeURIComponent(form.message)}`} className="underline">
                        {t('Email directly', 'सीधे ईमेल करें')}
                      </a>
                    </p>
                  )}
                  <button type="submit" disabled={status === 'sending'} className="tts-card w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 via-pink-500 to-blue-500 shadow-md text-sm disabled:opacity-60">
                    {status === 'sending' ? t('Sending...', 'भेजा जा रहा है...') : t('Submit Project Request', 'प्रोजेक्ट अनुरोध सबमिट करें')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-md">
          <div className="flex flex-wrap gap-2">
            {socials.map(([label, Icon, url]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-bold bg-slate-50 border-slate-200 text-slate-700 text-xs hover:bg-white"><Icon size={14} />{label}</a>
            ))}
          </div>
          <p className="tts-card text-xs font-mono font-bold text-slate-600">&copy; {new Date().getFullYear()} {t('Ishan Mall — Gorakhpur, UP, India.', 'ईशान मल्ल — गोरखपुर, उत्तर प्रदेश, भारत।')}</p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [isMobile, setIsMobile] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [lang, setLang] = useState('en');
  const [pendingLink, setPendingLink] = useState(null);
  const [voices, setVoices] = useState([]);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const mouseX = useMotionValue(0), mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const t = (en, hi) => (lang === 'hi' ? hi : en);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onMove = (e) => { if (!isMobile && !reducedMotion) { mouseX.set(e.clientX / window.innerWidth - 0.5); mouseY.set(e.clientY / window.innerHeight - 0.5); } };
    onResize();
    window.scrollTo(0, 0);
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });
    if ('speechSynthesis' in window) {
      const load = () => setVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('mousemove', onMove); };
  }, [isMobile, reducedMotion]);

  useEffect(() => {
    const onClick = (e) => {
      if (!voiceEnabled || !('speechSynthesis' in window) || e.target.closest('.no-tts') || e.target.tagName?.toLowerCase() === 'canvas') return;
      const a = e.target.closest('a');
      if (a?.href && !a.href.includes('mailto') && !a.hasAttribute('download')) {
        e.preventDefault();
        if (pendingLink === a.href) { window.open(a.href, a.target || '_self'); setPendingLink(null); return; }
        setPendingLink(a.href);
        setTimeout(() => setPendingLink(null), 5000);
      }
      const el = e.target.closest('.tts-card') || a || e.target;
      const clone = el.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"], .no-tts').forEach((n) => n.remove());
      const txt = (clone.textContent || '').replace(/[✦•]/g, '').trim();
      if (txt && txt.length < 2500) {
        window.dispatchEvent(new Event('stop-shloka'));
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
        u.voice = voices.find((v) => v.lang.includes(lang === 'hi' ? 'hi' : 'en') && /Female|Google|Zira|Swara|Sangeeta|Lekha/.test(v.name)) || null;
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [voiceEnabled, pendingLink, lang, voices]);

  return (
    <TranslationContext.Provider value={{ lang, t }}>
      <SEOHead lang={lang} />
      <ReactLenis root options={{ lerp: isMobile ? 0.1 : 0.07, smoothWheel: true }}>
        <main className="min-h-screen bg-[#e6f0fa] selection:bg-pink-500 selection:text-white overflow-hidden font-sans relative">
          <LoaderOverlay />
          <Global3DScene scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} />
          <Nav voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} lang={lang} setLang={setLang} scrollYProgress={scrollYProgress} />
          <Hero rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <ProfileAndExperience />
          <ProjectsSection />
          <UnderConstructionSection />
          <TrainingCertificationsSection />
          <ShlokaSection voiceEnabled={voiceEnabled} />
          <Footer />
          <AnimatePresence>
            {pendingLink && voiceEnabled && (
              <motion.div initial={{ opacity: 0, y: 40, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 40, x: '-50%' }} className="fixed bottom-8 left-1/2 z-[100] bg-gradient-to-r from-pink-500 to-purple-600 text-white px-5 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2.5 pointer-events-none">
                <Volume2 size={18} className="animate-pulse" />
                <span className="text-sm">{lang === 'hi' ? 'लिंक खोलने के लिए फिर से टैप करें' : 'Tap again to open link'}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </ReactLenis>
    </TranslationContext.Provider>
  );
}