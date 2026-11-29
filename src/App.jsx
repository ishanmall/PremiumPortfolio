import React, { useRef, useMemo, Suspense, useEffect, useState } from 'react';
import { motion, useScroll, useMotionValue, useSpring, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { ArrowUpRight, Code2, Play, Briefcase, Camera, Tv, Award, GraduationCap, BookOpen, Menu, X, Smartphone, Layers, ShieldCheck, CheckCircle2, Mail, Send, Globe, Rocket, BrainCircuit, MonitorSmartphone, Search, Filter, Cpu, Orbit, Wrench, Clock, Settings, Volume2, VolumeX, Languages, SmilePlus, Puzzle, Gamepad2 } from 'lucide-react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Sparkles, Grid, useProgress } from '@react-three/drei';

const SITE_URL = 'https://portfolio-b1973.web.app';
const PROFILE_IMAGE = `${SITE_URL}/isha.ndisha_1785611777_3954320607764516452_77465641188.webp`;

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Ishan Mall — Android Developer, Software Engineer & 3D Web Portfolio',
      description: 'Official portfolio of Ishan Mall featuring published Android apps on Google Play, 3D WebGL/React websites, 3D website games, Chrome extensions, and NASA, ISRO/IIRS, and Google certifications.',
      inLanguage: ['en', 'hi'],
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: 'Ishan Mall — Portfolio, Apps, Websites, Website Games & Certifications',
      mainEntity: { '@id': `${SITE_URL}/#person` },
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Ishan Mall',
      alternateName: ['Ishan', 'ishanmall'],
      url: SITE_URL,
      image: PROFILE_IMAGE,
      email: 'mailto:ishanmall789@gmail.com',
      jobTitle: 'Android Developer & Software Engineer',
      description: 'Software Engineer and Android Developer (B.Tech CSE, AKTU) specializing in Kotlin, Jetpack Compose, Material 3, Room, Media3/ExoPlayer, React, Three.js, WebGL2, Firebase, on-device ML, and astrophysics visualization.',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Gorakhpur',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
      alumniOf: [
        {
          '@type': 'CollegeOrUniversity',
          name: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU) — B.Tech Computer Science & Engineering (2024–2027)',
        },
      ],
      sameAs: [
        'https://play.google.com/store/apps/dev?id=4926136840256493221',
        'https://github.com/ishanmall',
        'https://www.linkedin.com/in/ishan-mall-4b20ab296/',
        'https://www.youtube.com/@ishanmall9527',
        'https://me.developers.google.com/u/114187295149454370660',
        'https://www.credly.com/users/ishan-mall/',
      ],
      knowsAbout: [
        'Android Development', 'Kotlin', 'Java', 'Jetpack Compose', 'Material 3', 'MVVM',
        'Clean Architecture', 'Hilt', 'Room ORM', 'SQLite', 'DataStore', 'MediaStore API',
        'Storage Access Framework', 'Media3', 'ExoPlayer', 'WorkManager', 'Coroutines',
        'React', 'JavaScript', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js',
        'React Three Fiber', 'WebGL', 'WebGL2', 'GLSL Shaders', 'GSAP', 'Framer Motion',
        'Firebase', 'Cloud Firestore', 'Firebase Auth', 'TensorFlow Lite', 'LiteRT',
        'MediaPipe', 'Google ML Kit', 'OpenCV', 'Astrophysics Simulation', 'Remote Sensing',
        'NASA ARSET', 'ISRO IIRS', 'GIS', 'GNSS', 'Apache POI', 'Chrome Extensions', 'SEO',
      ],
      hasCredential: [
        { '@type': 'EducationalOccupationalCredential', name: 'NASA ARSET — Fundamentals of Remote Sensing', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA ARSET — Fundamentals of Remote Sensing for Air Quality Application', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA ARSET — Hyperspectral Data for Land and Coastal Systems', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA — Sustainable Earth Science Applications', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA Open Science 101', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA Open Science Essentials', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'NASA ARSET — Introduction to Satellite Remote Sensing for Air Quality Applications', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASA' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — Aerosols: Measurement, Retrieval and Impacts', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — AI/ML for Geodata Analysis', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — Climate Change Induced Disasters', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — Earth Observations & Tropical Cyclone Monitoring and Forecasting', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — AI/ML for Hydroinformatics', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — NISAR Applications (SAR, Polarimetric & Interferometric Analysis)', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — Science Discussion (Vigyan Charcha)', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'ISRO / IIRS — Basics of Remote Sensing, GIS and GNSS', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'ISRO / IIRS' } },
        { '@type': 'EducationalOccupationalCredential', name: 'Google Developer Profile & Google Cloud Computing Badges (Kotlin, Jetpack Compose, Room, WorkManager, DataStore, Navigation, SQL)', credentialCategory: 'badge', url: 'https://me.developers.google.com/u/114187295149454370660', recognizedBy: { '@type': 'Organization', name: 'Google' } },
        { '@type': 'EducationalOccupationalCredential', name: 'Android App Development & Android App Development with AI', credentialCategory: 'certificate' },
        { '@type': 'EducationalOccupationalCredential', name: 'YUVA AI for ALL', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'NASSCOM FutureSkills Prime' } },
        { '@type': 'EducationalOccupationalCredential', name: 'YUVA Artificial Intelligence (AI)', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'TCS iON' } },
        { '@type': 'EducationalOccupationalCredential', name: 'Operating Systems Basics', credentialCategory: 'certificate', url: 'https://www.credly.com/users/ishan-mall/', recognizedBy: { '@type': 'Organization', name: 'Cisco Networking Academy' } },
        { '@type': 'EducationalOccupationalCredential', name: "TATA Crucible Campus Quiz 2025, Puzzler's Pursuit (IIM Rohtak), VBYLD 2026", credentialCategory: 'award' },
      ],
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}/#projects`,
      name: 'Ishan Mall Projects — Android Apps, Websites, Website Games & Chrome Extensions',
      itemListElement: [
        { '@type': 'ListItem', position: 1, item: { '@type': 'MobileApplication', name: 'GalleryBox', operatingSystem: 'Android', applicationCategory: 'MultimediaApplication', url: 'https://play.google.com/store/apps/details?id=com.gallerybox', description: 'Large-scale multi-domain multimedia platform combining Gallery, Stories, Trash lifecycles, Duo Music Player, Radio, and Video processing tools.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 2, item: { '@type': 'MobileApplication', name: 'Ananta Brahmanda', operatingSystem: 'Android', applicationCategory: 'LifestyleApplication', url: 'https://play.google.com/store/apps/details?id=com.brahmanda', description: 'Spiritual and cosmic knowledge platform combining Vedic ephemeris with exact alarms, notifications, and persistent location background services.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 3, item: { '@type': 'MobileApplication', name: 'ResumeMakers', operatingSystem: 'Android', applicationCategory: 'BusinessApplication', url: 'https://play.google.com/store/apps/details?id=com.ishanmall.resumemaker', description: 'Comprehensive offline Android resume creator utilizing Apache POI for Excel and document processing, local DB, and FileProvider export infrastructure.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 4, item: { '@type': 'MobileApplication', name: 'Ananta Gita', operatingSystem: 'Android', applicationCategory: 'BooksApplication', url: 'https://play.google.com/store/apps/details?id=com.anantagita', description: 'Deeply immersive multilingual Bhagavad Gita scripture reader covering all 18 Adhyayas with Sanskrit, Hindi, and English translations.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 5, item: { '@type': 'MobileApplication', name: 'Water Ejector', operatingSystem: 'Android', applicationCategory: 'UtilitiesApplication', url: 'https://play.google.com/store/apps/details?id=com.waterejector', description: 'Offline Android speaker water-ejection utility built with Jetpack Compose, interactive Lottie animations, and window adjustments.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 6, item: { '@type': 'WebApplication', name: 'Cosmic Codex', applicationCategory: 'EducationalApplication', url: 'https://cosmic-codex-14559.web.app/', description: 'Interactive 3D astrophysical simulator featuring Black Holes, Neutron Stars, and cosmic environments built on React Three Fiber and WebGL.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 7, item: { '@type': 'WebApplication', name: 'Premium Portfolio 3D', applicationCategory: 'WebApplication', url: 'https://portfolio-b1973.web.app/', description: 'Interactive 3D developer portfolio with a scroll-driven racing-car rig, dynamic particles, physics velocity, and bilingual voice synthesis.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 8, item: { '@type': 'WebApplication', name: 'Gaystiny', applicationCategory: 'EntertainmentApplication', url: 'https://gaystiny-a5016.web.app/', description: 'Humorous interactive prank questionnaire web app with animated transitions and playful fictional results.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 9, item: { '@type': 'WebApplication', name: 'Mandir Dharshan', applicationCategory: 'ReferenceApplication', url: 'https://mandir-dharshan.web.app/', description: 'Large-scale visual temple knowledge catalogue driven by structured local data with custom location search and dark mode.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 10, item: { '@type': 'WebApplication', name: 'Who Is God?', applicationCategory: 'EducationalApplication', url: 'https://who-is-god.web.app/', description: 'Interactive spiritual knowledge platform exploring the concept of God, divine philosophies, and Vedic Hindu philosophy.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 11, item: { '@type': 'WebApplication', name: '3D Ludo Game', applicationCategory: 'GameApplication', url: 'https://ludo-bf2b4.web.app/', description: 'Interactive 3D Ludo browser game with vs-computer AI, multiplayer board modes, and 3D dice.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 12, item: { '@type': 'WebApplication', name: '3D Carrom Game', applicationCategory: 'GameApplication', url: 'https://carrom-9315f.web.app/', description: 'Interactive 3D Carrom board browser game featuring realistic striker physics and responsive controls.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 13, item: { '@type': 'WebApplication', name: '3D Chess Game', applicationCategory: 'GameApplication', url: 'https://chess-27194.web.app/', description: 'Interactive 3D Chess browser game featuring challenging computer AI and local two-player mode.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 14, item: { '@type': 'WebApplication', name: '3D Tic-Tac-Toe Game', applicationCategory: 'GameApplication', url: 'https://tic-tac-toe-2fa6d.web.app/', description: 'Interactive 3D Tic-Tac-Toe browser game featuring an unbeatable Minimax AI, local 2-player mode, neon-noir visuals, particle effects, and Web Audio SFX.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 15, item: { '@type': 'WebApplication', name: '3D Business Board Game', applicationCategory: 'GameApplication', url: 'https://bussiness-tycoon-6ec83.web.app/', description: 'Interactive 3D Business Tycoon board browser game featuring property trading, strategic gameplay, and immersive 3D visuals.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 16, item: { '@type': 'WebApplication', name: '3D Indian Chess', applicationCategory: 'GameApplication', url: 'https://indian-chess-bc1e1.web.app/', description: 'Classic Indian chess reimagined in 3D, celebrating ancient traditions with strategic gameplay and authentic heritage-inspired visuals.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 17, item: { '@type': 'WebApplication', name: '3D Pachisi', applicationCategory: 'GameApplication', url: 'https://pachisi-c241a.web.app/', description: 'Traditional ancient Indian Pachisi board game brought to life in 3D, blending royal heritage with classic dice-and-move gameplay.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 18, item: { '@type': 'WebApplication', name: '3D Sudoku', applicationCategory: 'GameApplication', url: 'https://sudoku-ebba7.web.app/', description: 'Engaging 3D Sudoku puzzle browser game designed to test logic and number-placement skills in an interactive 3D environment.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 19, item: { '@type': 'SoftwareApplication', name: 'InstaSwift', operatingSystem: 'Chrome', applicationCategory: 'BrowserApplication', url: 'https://github.com/ishanmall/InstaSwift', description: 'Manifest V3 Chrome Extension to download Instagram posts, reels, and stories.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 20, item: { '@type': 'SoftwareApplication', name: 'FacebookSwift', operatingSystem: 'Chrome', applicationCategory: 'BrowserApplication', url: 'https://github.com/ishanmall/FacebookSwift', description: 'Manifest V3 Chrome Extension to download Facebook posts, reels, and stories.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 21, item: { '@type': 'SoftwareApplication', name: 'WhatsAppSwift', operatingSystem: 'Chrome', applicationCategory: 'BrowserApplication', url: 'https://github.com/ishanmall/WhatsAppSwift', description: 'Manifest V3 Chrome Extension to download WhatsApp statuses.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 22, item: { '@type': 'SoftwareSourceCode', name: 'Ananta Sanatan', programmingLanguage: 'Kotlin', codeRepository: 'https://github.com/ishanmall/AnantaSanatan', description: 'Work-in-progress digital Sanatan knowledge Android app built with Kotlin, Jetpack Compose, Firestore, and Room.', author: { '@id': `${SITE_URL}/#person` } } },
        { '@type': 'ListItem', position: 23, item: { '@type': 'SoftwareSourceCode', name: 'Portfolio Website Source', programmingLanguage: 'JavaScript, TypeScript, React, Three.js', codeRepository: 'https://github.com/ishanmall/Portfolio-Website', description: 'Full-stack 3D WebGL portfolio architecture using React, GSAP, Three.js, and Firebase.', author: { '@id': `${SITE_URL}/#person` } } },
      ],
    },
  ],
};

const SEOHead = ({ lang = 'en' }) => {
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';

    const title =
      lang === 'hi'
        ? 'ईशान मल्ल (Ishan Mall) — एंड्रॉइड डेवलपर, सॉफ्टवेयर इंजीनियर, ऐप्स, वेबसाइट्स, NASA व ISRO प्रमाणपत्र'
        : 'Ishan Mall — Android Developer, Software Engineer | Apps, 3D Websites, NASA & ISRO Certifications';

    const description =
      'Official portfolio of Ishan Mall (B.Tech CSE, AKTU, Gorakhpur). Explore published Android apps (GalleryBox, Ananta Brahmanda, ResumeMakers, Ananta Gita, Water Ejector), 3D/Web platforms (Cosmic Codex Simulator, Mandir Dharshan, Who Is God?, Gaystiny), Website Games (3D Ludo, 3D Carrom, 3D Chess, 3D Tic-Tac-Toe, 3D Business Board Game, 3D Indian Chess, 3D Pachisi, 3D Sudoku), Chrome Extensions (InstaSwift, FacebookSwift, WhatsAppSwift), and 30+ NASA, ISRO/IIRS, Google Developer, and Cisco certifications.';

    document.title = title;

    const setMeta = (attr, key, content) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', description);
    setMeta('name', 'keywords', 'Ishan Mall, Ishan Mall portfolio, Android Developer India, Kotlin Jetpack Compose Developer, GalleryBox, Ananta Brahmanda, ResumeMakers, Ananta Gita, Water Ejector, Cosmic Codex Simulator, Mandir Dharshan, Who Is God, Gaystiny, 3D Ludo Game, 3D Carrom Game, 3D Chess Game, 3D Tic-Tac-Toe Game, 3D Business Board Game, 3D Indian Chess, 3D Pachisi, 3D Sudoku, InstaSwift, FacebookSwift, WhatsAppSwift, Ananta Sanatan, NASA ARSET certified, ISRO IIRS certified, AKTU B.Tech CSE, Three.js WebGL Developer, Gorakhpur Software Engineer');
    setMeta('name', 'author', 'Ishan Mall');
    setMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    setMeta('property', 'og:type', 'profile');
    setMeta('property', 'og:url', SITE_URL);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', PROFILE_IMAGE);
    setMeta('property', 'og:site_name', 'Ishan Mall Portfolio');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', PROFILE_IMAGE);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${SITE_URL}/`);

    const scriptId = 'ishan-mall-jsonld';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(STRUCTURED_DATA);
  }, [lang]);

  return null;
};

let audioCtx = null;
const playUISound = () => {
  if (typeof window === 'undefined') return;
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.05);
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  } catch (e) {
    console.warn('Web Audio API not supported', e);
  }
};

const TranslationContext = React.createContext({ lang: 'en', t: (en, hi) => en });

const Text3D = ({ as: Component = 'span', id, children, className = '', depth = 6, gradient = null, color = 'text-slate-900', shadowColor = '#cbd5e1', isMobile = false }) => {
  const activeDepth = isMobile ? Math.max(1, Math.floor(depth / 1.5)) : depth;
  const shadow = Array.from({ length: activeDepth }).map((_, i) => `${i + 1}px ${i + 1}px 0px ${shadowColor}`).join(', ');

  return (
    <Component id={id} className={`relative ${Component === 'span' ? 'inline-block' : 'block'} ${className} group cursor-default`}>
      <span aria-hidden="true" className="absolute inset-0 pointer-events-none transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1" style={{ color: 'transparent', textShadow: shadow, zIndex: -1 }}>{children}</span>
      <span className={`relative z-10 block transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1 ${gradient ? `bg-clip-text text-transparent bg-gradient-to-r ${gradient}` : color}`}>{children}</span>
    </Component>
  );
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);
const TRACK_HALF_WIDTH = 2.75;
const DECK_OFFSET = -0.48;

const trackCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(2, 0, 14),
    new THREE.Vector3(2, 0, -10),
    new THREE.Vector3(14, 0.9, -36),
    new THREE.Vector3(7, 2.2, -62),
    new THREE.Vector3(-13, 1.5, -88),
    new THREE.Vector3(-15, 0.4, -116),
    new THREE.Vector3(7, 1.7, -144),
    new THREE.Vector3(0, 0.1, -172),
  ],
  false,
  'centripetal',
  0.5
);

const getTrackFrame = (rawT, target = null) => {
  const t = Math.max(0, Math.min(1, rawT));
  const point = trackCurve.getPointAt(t);
  const tangent = trackCurve.getTangentAt(t).normalize();
  const tanPrev = trackCurve.getTangentAt(Math.max(0, t - 0.015)).normalize();
  const tanNext = trackCurve.getTangentAt(Math.min(1, t + 0.015)).normalize();

  const turn = tanPrev.x * tanNext.z - tanPrev.z * tanNext.x;
  const bankAngle = THREE.MathUtils.clamp(-turn * 16, -0.26, 0.26);

  const flatRight = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  const flatUp = new THREE.Vector3().crossVectors(flatRight, tangent).normalize();

  const right = flatRight.applyAxisAngle(tangent, bankAngle).normalize();
  const up = flatUp.applyAxisAngle(tangent, bankAngle).normalize();

  if (target) {
    target.point.copy(point);
    target.tangent.copy(tangent);
    target.right.copy(right);
    target.up.copy(up);
    target.bankAngle = bankAngle;
    return target;
  }

  return { point, tangent, right, up, bankAngle };
};

const EnhancedRaceTrack = ({ isMobile, reducedMotion }) => {
  const chevronRef = useRef(null);
  const gateGlowRefs = useRef([]);

  const trackAssets = useMemo(() => {
    const segments = isMobile ? 130 : 240;
    const roadPositions = [];
    const roadIndices = [];
    const underPositions = [];
    const underIndices = [];
    const leftRailPoints = [];
    const rightRailPoints = [];
    const centerStripPoints = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const { point, right, up } = getTrackFrame(t);

      const deckCenter = point.clone().addScaledVector(up, DECK_OFFSET);
      const leftEdge = deckCenter.clone().addScaledVector(right, -TRACK_HALF_WIDTH);
      const rightEdge = deckCenter.clone().addScaledVector(right, TRACK_HALF_WIDTH);

      roadPositions.push(leftEdge.x, leftEdge.y, leftEdge.z, rightEdge.x, rightEdge.y, rightEdge.z);

      const underCenter = point.clone().addScaledVector(up, DECK_OFFSET - 0.14);
      const underLeft = underCenter.clone().addScaledVector(right, -(TRACK_HALF_WIDTH + 0.22));
      const underRight = underCenter.clone().addScaledVector(right, TRACK_HALF_WIDTH + 0.22);
      underPositions.push(underLeft.x, underLeft.y, underLeft.z, underRight.x, underRight.y, underRight.z);

      leftRailPoints.push(
        point.clone().addScaledVector(up, DECK_OFFSET + 0.11).addScaledVector(right, -(TRACK_HALF_WIDTH + 0.06))
      );
      rightRailPoints.push(
        point.clone().addScaledVector(up, DECK_OFFSET + 0.11).addScaledVector(right, TRACK_HALF_WIDTH + 0.06)
      );
      centerStripPoints.push(point.clone().addScaledVector(up, DECK_OFFSET + 0.025));

      if (i < segments) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        roadIndices.push(a, b, d, a, d, c);
        underIndices.push(a, b, d, a, d, c);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
    roadGeo.setIndex(roadIndices);
    roadGeo.computeVertexNormals();

    const underGeo = new THREE.BufferGeometry();
    underGeo.setAttribute('position', new THREE.Float32BufferAttribute(underPositions, 3));
    underGeo.setIndex(underIndices);
    underGeo.computeVertexNormals();

    const leftRailCurve = new THREE.CatmullRomCurve3(leftRailPoints);
    const rightRailCurve = new THREE.CatmullRomCurve3(rightRailPoints);
    const centerCurve = new THREE.CatmullRomCurve3(centerStripPoints);

    const railSegments = isMobile ? 120 : 220;
    const leftRailGeo = new THREE.TubeGeometry(leftRailCurve, railSegments, 0.075, 8, false);
    const rightRailGeo = new THREE.TubeGeometry(rightRailCurve, railSegments, 0.075, 8, false);
    const centerRailGeo = new THREE.TubeGeometry(centerCurve, railSegments, 0.032, 6, false);

    const chevronCount = isMobile ? 28 : 52;
    const chevronMatrices = [];
    const basisMat = new THREE.Matrix4();
    const negTan = new THREE.Vector3();
    for (let i = 1; i <= chevronCount; i++) {
      const t = i / (chevronCount + 1);
      const { point, tangent, right, up } = getTrackFrame(t);
      const pos = point.clone().addScaledVector(up, DECK_OFFSET + 0.035);
      negTan.copy(tangent).negate();
      basisMat.makeBasis(right, up, negTan);
      basisMat.setPosition(pos);
      chevronMatrices.push(basisMat.clone());
    }

    const gateStops = isMobile ? [0.14, 0.34, 0.56, 0.78, 0.94] : [0.1, 0.22, 0.35, 0.48, 0.61, 0.74, 0.86, 0.96];
    const gates = gateStops.map((t, idx) => {
      const { point, tangent, right, up } = getTrackFrame(t);
      const pos = point.clone().addScaledVector(up, DECK_OFFSET);
      const m = new THREE.Matrix4().makeBasis(right, up, tangent.clone().negate());
      const quat = new THREE.Quaternion().setFromRotationMatrix(m);
      return {
        position: [pos.x, pos.y, pos.z],
        quaternion: [quat.x, quat.y, quat.z, quat.w],
        color: idx % 2 === 0 ? '#06b6d4' : '#ec4899',
      };
    });

    const pylonCount = isMobile ? 10 : 18;
    const pylons = [];
    for (let i = 1; i < pylonCount; i++) {
      const t = i / pylonCount;
      const { point, up } = getTrackFrame(t);
      const deckY = point.y + up.y * (DECK_OFFSET - 0.14);
      const floorY = -0.51;
      const height = deckY - floorY;
      if (height > 0.28) {
        pylons.push({
          position: [point.x, floorY + height / 2, point.z],
          height,
        });
      }
    }

    return {
      roadGeo,
      underGeo,
      leftRailGeo,
      rightRailGeo,
      centerRailGeo,
      chevronMatrices,
      gates,
      pylons,
    };
  }, [isMobile]);

  useEffect(() => {
    if (!chevronRef.current) return;
    trackAssets.chevronMatrices.forEach((mat, idx) => {
      chevronRef.current.setMatrixAt(idx, mat);
    });
    chevronRef.current.instanceMatrix.needsUpdate = true;
  }, [trackAssets]);

  useEffect(() => {
    return () => {
      trackAssets.roadGeo.dispose();
      trackAssets.underGeo.dispose();
      trackAssets.leftRailGeo.dispose();
      trackAssets.rightRailGeo.dispose();
      trackAssets.centerRailGeo.dispose();
    };
  }, [trackAssets]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    gateGlowRefs.current.forEach((mat, idx) => {
      if (mat) {
        mat.emissiveIntensity = (isMobile ? 1.4 : 2.2) + Math.sin(t * 2.2 - idx * 0.9) * 0.6;
      }
    });
  });

  return (
    <group>
      <mesh geometry={trackAssets.roadGeo} receiveShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.48} metalness={0.35} side={THREE.DoubleSide} />
      </mesh>

      <mesh geometry={trackAssets.underGeo}>
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.5} side={THREE.DoubleSide} />
      </mesh>

      <mesh geometry={trackAssets.leftRailGeo}>
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={isMobile ? 1.4 : 2.4} toneMapped={false} />
      </mesh>

      <mesh geometry={trackAssets.rightRailGeo}>
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={isMobile ? 1.4 : 2.4} toneMapped={false} />
      </mesh>

      <mesh geometry={trackAssets.centerRailGeo}>
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.85} transparent opacity={0.5} toneMapped={false} />
      </mesh>

      <instancedMesh ref={chevronRef} args={[null, null, trackAssets.chevronMatrices.length]}>
        <boxGeometry args={[1.35, 0.02, 0.24]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.6} transparent opacity={0.72} toneMapped={false} />
      </instancedMesh>

      {trackAssets.gates.map((gate, idx) => (
        <group key={idx} position={gate.position} quaternion={gate.quaternion}>
          <mesh>
            <torusGeometry args={[TRACK_HALF_WIDTH + 0.22, 0.07, 10, isMobile ? 20 : 32, Math.PI]} />
            <meshStandardMaterial
              ref={(el) => { gateGlowRefs.current[idx] = el; }}
              color={gate.color}
              emissive={gate.color}
              emissiveIntensity={isMobile ? 1.5 : 2.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-(TRACK_HALF_WIDTH + 0.22), 0.25, 0]}>
            <boxGeometry args={[0.24, 0.55, 0.24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[TRACK_HALF_WIDTH + 0.22, 0.25, 0]}>
            <boxGeometry args={[0.24, 0.55, 0.24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {trackAssets.pylons.map((pylon, idx) => (
        <mesh key={idx} position={pylon.position}>
          <cylinderGeometry args={[0.14, 0.24, pylon.height, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.35} roughness={0.45} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

const CameraRig = ({ scrollYProgress, isMobile }) => {
  const { camera } = useThree();
  const currentOffset = useRef(new THREE.Vector3(-4, 1.5, 8));
  const currentLookAt = useRef(new THREE.Vector3());
  const trackPosition = useRef(new THREE.Vector3());
  const targetOffset = useRef(new THREE.Vector3());
  const targetCameraPos = useRef(new THREE.Vector3());
  const futureTrackPos = useRef(new THREE.Vector3());

  useFrame(() => {
    const scroll = Math.max(0, Math.min(1, scrollYProgress.get()));
    trackCurve.getPointAt(scroll, trackPosition.current);
    if (scroll < 0.22) targetOffset.current.set(isMobile ? -5.8 : -5.2, isMobile ? 2.6 : 1.8, isMobile ? 9.5 : 7.5);
    else if (scroll < 0.48) targetOffset.current.set(isMobile ? -6.2 : -8.2, 3.2, 2.5);
    else if (scroll < 0.75) targetOffset.current.set(isMobile ? 5.5 : 4.8, 2.8, 6.8);
    else targetOffset.current.set(0, isMobile ? 4.8 : 3.8, isMobile ? 13 : 11);

    currentOffset.current.lerp(targetOffset.current, 0.03);
    targetCameraPos.current.copy(trackPosition.current).add(currentOffset.current);
    camera.position.lerp(targetCameraPos.current, 0.055);

    const futureScroll = Math.min(1, scroll + 0.085);
    trackCurve.getPointAt(futureScroll, futureTrackPos.current);
    futureTrackPos.current.y += 0.65;
    if (currentLookAt.current.length() === 0) currentLookAt.current.copy(futureTrackPos.current);
    currentLookAt.current.lerp(futureTrackPos.current, 0.06);
    camera.lookAt(currentLookAt.current);
  });

  return null;
};

const RacingCar = ({ scrollYProgress, isMobile, reducedMotion }) => {
  const carGroup = useRef(null);
  const chassisGroupRef = useRef(null);
  const wheelRefs = useRef([]);
  const trailGeo = useRef();
  const trailIndex = useRef(0);
  const originVec = useRef(new THREE.Vector3(0, 0, 0));
  const quatHelper = useRef(new THREE.Quaternion());
  const matrixHelper = useRef(new THREE.Matrix4());
  const targetPos = useRef(new THREE.Vector3());
  const behindVec = useRef(new THREE.Vector3());
  const frameScratch = useRef({
    point: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    bankAngle: 0,
  });

  const { scene: carScene } = useGLTF('/supercar.glb');
  const trailCount = isMobile ? 28 : 120;
  const physics = useRef({ lastScroll: 0, velocity: 0, smoothedVelocity: 0 });

  useEffect(() => { physics.current.lastScroll = scrollYProgress.get(); }, [scrollYProgress]);

  const trailData = useMemo(() => {
    const positions = new Float32Array(trailCount * 3);
    const opacities = new Float32Array(trailCount);
    const sides = new Float32Array(trailCount);
    const physicsData = Array(trailCount).fill(0).map(() => ({ life: 0 }));
    return { positions, opacities, sides, physicsData };
  }, [trailCount]);

  useEffect(() => {
    carScene.traverse((child) => {
      if (child.isMesh && child.material?.name) {
        if (child.material.name.includes('Headlight') || child.material.name.includes('Brake')) {
          child.material.toneMapped = false;
          child.material.emissiveIntensity = isMobile ? 2 : 5;
        }
      }
    });
    wheelRefs.current = [
      carScene.getObjectByName('Wheel_FL'), carScene.getObjectByName('Wheel_FR'),
      carScene.getObjectByName('Wheel_RL'), carScene.getObjectByName('Wheel_RR')
    ];
  }, [carScene, isMobile]);

  useFrame((state, delta) => {
    if (!carGroup.current) return;
    const scroll = Math.max(0, Math.min(1, scrollYProgress.get()));
    const p = physics.current;
    const safeDelta = Math.max(delta, 1e-4);
    const rawVelocity = ((scroll - p.lastScroll) / safeDelta) * 0.01;
    p.velocity = THREE.MathUtils.lerp(p.velocity, rawVelocity, 0.1);
    p.smoothedVelocity = THREE.MathUtils.lerp(p.smoothedVelocity, Math.abs(p.velocity), 0.06);
    p.lastScroll = scroll;

    const frame = getTrackFrame(scroll, frameScratch.current);
    const hover = reducedMotion ? 0.02 : Math.sin(state.clock.elapsedTime * 1.6) * 0.015 + 0.025;
    targetPos.current.copy(frame.point).addScaledVector(frame.up, hover);
    carGroup.current.position.lerp(targetPos.current, 0.14);

    matrixHelper.current.lookAt(originVec.current, frame.tangent, frame.up);
    quatHelper.current.setFromRotationMatrix(matrixHelper.current);
    carGroup.current.quaternion.slerp(quatHelper.current, 0.1);

    wheelRefs.current.forEach((wheel) => { if (wheel) wheel.rotation.x -= p.smoothedVelocity * 8; });

    if (chassisGroupRef.current && !reducedMotion) {
      const breathe = Math.sin(state.clock.elapsedTime * 0.9) * 0.012;
      chassisGroupRef.current.rotation.z = THREE.MathUtils.lerp(chassisGroupRef.current.rotation.z, breathe, 0.06);
      chassisGroupRef.current.position.y = THREE.MathUtils.lerp(chassisGroupRef.current.position.y, Math.sin(state.clock.elapsedTime * 1.8) * 0.014, 0.06);
    }

    if (!reducedMotion && trailGeo.current) {
      const dData = trailData.physicsData;
      const positions = trailGeo.current.attributes.position.array;
      const opacities = trailGeo.current.attributes.opacity.array;
      const sides = trailGeo.current.attributes.side.array;

      if (p.smoothedVelocity > 0.008) {
        for (let wheelSide = -1; wheelSide <= 1; wheelSide += 2) {
          const idx = trailIndex.current;
          dData[idx].life = 1.0;
          sides[idx] = wheelSide > 0 ? 1.0 : 0.0;
          behindVec.current
            .copy(frame.tangent)
            .multiplyScalar(-1.35)
            .addScaledVector(frame.right, wheelSide * 0.62)
            .addScaledVector(frame.up, -0.34);

          positions[idx * 3] = carGroup.current.position.x + behindVec.current.x + (Math.random() - 0.5) * 0.08;
          positions[idx * 3 + 1] = carGroup.current.position.y + behindVec.current.y;
          positions[idx * 3 + 2] = carGroup.current.position.z + behindVec.current.z + (Math.random() - 0.5) * 0.08;
          trailIndex.current = (idx + 1) % trailCount;
        }
      }

      for (let i = 0; i < trailCount; i++) {
        if (dData[i].life > 0) {
          dData[i].life -= safeDelta * 0.9;
          opacities[i] = Math.max(0, dData[i].life) * 0.72;
        }
      }

      trailGeo.current.attributes.position.needsUpdate = true;
      trailGeo.current.attributes.opacity.needsUpdate = true;
      trailGeo.current.attributes.side.needsUpdate = true;
    }
  });

  return (
    <group>
      <group ref={carGroup}>
        <group ref={chassisGroupRef}>
          <primitive object={carScene} scale={isMobile ? 0.85 : 1} position={[0, -0.5, 0]} />
        </group>
        <pointLight position={[0, 1, 0]} color="#ec4899" intensity={isMobile ? 1.2 : 2.8} distance={7} />
        <pointLight position={[0, 0.3, -2.2]} color="#06b6d4" intensity={isMobile ? 0.8 : 2} distance={8} />
        <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.5, 5]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.38} depthWrite={false} />
        </mesh>
      </group>
      {!reducedMotion && (
        <points>
          <bufferGeometry ref={trailGeo}>
            <bufferAttribute attach="attributes-position" count={trailCount} array={trailData.positions} itemSize={3} />
            <bufferAttribute attach="attributes-opacity" count={trailCount} array={trailData.opacities} itemSize={1} />
            <bufferAttribute attach="attributes-side" count={trailCount} array={trailData.sides} itemSize={1} />
          </bufferGeometry>
          <shaderMaterial
            transparent
            depthWrite={false}
            vertexShader={`
              attribute float opacity;
              attribute float side;
              varying float vOpacity;
              varying float vSide;
              void main() {
                vOpacity = opacity;
                vSide = side;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = (64.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
              }
            `}
            fragmentShader={`
              varying float vOpacity;
              varying float vSide;
              void main() {
                vec2 xy = gl_PointCoord.xy - vec2(0.5);
                float ll = length(xy);
                if (ll > 0.5) discard;
                vec3 cyanCol = vec3(0.02, 0.71, 0.83);
                vec3 pinkCol = vec3(0.93, 0.28, 0.60);
                vec3 col = mix(cyanCol, pinkCol, vSide);
                gl_FragColor = vec4(col, vOpacity * (1.0 - (ll * 2.0)));
              }
            `}
          />
        </points>
      )}
    </group>
  );
};

useGLTF.preload('/supercar.glb');

const LoaderOverlay = () => {
  const { progress, active } = useProgress();
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed right-4 top-20 z-[40] pointer-events-none flex items-center gap-3 rounded-xl border border-slate-200 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
          <span className="text-xs font-mono font-bold text-slate-600">Loading 3D assets {Math.round(progress)}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.error('3D scene asset failed; keeping portfolio content available:', error);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const Global3DScene = ({ scrollYProgress, isMobile, reducedMotion }) => (
  <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 bg-[#f8fafc]">
    <Canvas dpr={isMobile ? [1, 1] : [1, 1.5]} camera={{ fov: isMobile ? 55 : 45 }} gl={{ alpha: false, antialias: !isMobile }} onCreated={({ gl }) => gl.setClearColor('#f8fafc')}>
      <Suspense fallback={null}>
        <CameraRig scrollYProgress={scrollYProgress} isMobile={isMobile} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 10]} intensity={1.1} color="#ffffff" castShadow />
        <spotLight position={[-10, 12, 5]} intensity={2.2} color="#ec4899" angle={0.35} penumbra={1} />
        <spotLight position={[10, 8, -5]} intensity={2.2} color="#06b6d4" angle={0.35} penumbra={1} />
        <Grid position={[0, -0.51, -80]} args={[260, 260]} cellSize={1} cellThickness={1} cellColor="#e2e8f0" sectionSize={5} sectionThickness={1.5} sectionColor="#cbd5e1" fadeDistance={75} fadeStrength={1} />
        <EnhancedRaceTrack isMobile={isMobile} reducedMotion={reducedMotion} />
        <SceneErrorBoundary><RacingCar scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={reducedMotion} /></SceneErrorBoundary>
        {!reducedMotion && <Sparkles count={isMobile ? 35 : 130} scale={[70, 30, 180]} position={[0, 6, -80]} size={isMobile ? 1.5 : 3} speed={0.4} opacity={0.32} color="#ec4899" />}
        <fog attach="fog" args={['#f8fafc', 18, isMobile ? 55 : 75]} />
      </Suspense>
    </Canvas>
  </div>
);

const Nav = ({ voiceEnabled, setVoiceEnabled, lang, setLang }) => {
  const { t } = React.useContext(TranslationContext);
  const [isOpen, setIsOpen] = useState(false);
  const links = [
    { en: 'Experience', hi: 'अनुभव', href: '#experience' },
    { en: 'Database', hi: 'डेटाबेस', href: '#database' },
    { en: 'Extensions', hi: 'एक्सटेंशन', href: '#database' },
    { en: 'Lab', hi: 'प्रयोगशाला', href: '#lab' },
    { en: 'Matrix', hi: 'मैट्रिक्स', href: '#matrix' },
    { en: 'Credentials', hi: 'प्रमाणपत्र', href: '#credentials' },
    { en: 'Contact', hi: 'संपर्क', href: '#contact' },
  ];
  const handleVoiceToggle = () => { playUISound(); setVoiceEnabled(!voiceEnabled); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
  const handleLangToggle = () => { playUISound(); setLang(lang === 'en' ? 'hi' : 'en'); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };

  return (
    <header>
      <motion.nav aria-label="Primary Navigation" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }} className="fixed top-0 left-0 right-0 z-50 p-4 md:px-8 md:py-5 flex justify-between items-center backdrop-blur-xl border-b shadow-lg bg-white/75 border-black/5 shadow-slate-200/40">
        <a href="#" title="Ishan Mall Portfolio Home" onClick={playUISound} className="flex items-center gap-2 tts-card">
          <Text3D depth={3} className="text-xl md:text-2xl font-black tracking-tighter" gradient="from-cyan-400 via-pink-500 to-blue-600">ISHAN</Text3D>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-600 border border-pink-500/20 shadow-sm"><Text3D depth={1} color="text-pink-600">PORTFOLIO 3D</Text3D></span>
        </a>
        <ul className="hidden md:flex gap-8 text-sm font-bold text-slate-800">
          {links.map((item) => (
            <li key={item.en}><a href={item.href} onClick={playUISound} className="relative group block tts-card"><Text3D depth={2} color="text-slate-700" shadowColor="#e2e8f0" className="transition-colors group-hover:text-pink-500">{lang === 'hi' ? item.hi : item.en}</Text3D></a></li>
          ))}
        </ul>
        <div className="hidden md:flex items-center gap-3">
          <button aria-label="Switch language" className="no-tts flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm transition-all active:scale-95 hover:bg-slate-50" onClick={handleLangToggle}><Languages size={16} className="text-blue-500" /><span><Text3D depth={1}>{lang === 'en' ? 'हिंदी' : 'ENG'}</Text3D></span></button>
          <button aria-label="Toggle voice narration" className="no-tts flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm transition-all active:scale-95 hover:bg-slate-50" onClick={handleVoiceToggle}>{voiceEnabled ? <Volume2 size={16} className="text-pink-500 animate-pulse" /> : <VolumeX size={16} />}<span><Text3D depth={1}>{voiceEnabled ? t('Voice ON', 'आवाज़ चालू') : t('Voice OFF', 'आवाज़ बंद')}</Text3D></span></button>
          <motion.a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" title="Ishan Mall Google Play Developer Page" onClick={playUISound} whileHover={{ y: -3, boxShadow: '0 12px 20px -3px rgba(236, 72, 153, 0.5)' }} whileTap={{ y: 0, boxShadow: '0 2px 5px -1px rgba(236, 72, 153, 0.4)' }} className="tts-card flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md transition-all"><Play size={14} fill="currentColor" /> <Text3D depth={1} color="text-white">{t('Play Store', 'प्ले स्टोर')}</Text3D></motion.a>
        </div>
        <div className="md:hidden flex items-center gap-2">
          <button aria-label="Switch language" className="no-tts p-2 text-slate-700 bg-slate-100 rounded-full active:scale-95 transition-transform" onClick={handleLangToggle}><Languages size={18} className="text-blue-500" /></button>
          <button aria-label="Toggle voice narration" className="no-tts p-2 text-slate-700 bg-slate-100 rounded-full active:scale-95 transition-transform" onClick={handleVoiceToggle}>{voiceEnabled ? <Volume2 size={18} className="text-pink-500" /> : <VolumeX size={18} />}</button>
          <button aria-label="Toggle navigation menu" className="p-2 text-slate-800 active:scale-95 transition-transform no-tts" onClick={() => { playUISound(); setIsOpen(!isOpen); }}>{isOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed inset-0 z-40 bg-white/95 backdrop-blur-2xl pt-24 px-6 flex flex-col gap-6 md:hidden">
            {links.map((item) => (
              <a key={item.en} href={item.href} onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card text-3xl font-black text-slate-800 hover:text-pink-500 border-b border-slate-100 pb-4 active:scale-95 transition-transform"><Text3D depth={2}>{lang === 'hi' ? item.hi : item.en}</Text3D></a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Hero = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  return (
    <section aria-label="Ishan Mall — Android Developer and Software Engineer" className="h-[100svh] flex flex-col justify-center p-6 md:p-10 relative z-10 perspective-[1200px] pointer-events-none">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="w-full max-w-7xl mx-auto pointer-events-auto mt-20 md:mt-28 will-change-transform">
        <div className="overflow-hidden mb-6">
          <motion.div initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2, type: 'spring', stiffness: 100 }} whileHover={!isMobile ? { y: -4, boxShadow: '0px 10px 20px -5px rgba(236, 72, 153, 0.3)' } : {}}>
            <div onClick={playUISound} className="tts-card relative inline-flex items-center gap-3 px-5 py-2.5 rounded-full backdrop-blur-xl border border-pink-500/20 bg-white/90 text-pink-600 shadow-sm transition-all hover:shadow-md cursor-pointer active:scale-95">
              <span className="text-xs md:text-sm font-bold uppercase tracking-wider"><Text3D depth={1} color="text-pink-600">Kotlin / Jetpack Compose</Text3D></span>
              <span className="w-2 h-2 rounded-full animate-pulse bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              <span className="hidden md:block text-xs md:text-sm uppercase tracking-wider text-slate-700"><Text3D depth={1} color="text-slate-700">{t('Android Developer', 'एंड्रॉइड डेवलपर')}</Text3D></span>
            </div>
          </motion.div>
        </div>
        <h1 className="tts-card text-[14vw] md:text-[9.5vw] leading-[0.88] tracking-tighter uppercase font-black flex flex-col items-start relative select-none cursor-pointer">
          <span className="sr-only">Ishan Mall — </span>
          <motion.div initial={{ rotateX: 60, opacity: 0, y: 80 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25 }}><Text3D depth={isMobile ? 4 : 8} isMobile={isMobile} shadowColor="#94a3b8" color="text-slate-900">{t('ANDROID', 'एंड्रॉइड')}</Text3D></motion.div>
          <motion.div initial={{ rotateX: 60, opacity: 0, y: 80 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.35 }}><Text3D depth={isMobile ? 4 : 8} isMobile={isMobile} shadowColor="#c084fc" gradient="from-pink-500 via-purple-500 to-indigo-600">{t('DEVELOPER', 'डेवलपर')}</Text3D></motion.div>
          <motion.div initial={{ rotateX: 60, opacity: 0, y: 80 }} animate={{ rotateX: 0, opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.45 }}><Text3D depth={isMobile ? 4 : 8} isMobile={isMobile} shadowColor="#67e8f9" gradient="from-cyan-400 via-blue-500 to-pink-500">{t('ENGINEER', 'इंजीनियर')}</Text3D></motion.div>
        </h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} onClick={playUISound} className="tts-card mt-10 max-w-xl text-slate-600 font-semibold text-sm md:text-base leading-relaxed backdrop-blur-sm bg-white/40 p-4 rounded-2xl border border-white/60 shadow-md cursor-pointer">
          <Text3D as="p" depth={1} color="text-slate-600">{t('Crafting high-throughput, offline-first mobile experiences powered by reactive state engines, strict clean architecture, and modern immersive Three.js interactive web environments.', 'रिएक्टिव स्टेट इंजन, सख्त क्लीन आर्किटेक्चर और आधुनिक इमर्सिव Three.js वेब वातावरण द्वारा संचालित उच्च-थ्रूपुट, ऑफ़लाइन-फर्स्ट मोबाइल अनुभव तैयार करना।')}</Text3D>
        </motion.div>
      </motion.div>
    </section>
  );
};

const Statistics = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const stats = [
    { label: t('Projects', 'प्रोजेक्ट्स'), value: '20+' },
    { label: t('Web Platforms', 'वेब प्लेटफॉर्म'), value: '13+' },
    { label: t('Technologies', 'तकनीकें'), value: '20+' },
    { label: t('Credentials', 'प्रमाणपत्र'), value: '30+' },
    { label: t('Features', 'विशेषताएं'), value: '100+' },
  ];
  return (
    <section aria-label="Portfolio Statistics" className="py-12 md:py-20 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto will-change-transform">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
          {stats.map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: idx * 0.05 }} onClick={playUISound} className="tts-card p-4 rounded-2xl border bg-white/80 backdrop-blur-xl border-black/5 shadow-sm text-center flex flex-col justify-center cursor-pointer active:scale-95 transition-transform">
              <Text3D depth={2} className="text-3xl font-black mb-1" gradient="from-pink-500 to-blue-500" shadowColor="#e2e8f0">{stat.value}</Text3D>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider"><Text3D depth={1} color="text-slate-500">{stat.label}</Text3D></span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

const ProfileAndExperience = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);

  return (
    <section id="experience" aria-labelledby="heading-experience" className="py-10 md:py-20 px-6 md:px-10 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pointer-events-auto items-start will-change-transform">
        <div className="lg:col-span-4 order-1 relative">
          <motion.div initial={{ rotateY: 15, opacity: 0, y: 30 }} whileInView={{ rotateY: isMobile ? 0 : 5, opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.8 }} whileHover={!isMobile ? { scale: 1.02, rotateY: 8, rotateX: 4, y: -5, boxShadow: '25px 25px 50px -12px rgba(0,0,0,0.25)' } : {}} className="w-full max-w-sm mx-auto lg:mx-0 rounded-3xl overflow-hidden border shadow-xl backdrop-blur-xl p-2.5 bg-white/80 border-black/5 sticky top-32 transition-all duration-300">
            <div className="tts-card rounded-2xl overflow-hidden aspect-[4/5] relative bg-slate-200 cursor-pointer" onClick={playUISound}>
              <img src="/isha.ndisha_1785611777_3954320607764516452_77465641188.webp" alt="Ishan Mall — Android Developer, Software Engineer, B.Tech CSE AKTU, Gorakhpur India" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-center z-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/30 to-transparent z-10" />
              <div className="absolute bottom-0 left-0 p-5 md:p-6 w-full z-20">
                <Text3D as="h2" depth={3} className="text-2xl md:text-3xl font-black mb-3" color="text-white" shadowColor="#1e293b">{t('Ishan Mall', 'ईशान मल्ल')}</Text3D>
                <div className="space-y-2 mt-2">
                  <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><GraduationCap size={16} className="text-cyan-400 shrink-0" /> <Text3D as="span" depth={1} color="text-slate-200">{t('B.Tech CSE (2024-2027), AKTU', 'बी.टेक सीएसई (2024-2027), AKTU')}</Text3D></p>
                  <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><Award size={16} className="text-pink-400 shrink-0" /> <Text3D as="span" depth={1} color="text-slate-200">{t('Class XII Science (2022)', 'कक्षा १२ विज्ञान (२०२२)')}</Text3D></p>
                  <p className="text-slate-200 text-xs flex items-center gap-2 font-bold"><BookOpen size={16} className="text-blue-400 shrink-0" /> <Text3D as="span" depth={1} color="text-slate-200">{t('Class X (2020)', 'कक्षा १० (२०२०)')}</Text3D></p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-8 order-2 space-y-10 lg:pl-4">
          <motion.article onClick={playUISound} whileHover={!isMobile ? { y: -4, boxShadow: '0px 20px 40px -10px rgba(0,0,0,0.15)' } : {}} className="tts-card p-6 md:p-8 rounded-3xl border shadow-xl backdrop-blur-xl bg-gradient-to-br from-blue-50/90 to-purple-50/90 border-black/5 text-slate-800 transition-all duration-300 cursor-pointer">
            <div className="mb-4"><Text3D as="h2" id="heading-experience" depth={3} className="text-2xl font-black tracking-tight" gradient="from-slate-900 via-blue-900 to-slate-800" shadowColor="#93c5fd">{t('Professional Summary', 'व्यावसायिक सारांश')}</Text3D></div>
            <Text3D as="p" depth={1} color="text-slate-700" className="text-sm md:text-base font-medium leading-relaxed">
              {t('Versatile software engineer experienced in designing, developing, and deploying production-grade Android applications, immersive interactive web platforms, multimedia systems, and scientific visualization experiences. Strongly focused on Kotlin, Jetpack Compose, Material 3, MVVM, Hilt, Room, Coroutines, Flow, WorkManager, MediaStore, Storage Access Framework, Media3/ExoPlayer, and scalable offline-first application architectures. Experienced in building advanced photo, video, audio, document, storage, background-processing, authentication, and local-data workflows with an emphasis on performance, reliability, privacy, maintainability, and responsive user experiences. On the web, proficient in React, JavaScript, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, WebGL/WebGL2, GSAP, and Firebase, creating responsive 2.5D/3D interfaces, interactive visualizations, and browser-based experiences. Also experienced with scientific and astrophysics visualization, mathematical and physics-based modeling, astronomical calculations, and interactive simulations covering stellar and compact-object systems. Familiar with on-device machine learning and computer-vision technologies including TensorFlow Lite/LiteRT, MediaPipe, Google ML Kit, and OpenCV, along with Git/GitHub, Gradle, Firebase deployment, Google Play Console, testing, debugging, security, SEO, technical documentation, and end-to-end application release workflows.', 'एक बहुमुखी सॉफ्टवेयर इंजीनियर, जिसे प्रोडक्शन-ग्रेड Android एप्लिकेशन, इमर्सिव इंटरैक्टिव वेब प्लेटफॉर्म, मल्टीमीडिया सिस्टम और वैज्ञानिक विज़ुअलाइज़ेशन अनुभवों को डिजाइन, विकसित और डिप्लॉय करने का अनुभव है। Kotlin, Jetpack Compose, Material 3, MVVM, Hilt, Room, Coroutines, Flow, WorkManager, MediaStore, Storage Access Framework, Media3/ExoPlayer और स्केलेबल ऑफलाइन-फर्स्ट एप्लिकेशन आर्किटेक्चर में मजबूत पकड़। फोटो, वीडियो, ऑडियो, डॉक्यूमेंट, स्टोरेज, बैकग्राउंड प्रोसेसिंग, ऑथेंटिकेशन और लोकल-डेटा सिस्टम विकसित करने का अनुभव, जिसमें परफॉर्मेंस, विश्वसनीयता, प्राइवेसी, मेंटेनबिलिटी और रिस्पॉन्सिव यूज़र एक्सपीरियंस पर विशेष ध्यान दिया जाता है। वेब डेवलपमेंट में React, JavaScript, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, WebGL/WebGL2, GSAP और Firebase के माध्यम से रिस्पॉन्सिव 2.5D/3D इंटरफेस, इंटरैक्टिव विज़ुअलाइज़ेशन और ब्राउज़र-आधारित अनुभव विकसित करने में सक्षम। Scientific और astrophysics visualization, mathematical एवं physics-based modeling, astronomical calculations तथा stellar और compact-object systems पर आधारित interactive simulations का भी अनुभव। TensorFlow Lite/LiteRT, MediaPipe, Google ML Kit और OpenCV जैसी on-device machine learning एवं computer-vision technologies के साथ कार्य करने का अनुभव, साथ ही Git/GitHub, Gradle, Firebase deployment, Google Play Console, testing, debugging, security, SEO, technical documentation और end-to-end application release workflows में व्यावहारिक दक्षता।')}
            </Text3D>
          </motion.article>
        </div>
      </motion.div>
    </section>
  );
};

const UnifiedDatabase = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const filters = ['ALL', 'Websites', 'Website Games', 'Android', 'Extensions'];
  const allItems = [
    {
      title: 'GalleryBox', type: 'App', category: 'Android',
      desc: t('Large-scale multi-domain multimedia platform combining Gallery, Stories, Trash lifecycles, Duo Music Player, Radio, and Video processing tools.', 'गैलरी, स्टोरीज़, ट्रैश लाइफ़साइकिल, डुओ म्यूज़िक प्लेयर, रेडियो और वीडियो प्रोसेसिंग टूल के संयोजन वाला बड़े पैमाने का मल्टी-डोमेन मल्टीमीडिया प्लेटफॉर्म।'),
      tags: ['Android'], icon: <Camera size={24} className="text-pink-500" />, url: 'https://play.google.com/store/apps/details?id=com.gallerybox'
    },
    {
      title: 'Ananta Brahmanda', type: 'App', category: 'Android',
      desc: t('Spiritual and cosmic knowledge platform combining Vedic ephemeris with exact alarms, notifications, and persistent location background services.', 'सटीक अलार्म, सूचनाओं और स्थान पृष्ठभूमि सेवाओं के साथ वैदिक पंचांग के संयोजन वाला आध्यात्मिक और ब्रह्मांडीय ज्ञान मंच।'),
      tags: ['Android'], icon: <Globe size={24} className="text-purple-500" />, url: 'https://play.google.com/store/apps/details?id=com.brahmanda'
    },
    {
      title: 'ResumeMakers', type: 'App', category: 'Android',
      desc: t('Comprehensive offline Android resume creator utilizing Apache POI for Excel and document processing, local DB, and FileProvider export infrastructure.', 'एक्सेल और दस्तावेज़ प्रसंस्करण के लिए अपाचे POI का उपयोग करने वाला व्यापक ऑफ़लाइन एंड्रॉइड बायोडाटा निर्माता।'),
      tags: ['Android'], icon: <Layers size={24} className="text-blue-500" />, url: 'https://play.google.com/store/apps/details?id=com.ishanmall.resumemaker'
    },
    {
      title: 'Ananta Gita', type: 'App', category: 'Android',
      desc: t('Deeply immersive multilingual scripture reader covering the complete 18 Adhyayas. Translates Sanskrit source text into Hindi and English.', 'संपूर्ण 18 अध्यायों को कवर करने वाला गहराई से इमर्सिव बहुभाषी शास्त्र पाठक। संस्कृत को हिंदी और अंग्रेजी में अनुवाद करता है।'),
      tags: ['Android'], icon: <BookOpen size={24} className="text-orange-500" />, url: 'https://play.google.com/store/apps/details?id=com.anantagita'
    },
    {
      title: 'Water Ejector',
      type: 'App',
      category: 'Android',
      desc: t('A sharply focused offline Android utility leveraging modern Compose UI architecture, interactive Lottie animations, and window adjustments.', 'आधुनिक कंपोज़ यूआई आर्किटेक्चर, इंटरैक्टिव लोटी एनिमेशन और विंडो समायोजन का लाभ उठाने वाली ऑफ़लाइन एंड्रॉइड उपयोगिता।'),
      tags: ['Android'],
      icon: <Smartphone size={24} className="text-cyan-500" />,
      url: 'https://play.google.com/store/apps/details?id=com.waterejector'
    },
    {
      title: 'Cosmic Codex', type: 'Simulator', category: 'Websites',
      desc: t('An interactive 3D astrophysical simulator featuring Black Holes, Neutron Stars, and cosmic environments built on React Three Fiber.', 'रिएक्ट थ्री फाइबर पर निर्मित ब्लैक होल, न्यूट्रॉन स्टार और ब्रह्मांडीय वातावरण की विशेषता वाला एक इंटरैक्टिव 3D खगोल भौतिकी सिम्युलेटर।'),
      tags: ['Websites', 'Simulator', 'Web3D'], icon: <Orbit size={24} className="text-indigo-500" />, url: 'https://cosmic-codex-14559.web.app/'
    },
    {
      title: 'Premium Portfolio 3D', type: 'Web3D', category: 'Websites',
      desc: t('Immersive interactive portfolio experience featuring a scroll-driven racing-car rig, dynamic particles, physics velocity, and bloom.', 'स्क्रॉल-संचालित रेसिंग-कार, गतिशील कणों और भौतिकी वेग की विशेषता वाला इमर्सिव इंटरैक्टिव पोर्टफोलियो अनुभव।'),
      tags: ['Websites'], icon: <MonitorSmartphone size={24} className="text-pink-500" />, url: 'https://portfolio-b1973.web.app/'
    },
    {
      title: 'Gaystiny', type: 'Prank', category: 'Websites',
      desc: t('A humorous interactive prank questionnaire with animated transitions, dynamic form states, and playful fictional results.', 'हास्यपूर्ण काल्पनिक परिणामों और एनिमेटेड ट्रांज़िशन के साथ एक इंटरैक्टिव प्रैंक प्रश्नावली वेबसाइट।'),
      tags: ['Websites', 'Prank', 'Entertainment'], icon: <SmilePlus size={24} className="text-yellow-500" />, url: 'https://gaystiny-a5016.web.app/'
    },
    {
      title: 'Mandir Dharshan', type: 'Web', category: 'Websites',
      desc: t('Large-scale visual temple knowledge catalogue heavily driven by structured local data, featuring custom location searches and dark mode.', 'कस्टम स्थान खोजों और डार्क मोड की विशेषता वाला संरचित स्थानीय डेटा द्वारा संचालित बड़े पैमाने का दृश्य मंदिर ज्ञान कैटलॉग।'),
      tags: ['Websites'], icon: <Globe size={24} className="text-orange-500" />, url: 'https://mandir-dharshan.web.app/'
    },
    {
      title: 'Who Is God?',
      type: 'Web',
      category: 'Websites',
      desc: t(
        'An interactive spiritual knowledge platform exploring the concept of God, divine philosophies, Vedic perspectives, and interconnected aspects of Hindu philosophy.',
        'ईश्वर की अवधारणा, दिव्य दर्शन, वैदिक दृष्टिकोण और हिंदू दर्शन के विभिन्न परस्पर जुड़े पहलुओं को समझने वाला एक इंटरैक्टिव आध्यात्मिक ज्ञान मंच।'
      ),
      tags: ['Websites', 'Spirituality', 'Hindu Philosophy', 'Vedic Knowledge'],
      icon: <BookOpen size={24} className="text-amber-500" />,
      url: 'https://who-is-god.web.app/'
    },
    {
      title: '3D Ludo Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D Ludo browser game featuring smart AI opponents, local multiplayer modes, and 3D dice gameplay.',
        'स्मार्ट AI विरोधियों, लोकल मल्टीप्लेयर मोड और 3D पासे की विशेषता वाला इंटरैक्टिव 3D लूडो ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'AI', 'Board Game'],
      icon: <Gamepad2 size={24} className="text-emerald-500" />,
      url: 'https://ludo-bf2b4.web.app/'
    },
    {
      title: '3D Carrom Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D Carrom board browser game built with realistic striker physics and responsive PC and mobile controls.',
        'यथार्थवादी स्ट्राइकर भौतिकी और रिस्पॉन्सिव पीसी व मोबाइल नियंत्रण के साथ बनाया गया इंटरैक्टिव 3D कैरम बोर्ड ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Physics', 'Board Game'],
      icon: <Gamepad2 size={24} className="text-amber-500" />,
      url: 'https://carrom-9315f.web.app/'
    },
    {
      title: '3D Chess Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D Chess browser game featuring challenging computer AI difficulty levels and local two-player mode.',
        'चुनौतीपूर्ण कंप्यूटर AI कठिनाई स्तरों और लोकल टू-प्लेयर मोड की विशेषता वाला इंटरैक्टिव 3D शतरंज ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'AI', 'Strategy'],
      icon: <Gamepad2 size={24} className="text-purple-500" />,
      url: 'https://chess-27194.web.app/'
    },
    {
      title: '3D Tic-Tac-Toe Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D Tic-Tac-Toe browser game featuring an unbeatable Minimax AI, local 2-player mode, neon-noir visuals, particle effects, and Web Audio SFX.',
        'अनबीटेबल मिनिमैक्स AI, लोकल 2-प्लेयर मोड, नियॉन-नॉयर विजुअल्स, पार्टिकल इफेक्ट्स और वेब ऑडियो SFX के साथ इंटरैक्टिव 3D टिक-टैक-टो ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Minimax AI', 'Game'],
      icon: <Gamepad2 size={24} className="text-cyan-500" />,
      url: 'https://tic-tac-toe-2fa6d.web.app/'
    },
    {
      title: '3D Business Board Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D Business Tycoon board browser game featuring property trading, strategic gameplay, and immersive 3D visuals.',
        'प्रॉपर्टी ट्रेडिंग, रणनीतिक गेमप्ले और इमर्सिव 3D विजुअल्स की विशेषता वाला इंटरैक्टिव 3D बिज़नेस टाइकून बोर्ड ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Board Game', 'Strategy'],
      icon: <Gamepad2 size={24} className="text-yellow-500" />,
      url: 'https://bussiness-tycoon-6ec83.web.app/'
    },
    {
      title: '3D Indian Chess',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Classic Indian chess reimagined in 3D, celebrating ancient traditions with strategic gameplay and authentic heritage-inspired visuals.',
        'प्राचीन परंपराओं को जीवंत करता 3D भारतीय शतरंज, जिसमें रणनीतिक गेमप्ले और पारंपरिक विरासत से प्रेरित विजुअल्स हैं।'
      ),
      tags: ['Website Games', '3D Game', 'Indian Tradition', 'Strategy'],
      icon: <Gamepad2 size={24} className="text-amber-500" />,
      url: 'https://indian-chess-bc1e1.web.app/'
    },
    {
      title: '3D Pachisi',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Traditional ancient Indian Pachisi board game brought to life in 3D, blending royal heritage with classic dice-and-move gameplay.',
        'प्राचीन भारतीय पारंपरिक पचीसी बोर्ड गेम का 3D रूप, जो शाही विरासत और क्लासिक पासे के गेमप्ले को एक साथ लाता है।'
      ),
      tags: ['Website Games', '3D Game', 'Indian Tradition', 'Board Game'],
      icon: <Gamepad2 size={24} className="text-orange-500" />,
      url: 'https://pachisi-c241a.web.app/'
    },
    {
      title: '3D Sudoku',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Engaging 3D Sudoku puzzle browser game designed to test logic and number-placement skills in an interactive 3D environment.',
        'इंटरैक्टिव 3D वातावरण में तर्क और संख्या-पहेली कौशल को परखने के लिए डिज़ाइन किया गया आकर्षक 3D सुडोकू ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Puzzle', 'Logic'],
      icon: <Gamepad2 size={24} className="text-blue-500" />,
      url: 'https://sudoku-ebba7.web.app/'
    },
    {
      title: 'InstaSwift',
      type: 'Chrome Extension',
      category: 'Extensions',
      desc: t(
        'Chrome extension to download Instagram posts, reels, and stories quickly and directly from the browser.',
        'ब्राउज़र से सीधे इंस्टाग्राम पोस्ट, रील्स और स्टोरीज़ डाउनलोड करने के लिए क्रोम एक्सटेंशन।'
      ),
      tags: ['Extensions', 'Chrome Extension', 'Instagram', 'Manifest V3'],
      icon: <Puzzle size={24} className="text-pink-600" />,
      url: 'https://github.com/ishanmall/InstaSwift'
    },
    {
      title: 'FacebookSwift',
      type: 'Chrome Extension',
      category: 'Extensions',
      desc: t(
        'Chrome extension to download Facebook posts, reels, and stories directly from the browser.',
        'ब्राउज़र से सीधे फेसबुक पोस्ट, रील्स और स्टोरीज़ डाउनलोड करने के लिए क्रोम एक्सटेंशन।'
      ),
      tags: ['Extensions', 'Chrome Extension', 'Facebook', 'Manifest V3'],
      icon: <Puzzle size={24} className="text-blue-600" />,
      url: 'https://github.com/ishanmall/FacebookSwift'
    },
    {
      title: '3D Snake Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Classic arcade Snake reimagined in 3D with smooth controls, dynamic growth mechanics, and immersive 3D visuals.',
        'स्मूथ कंट्रोल्स, डायनामिक ग्रोथ मैकेनिक्स और इमर्सिव 3D विजुअल्स के साथ 3D में फिर से तैयार किया गया क्लासिक आर्केड स्नेक गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Arcade', 'Game'],
      icon: <Gamepad2 size={24} className="text-green-500" />,
      url: 'https://snake-d9f59.web.app/'
    },
    {
      title: '3D 2048 Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Interactive 3D 2048 number-merging puzzle browser game combining strategic tile sliding with sleek 3D animations.',
        'रणनीतिक टाइल स्लाइडिंग और आकर्षक 3D एनिमेशन के संयोजन वाला इंटरैक्टिव 3D 2048 नंबर-मर्जिंग पज़ल ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Puzzle', 'Logic'],
      icon: <Gamepad2 size={24} className="text-rose-500" />,
      url: 'https://classic-2048-1fa97.web.app/'
    },
    {
      title: '3D Air Hockey Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Fast-paced 3D Air Hockey browser game featuring responsive striker physics, smart AI opponent, and competitive arcade action.',
        'रिस्पॉन्सिव स्ट्राइकर भौतिकी, स्मार्ट AI प्रतिद्वंद्वी और प्रतिस्पर्धी आर्केड एक्शन की विशेषता वाला तेज़-तर्रार 3D एयर हॉकी ब्राउज़र गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Physics', 'Arcade'],
      icon: <Gamepad2 size={24} className="text-cyan-500" />,
      url: 'https://air-hockey-14d65.web.app/'
    },
    {
      title: '3D Checkers Game',
      type: 'Web Game',
      category: 'Website Games',
      desc: t(
        'Classic Checkers board game brought into 3D with tactical diagonal captures, smart AI, and immersive 3D board visuals.',
        'रणनीतिक चालों, स्मार्ट AI और इमर्सिव 3D बोर्ड विजुअल्स के साथ 3D में प्रस्तुत क्लासिक चेकर्स बोर्ड गेम।'
      ),
      tags: ['Website Games', '3D Game', 'Board Game', 'Strategy'],
      icon: <Gamepad2 size={24} className="text-red-500" />,
      url: 'https://checkers-89ecf.web.app/'
    },
    {
  title: '3D Infinite Runner',
  type: 'Web Game',
  category: 'Website Games',
  desc: t(
    'An immersive 3D infinite running game featuring endless obstacle courses, dynamic gameplay, and an exciting running adventure.',
    'अनंत बाधाओं, गतिशील गेमप्ले और रोमांचक दौड़ के अनुभव के साथ एक इमर्सिव 3D इनफिनिट रनिंग गेम।'
  ),
  tags: ['Website Games', '3D Game', 'Infinite Runner', 'Arcade'],
  icon: <Gamepad2 size={24} className="text-purple-500" />,
  url: 'https://infinite-chase.web.app/'
},
 {
  title: '3D Doodle Jump',
  type: 'Web Game',
  category: 'Website Games',
  desc: t(
    'A 3D take on the classic Doodle Jump game featuring endless platform jumping, challenging obstacles, and exciting vertical gameplay.',
    'अनंत प्लेटफॉर्म जंपिंग, चुनौतीपूर्ण बाधाओं और रोमांचक वर्टिकल गेमप्ले के साथ क्लासिक डूडल जंप का 3D संस्करण।'
  ),
  tags: ['Website Games', '3D Game', 'Doodle Jump', 'Arcade'],
  icon: <Gamepad2 size={24} className="text-green-500" />,
  url: 'https://doodle-jump-96a59.web.app/'
},
{
  title: '3D Flappy Bird',
  type: 'Web Game',
  category: 'Website Games',
  desc: t(
    'A 3D version of the classic Flappy Bird arcade game, featuring precise flying controls, challenging obstacles, and endless gameplay.',
    'सटीक उड़ान नियंत्रण, चुनौतीपूर्ण बाधाओं और अनंत गेमप्ले के साथ क्लासिक फ्लैपी बर्ड आर्केड गेम का 3D संस्करण।'
  ),
  tags: ['Website Games', '3D Game', 'Flappy Bird', 'Arcade'],
  icon: <Gamepad2 size={24} className="text-yellow-500" />,
  url: 'https://flappy-bird-10665.web.app/'
},
{
  title: '3D Rubik\'s Cube Solver',
  type: 'Web Game',
  category: 'Website Games',
  desc: t(
    'An interactive 3D Rubik\'s Cube solver featuring realistic cube rotations, interactive controls, and puzzle-solving functionality.',
    'यथार्थवादी क्यूब रोटेशन, इंटरैक्टिव कंट्रोल और पज़ल सॉल्विंग सुविधाओं वाला 3D रूबिक क्यूब सॉल्वर।'
  ),
  tags: ['Website Games', '3D Game', 'Rubik\'s Cube', 'Puzzle', 'Solver'],
  icon: <Gamepad2 size={24} className="text-blue-500" />,
  url: 'https://rubiks-49a51.web.app/'
},
    {
      title: 'WhatsAppSwift',
      type: 'Chrome Extension',
      category: 'Extensions',
      desc: t(
        'Chrome extension to download WhatsApp statuses quickly and directly from WhatsApp Web.',
        'व्हाट्सएप वेब से सीधे व्हाट्सएप स्टेटस डाउनलोड करने के लिए क्रोम एक्सटेंशन।'
      ),
      tags: ['Extensions', 'Chrome Extension', 'WhatsApp', 'Manifest V3'],
      icon: <Puzzle size={24} className="text-green-600" />,
      url: 'https://github.com/ishanmall/WhatsAppSwift'
    }
  ];

  const filteredItems = allItems.filter(item => {
    const filterMatch = activeFilter === 'ALL' || item.category === activeFilter || item.tags.includes(activeFilter);
    const searchMatch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || item.desc.toLowerCase().includes(searchTerm.toLowerCase()) || item.tags.some(tg => tg.toLowerCase().includes(searchTerm.toLowerCase()));
    return filterMatch && searchMatch;
  });

  const getFilterLabel = (filter) => {
    if (filter === 'Websites') return t('Websites', 'वेबसाइटें');
    if (filter === 'Website Games') return t('Website Games', 'वेबसाइट गेम्स');
    if (filter === 'Android') return t('Android', 'एंड्रॉइड');
    if (filter === 'Extensions') return t('Extensions', 'एक्सटेंशन');
    return filter;
  };

  return (
    <section id="database" aria-labelledby="heading-database" className="py-20 md:py-32 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto will-change-transform">
        <div className="mb-12 text-center md:text-left">
          <Text3D as="h2" id="heading-database" depth={6} className="tts-card text-4xl md:text-5xl font-black tracking-tight cursor-pointer" color="text-slate-900" shadowColor="#cbd5e1">{t('Global Database', 'ग्लोबल डेटाबेस')}</Text3D>
          <Text3D as="p" depth={1} className="tts-card mt-3 text-sm md:text-base font-bold text-slate-500 max-w-2xl">{t('Explore the complete repository of projects, web applications, browser games, and technical architectures.', 'प्रोजेक्ट्स, वेब एप्लिकेशन, ब्राउज़र गेम्स और तकनीकी आर्किटेक्चर की पूरी रिपॉजिटरी का अन्वेषण करें।')}</Text3D>
        </div>
        <div className="relative max-w-3xl mb-8 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Search className="text-slate-400 group-focus-within:text-pink-500 transition-colors" size={20} /></div>
          <input type="text" aria-label="Search projects" placeholder={t('Search projects, technologies, architectures...', 'प्रोजेक्ट्स, तकनीक, आर्किटेक्चर खोजें...')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm md:text-base font-medium text-slate-900 placeholder-slate-400 shadow-sm transition-all" />
        </div>
        <div className="flex flex-wrap gap-2 mb-12">
          {filters.map((filter) => (
            <motion.button key={filter} onClick={() => { playUISound(); setActiveFilter(filter); }} whileHover={{ y: -3, boxShadow: '0 8px 15px -3px rgba(0,0,0,0.1)' }} whileTap={{ y: 0, boxShadow: 'none' }} className={`tts-card px-4 py-2 rounded-full text-xs font-bold transition-all border flex items-center gap-2 ${activeFilter === filter ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-transparent shadow-md' : 'bg-white/90 text-slate-700 hover:bg-white border-slate-200 shadow-sm'}`}>
              {filter === 'ALL' && <Filter size={14} />} <Text3D depth={1} color="currentColor">{getFilterLabel(filter)}</Text3D>
            </motion.button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => {
                const CardComponent = item.url ? motion.a : motion.article;
                const linkProps = item.url ? { href: item.url, target: '_blank', rel: 'noopener noreferrer', title: `${item.title} — ${item.type} by Ishan Mall` } : {};
                return (
                  <CardComponent {...linkProps} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }} key={item.title} onClick={playUISound} whileHover={!isMobile ? { y: -8, boxShadow: '0px 25px 40px -10px rgba(0,0,0,0.15)' } : {}} className={`tts-card flex flex-col p-6 md:p-8 rounded-3xl border shadow-lg backdrop-blur-xl bg-white/80 border-black/5 h-full transition-all group ${item.url ? 'cursor-pointer' : ''}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-2xl w-fit border border-slate-100 shadow-sm group-hover:scale-105 transition-transform">{item.icon}</div>
                      {item.url ? <ArrowUpRight className="text-slate-300 group-hover:text-pink-500 transition-colors link-indicator" /> : <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 bg-slate-100 text-slate-500 rounded-lg"><Text3D depth={1} color="text-slate-500">{item.type}</Text3D></span>}
                    </div>
                    <div className="mb-2"><Text3D as="h3" depth={3} className="text-xl font-black" color="text-slate-900" shadowColor="#cbd5e1">{item.title}</Text3D></div>
                    <Text3D as="p" depth={1} color="text-slate-600" className="text-sm font-medium mb-6 flex-1 leading-relaxed">{item.desc}</Text3D>
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {item.tags.slice(0, 4).map(tag => <span key={tag} className="text-[10px] font-bold px-2 py-1 bg-white border border-slate-200 text-slate-600 rounded-md"><Text3D depth={1} color="text-slate-600">{tag}</Text3D></span>)}
                    </div>
                  </CardComponent>
                );
              })
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full py-20 text-center flex flex-col items-center">
                <Search size={48} className="text-slate-300 mb-4" />
                <Text3D as="h3" depth={2} className="tts-card text-2xl font-black text-slate-800">{t('No results found', 'कोई परिणाम नहीं मिला')}</Text3D>
                <Text3D as="p" depth={1} className="tts-card text-slate-500 mt-2 font-medium">{t('Try adjusting your search term or filter category.', 'खोज शब्द या फ़िल्टर श्रेणी को बदलने का प्रयास करें।')}</Text3D>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};

const UnderConstructionSection = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const wipApps = [
    { title: 'Ananta Sanatan', tech: 'Kotlin, Compose, Firestore, Room', desc: t('Expansive digital Sanatan knowledge platform backed by heavy cloud infrastructure, persistent local storage, and Google credential integration.', 'अत्यधिक क्लाउड इंफ्रास्ट्रक्चर, स्थायी स्थानीय भंडारण और Google क्रेडेंशियल एकीकरण द्वारा समर्थित व्यापक डिजिटल सनातन ज्ञान मंच।'), icon: <ShieldCheck size={20} className="text-red-500" />, url: 'https://github.com/ishanmall/AnantaSanatan' }
  ];
  const wipWeb = [
    { title: 'Portfolio Website', tech: 'React, TypeScript, Three.js, Firebase', desc: t('Robust full-stack web portfolio architecture combining React, GSAP animations, 3D WebGL scenes, and Firebase Serverless backends.', 'रिएक्ट, GSAP एनिमेशन, 3D WebGL दृश्यों और फायरबेस सर्वरलेस बैकएंड के संयोजन वाला मजबूत वेब पोर्टफोलियो आर्किटेक्चर।'), icon: <MonitorSmartphone size={20} className="text-indigo-500" />, url: 'https://github.com/ishanmall/Portfolio-Website' }
  ];

  return (
    <section id="lab" aria-labelledby="heading-lab" className="py-20 md:py-32 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto will-change-transform">
        <div className="tts-card mb-14 flex flex-col md:flex-row items-center gap-4 cursor-pointer" onClick={playUISound}>
          <div className="p-4 bg-[#fff9cc] rounded-[1.25rem] border border-[#fce96a] shadow-sm"><Wrench size={32} className="text-[#d97706]" /></div>
          <div>
            <h2 id="heading-lab" className="text-4xl md:text-5xl font-black tracking-tight text-slate-900" style={{ textShadow: '2px 2px 0px #fce96a' }}>{t('In The Lab', 'प्रयोगशाला में')}</h2>
            <Text3D as="p" depth={1} className="mt-2 text-sm md:text-base font-bold text-[#d97706] flex items-center gap-2 justify-center md:justify-start"><Clock size={16} /> {t('Work in Progress & Active Architecture', 'प्रगतिरत कार्य एवं सक्रिय आर्किटेक्चर')}</Text3D>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h3 className="tts-card text-[17px] font-black text-slate-800 mb-6 flex items-center gap-2 cursor-pointer" onClick={playUISound}><Smartphone size={18} className="text-pink-500" /> <Text3D depth={1} as="span">{t('Mobile Applications', 'मोबाइल एप्लिकेशन')}</Text3D></h3>
            <div className="space-y-4">
              {wipApps.map((app, idx) => {
                const CardComp = app.url ? motion.a : motion.article;
                const props = app.url ? { href: app.url, target: '_blank', rel: 'noopener noreferrer', title: `${app.title} on GitHub` } : {};
                return (
                  <CardComp {...props} key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.1 }} onClick={playUISound} whileHover={!isMobile ? { y: -4, boxShadow: '0px 15px 30px -10px rgba(0,0,0,0.1)' } : {}} className={`tts-card block w-full p-6 rounded-3xl border shadow-sm backdrop-blur-xl bg-white/90 border-slate-200 relative overflow-hidden group ${app.url ? 'cursor-pointer active:scale-[0.98]' : ''} transition-all`}>
                    <div className="absolute top-0 right-0 p-4 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      {app.url && <ArrowUpRight size={14} className="text-slate-400 group-hover:text-pink-500 link-indicator" />}
                      <Settings size={12} className="animate-spin-slow text-slate-400" /><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400"><Text3D depth={1} color="text-slate-400">WIP</Text3D></span>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl shrink-0 group-hover:scale-105 transition-transform">{app.icon}</div>
                      <div className="pr-12"><Text3D as="h4" depth={2} className="text-lg font-black text-slate-900 leading-tight mb-1">{app.title}</Text3D><Text3D as="p" depth={1} className="text-xs font-mono font-bold text-slate-500 mb-3">{app.tech}</Text3D><Text3D as="p" depth={1} className="text-[13px] font-medium text-slate-600 leading-relaxed">{app.desc}</Text3D></div>
                    </div>
                  </CardComp>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="tts-card text-[17px] font-black text-slate-800 mb-6 flex items-center gap-2 cursor-pointer" onClick={playUISound}><Globe size={18} className="text-blue-500" /> <Text3D depth={1} as="span">{t('Web Platforms', 'वेब प्लेटफॉर्म')}</Text3D></h3>
            <div className="space-y-4">
              {wipWeb.map((web, idx) => {
                const CardComp = web.url ? motion.a : motion.article;
                const props = web.url ? { href: web.url, target: '_blank', rel: 'noopener noreferrer', title: `${web.title} on GitHub` } : {};
                return (
                  <CardComp {...props} key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: idx * 0.1 }} onClick={playUISound} whileHover={!isMobile ? { y: -4, boxShadow: '0px 15px 30px -10px rgba(0,0,0,0.1)' } : {}} className={`tts-card block w-full p-6 rounded-3xl border shadow-sm backdrop-blur-xl bg-white/90 border-slate-200 relative overflow-hidden group ${web.url ? 'cursor-pointer active:scale-[0.98]' : ''} transition-all`}>
                    <div className="absolute top-0 right-0 p-4 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      {web.url && <ArrowUpRight size={14} className="text-slate-400 group-hover:text-pink-500 link-indicator" />}
                      <Settings size={12} className="animate-spin-slow text-slate-400" /><span className="text-[10px] font-bold uppercase tracking-widest text-slate-400"><Text3D depth={1} color="text-slate-400">WIP</Text3D></span>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl shrink-0 group-hover:scale-105 transition-transform">{web.icon}</div>
                      <div className="pr-12"><Text3D as="h4" depth={2} className="text-lg font-black text-slate-900 leading-tight mb-1">{web.title}</Text3D><Text3D as="p" depth={1} className="text-xs font-mono font-bold text-slate-500 mb-3">{web.tech}</Text3D><Text3D as="p" depth={1} className="text-[13px] font-medium text-slate-600 leading-relaxed">{web.desc}</Text3D></div>
                    </div>
                  </CardComp>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

const TechMatrixSection = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const domains = [
    { domain: 'Android Development', techs: ['Kotlin', 'Java', 'Android SDK', 'AndroidX', 'Jetpack Compose', 'Material 3', 'XML', 'Lifecycle', 'ViewModel', 'Navigation Component', 'Paging'] },
    { domain: 'Compose UI', techs: ['Jetpack Compose', 'Material 3', 'Composable Architecture', 'State Management', 'StateFlow', 'LazyColumn', 'LazyRow', 'LazyVerticalGrid', 'Animations', 'Gestures', 'Drag & Drop', 'Responsive UI', 'Dark / Light Theme'] },
    { domain: 'Architecture', techs: ['MVVM', 'Clean Architecture', 'Repository Pattern', 'Dependency Injection', 'Hilt', 'KSP', 'KAPT', 'ViewModel', 'State Management', 'Reactive Architecture'] },
    { domain: 'Database', techs: ['Room ORM', 'SQLite', 'DAO', 'Entities', 'Repositories', 'Room + Flow', 'Room Paging', 'Local Persistence', 'Database Migrations', 'DataStore'] },
    { domain: 'Storage', techs: ['MediaStore API', 'Storage Access Framework', 'Scoped Storage', 'FileProvider', 'Local File Management', 'SD Card Storage', 'Media Metadata', 'File Hashing', 'Duplicate Detection'] },
    { domain: 'Multimedia', techs: ['Media3', 'ExoPlayer', 'Media3 Transformer', 'Android Media APIs', 'Video Playback', 'Video Processing', 'Video Export', 'Audio Playback', 'Background Playback', 'Audio Effects'] },
    { domain: 'Audio', techs: ['Music Player', 'Media3 Audio', 'Equalizer', 'Bass Boost', 'Virtualizer', 'Queue Management', 'Shuffle', 'Repeat', 'Sleep Timer', 'Duo Music Player', 'Radio Playback'] },
    { domain: 'Video', techs: ['Video Player', 'Video Editor', 'Media3 Transformer', 'Video Rotation', 'Video Seeking', 'Video Thumbnails', 'Video Processing', 'Video Export', 'Media Selection'] },
    { domain: 'Web Development', techs: ['React', 'React 19', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'JSX', 'React Hooks', 'Component Architecture', 'Responsive Web Design'] },
    { domain: 'Frontend', techs: ['React', 'Vite', 'Tailwind CSS', 'PostCSS', 'Responsive Design', 'Dark Mode', 'Light Mode', 'Interactive UI', 'Search UX', 'Modal Interfaces', 'LocalStorage'] },
    { domain: '3D Web', techs: ['Three.js', 'React Three Fiber', 'React Three Drei', '3D Scenes', '3D Objects', 'Camera Systems', '3D Interaction', 'Responsive 3D', '3D Navigation'] },
    { domain: 'Graphics', techs: ['WebGL', 'WebGL2', 'GLSL', 'Shaders', 'GSAP', 'Framer Motion', 'Lottie', 'Canvas', 'Hardware-Accelerated Graphics'] },
    { domain: 'UI / UX', techs: ['Material Design', 'Material 3', '2.5D UI', 'HUD Interfaces', 'Responsive Layouts', 'Accessibility', 'Animations', 'Interactive Navigation', 'Gesture UX', 'Dark / Light Themes', 'Mobile-First Design'] },
    { domain: 'Firebase', techs: ['Firebase Authentication', 'Firebase Analytics', 'Cloud Firestore', 'Realtime Database', 'Remote Config', 'Firebase Hosting', 'Firebase CLI', 'Firebase Configuration'] },
    { domain: 'Cloud & Backend', techs: ['Firebase', 'Firestore', 'Realtime Database', 'Authentication', 'REST APIs', 'OkHttp', 'Cloud Data', 'Serverless Architecture', 'Network State Handling'] },
    { domain: 'Authentication', techs: ['Firebase Auth', 'Email / Password Auth', 'Google Sign-In', 'Credential Manager', 'Google Identity', 'Authentication State', 'Login / Signup', 'Secure Access'] },
    { domain: 'AI / Machine Learning', techs: ['TensorFlow Lite', 'LiteRT', 'On-Device ML', 'MediaPipe', 'Google ML Kit', 'OpenCV', 'Computer Vision', 'Image Classification', 'Image Embeddings', 'Segmentation'] },
    { domain: 'Computer Vision', techs: ['Face Detection', 'Text Recognition', 'Barcode Scanning', 'Pose Detection', 'Image Processing', 'OpenCV', 'MediaPipe', 'ML Kit', 'MobileFaceNet'] },
    { domain: 'Scientific Computing', techs: ['Astrophysics', 'Physics Modeling', 'Mathematical Modeling', 'Scientific Visualization', 'Astronomical Calculations', 'Physical Constants', 'Relativistic Concepts', 'Stellar Physics', 'Compact Object Physics'] },
    { domain: 'Astrophysics Simulation', techs: ['White Dwarf Models', 'Brown Dwarf Models', 'Neutron Star Models', 'Pulsar Models', 'Magnetar Models', 'Black Hole Models', 'White Hole Concepts', 'Quasar Models', 'Theoretical Physics', 'Interactive Simulations'] },
    { domain: 'Astronomy & Location', techs: ['SunCalc', 'Astronomical Calculations', 'Location APIs', 'Google Play Services Location', 'Latitude / Longitude', 'Time-Based Calculations', 'Location-Aware Applications'] },
    { domain: 'Data & Serialization', techs: ['JSON', 'Gson', 'Kotlin Serialization', 'XML', 'Structured Data', 'Data Modeling', 'Large Dataset Handling'] },
    { domain: 'Document Processing', techs: ['Apache POI', 'POI OOXML', 'Excel Processing', 'Streaming Excel Reader', 'DocumentFile', 'Document Generation', 'File Processing', 'Resume Generation'] },
    { domain: 'Background Processing', techs: ['WorkManager', 'Hilt Worker', 'Coroutines', 'Background Tasks', 'Periodic Tasks', 'Media Synchronization', 'Story Generation', 'Scheduled Processing', 'Maintenance Jobs'] },
    { domain: 'Android System', techs: ['Foreground Services', 'Background Services', 'Wake Locks', 'Boot Receivers', 'Exact Alarms', 'Notifications', 'Full-Screen Intents', 'Vibration', 'Wallpaper APIs', 'Media Services'] },
    { domain: 'Networking', techs: ['OkHttp', 'HTTP Networking', 'REST APIs', 'Firebase Networking', 'Firestore', 'Realtime Database', 'Internet Radio', 'Network State'] },
    { domain: 'Git & Version Control', techs: ['Git', 'GitHub', 'Git Branching', 'Pull / Push', 'Commit Management', 'Repository Management', 'README Documentation', 'GitHub Workflows'] },
    { domain: 'Build & Tooling', techs: ['Gradle', 'Gradle Kotlin DSL', 'Android Gradle Plugin', 'KSP', 'KAPT', 'Java 17', 'Vite', 'npm', 'PostCSS', 'Oxlint'] },
    { domain: 'Testing & Debugging', techs: ['Unit Testing', 'UI Testing', 'Android Studio Profiler', 'Logcat', 'Runtime Debugging', 'Performance Debugging', 'Browser DevTools', 'WebGL Debugging', 'Gradle Debugging', 'Crash Analysis'] },
    { domain: 'Security & Privacy', techs: ['Android Permissions', 'Scoped Storage', 'FileProvider', 'Biometric Authentication', 'App Lock', 'Firebase Security', 'Authentication Security', 'Privacy Architecture', 'Data Safety'] },
    { domain: 'Publishing & Monetization', techs: ['Google Play Console', 'Android App Bundles', 'App Release Management', 'Google AdMob', 'Banner Ads', 'Interstitial Ads', 'Google Play Billing', 'Premium Features', 'App Store Optimization'] },
    { domain: 'Web Deployment & SEO', techs: ['Firebase Hosting', 'Firebase CLI', 'Production Builds', 'npm Build', 'Firebase Deploy', 'robots.txt', 'sitemap.xml', 'Google Search Console', 'Search Indexing', 'Web Metadata', 'Favicon / PWA Assets'] },
    { domain: 'Research & Documentation', techs: ['Scientific Research', 'Technical Documentation', 'Research Methodology', 'Mathematical Modeling', 'Physics Modeling', 'Project Synopsis', 'Project Reports', 'System Architecture Documentation', 'Testing Documentation'] },
    { domain: 'Remote Sensing', techs: ['NASA ARSET', 'NASA Earthdata', 'USGS EarthExplorer', 'ISRO Resources', 'Remote Sensing', 'Hyperspectral Data', 'Earth Science Applications'] },
    { domain: 'Product Development', techs: ['Feature Planning', 'Application Architecture', 'Database Architecture', 'Media Architecture', 'Permission Architecture', 'Security Architecture', 'Monetization Architecture', 'Release Management', 'Technical Documentation'] },
    { domain: 'App Store Optimization', techs: ['Google Play Store', 'ASO', 'App Titles', 'Short Descriptions', 'Long Descriptions', 'Search Keywords', 'Store Metadata', 'App Screenshots', 'Release Optimization'] }
  ];

  return (
    <section id="matrix" aria-labelledby="heading-matrix" className="py-20 md:py-32 px-6 md:px-10 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto pointer-events-auto will-change-transform">
        <div className="mb-12 text-center md:text-left">
          <Text3D as="h2" id="heading-matrix" depth={6} className="tts-card text-3xl md:text-5xl font-black tracking-tight cursor-pointer" color="text-slate-900" shadowColor="#cbd5e1">{t('Technology Matrix', 'प्रौद्योगिकी मैट्रिक्स')}</Text3D>
          <Text3D as="p" depth={1} className="tts-card mt-3 text-sm md:text-base font-bold text-slate-500">{t('A comprehensive mapping of domains to specialized technologies utilized in production.', 'उत्पादन में उपयोग की जाने वाली विशेष तकनीकों के लिए डोमेन का एक व्यापक मानचित्रण।')}</Text3D>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {domains.map((row, idx) => (
            <motion.article key={row.domain} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.4, delay: isMobile ? 0 : (idx % 4) * 0.05 }} onClick={playUISound} whileHover={!isMobile ? { y: -4, boxShadow: '0px 15px 30px -5px rgba(0,0,0,0.15)' } : {}} className="tts-card p-5 border rounded-3xl shadow-md relative group backdrop-blur-xl border-slate-200 bg-white/80 hover:bg-white transition-all duration-300 flex flex-col gap-3 cursor-pointer active:scale-95">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3"><Cpu size={18} className="text-cyan-500 shrink-0" /><Text3D as="h3" depth={2} className="text-base font-black text-slate-800 leading-tight">{row.domain}</Text3D></div>
              <div className="flex flex-wrap gap-1.5">{row.techs.map(tech => <span key={tech} className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600"><Text3D depth={1} color="text-slate-600">{tech}</Text3D></span>)}</div>
            </motion.article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

const CertificationsSection = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const badges = [
    'Introduction to programming in Kotlin', 'Set up Android Studio', 'Build a Basic Layout', 'Kotlin Fundamentals', 'Add a button to an app', 'Interacting with UI and state', 'Android Views and Compose in Views', 'Views in Compose', 'Schedule tasks with WorkManager', 'Store and access data using keys with DataStore', 'Use Room for data persistence', 'Get data from the internet', 'Load and display images from the internet', 'Introduction to SQL', 'Adaptive layouts', 'Navigation in Jetpack Compose', 'Architecture Components', 'Add theme and animation', 'Build a scrollable list', 'More Kotlin fundamentals', 'First Learning Pathway and Quiz badge', 'Android Studio - Panda releases', 'Android SDK Platform Tools', 'Google Cloud Computing'
  ];

  return (
    <section id="credentials" aria-labelledby="heading-credentials" className="py-20 md:py-32 px-6 md:px-10 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto pointer-events-auto will-change-transform">
        <div className="mb-12 text-center md:text-left">
          <Text3D as="h2" id="heading-credentials" depth={6} className="tts-card text-3xl md:text-5xl font-black tracking-tight cursor-pointer" color="text-slate-900" shadowColor="#cbd5e1">{t('Google Credentials', 'गूगल क्रेडेंशियल्स')}</Text3D>
          <Text3D as="p" depth={1} className="tts-card mt-2 text-sm md:text-base font-bold text-slate-500">{t('Google Developer Profile and Cloud credentials.', 'गूगल डेवलपर प्रोफाइल और क्लाउड क्रेडेंशियल्स।')}</Text3D>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {badges.map((badge, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.4, delay: isMobile ? 0 : (i % 4) * 0.05 }} onClick={playUISound} whileHover={!isMobile ? { y: -4, boxShadow: '0px 15px 30px -5px rgba(0,0,0,0.15)' } : {}} className="tts-card p-4 border rounded-2xl shadow-md relative group backdrop-blur-xl border-slate-200 bg-white/80 hover:bg-white transition-all duration-300 flex items-center gap-3 cursor-pointer active:scale-95">
              <Award size={20} className="text-pink-500 shrink-0" /><Text3D as="span" depth={1} className="text-sm font-bold text-slate-800 leading-tight">{badge}</Text3D>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

const TrainingCertificationsSection = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const trainingData = [
    {
      org: t('NASA', 'नासा'),
      courses: [
        t('Fundamentals of Remote Sensing — Module 1: Why Earth Observations?; Module 2: What is Remote Sensing?; Module 3: How Does Remote Sensing Work?; Module 4: How Can I Use Remote Sensing Data?', 'रिमोट सेंसिंग के मूल सिद्धांत — मॉड्यूल 1: पृथ्वी अवलोकन क्यों?; मॉड्यूल 2: रिमोट सेंसिंग क्या है?; मॉड्यूल 3: रिमोट सेंसिंग कैसे काम करता है?; मॉड्यूल 4: मैं रिमोट सेंसिंग डेटा का उपयोग कैसे कर सकता हूं?'),
        t('Fundamentals of Remote Sensing for Air Quality Application — Module 1: Why Use Remote Sensing for Air Quality?; Module 2: What Determines Air Quality?; Module 3: How Do We Measure Air Quality with Remote Sensors?; Module 4: How Can We Use Remote Sensing Data for Air Quality Applications?; Knowledge Check and Survey', 'वायु गुणवत्ता अनुप्रयोग के लिए रिमोट सेंसिंग के मूल सिद्धांत — मॉड्यूल 1: वायु गुणवत्ता के लिए रिमोट सेंसिंग का उपयोग क्यों करें?; मॉड्यूल 2: वायु गुणवत्ता क्या निर्धारित करती है?; मॉड्यूल 3: हम रिमोट सेंसर से वायु गुणवत्ता कैसे मापते हैं?; मॉड्यूल 4: हम वायु गुणवत्ता अनुप्रयोगों के लिए रिमोट सेंसिंग डेटा का उपयोग कैसे कर सकते हैं?; ज्ञान की जांच और सर्वेक्षण'),
        t('Hyperspectral Data for Land and Coastal Systems — Module 1: Overview of Hyperspectral Data; Module 2: Hyperspectral Data for Land Management; Module 3: Hyperspectral Data for Coastal and Ocean Systems', 'भूमि और तटीय प्रणालियों के लिए हाइपरस्पेक्ट्रल डेटा — मॉड्यूल 1: हाइपरस्पेक्ट्रल डेटा का अवलोकन; मॉड्यूल 2: भूमि प्रबंधन के लिए हाइपरस्पेक्ट्रल डेटा; मॉड्यूल 3: तटीय और महासागर प्रणालियों के लिए हाइपरस्पेक्ट्रल डेटा'),
        t('Sustainable Earth Science Applications — Modules 1–3: Earth Observations Applications Pathway from Concept to User Adoption; Partner and End-User Collaboration; Communication Strategies; EO Application Project Management; Community and Societal Benefits; User Impact Evaluation', 'सतत पृथ्वी विज्ञान अनुप्रयोग — मॉड्यूल 1-3: अवधारणा से उपयोगकर्ता अपनाने तक पृथ्वी अवलोकन अनुप्रयोग मार्ग; भागीदार और अंतिम-उपयोगकर्ता सहयोग; संचार रणनीतियां; ईओ अनुप्रयोग परियोजना प्रबंधन; सामुदायिक और सामाजिक लाभ; उपयोगकर्ता प्रभाव मूल्यांकन'),
        t('NASA Open Science 101 — Open Science Principles, Practices, Collaboration, Transparency, Reproducibility, Data Sharing and Open Research Workflows', 'नासा ओपन साइंस 101 — ओपन साइंस सिद्धांत, प्रथाएं, सहयोग, पारदर्शिता, प्रतिलिपि प्रस्तुत करने योग्यता, डेटा साझाकरण और ओपन रिसर्च वर्कफ़्लो'),
        t('NASA Open Science Essentials — Open Science Principles, Practices, Collaboration, Transparency, Reproducibility, Data Sharing and Open Research Workflows', 'नासा ओपन साइंस एसेंशियल्स — ओपन साइंस सिद्धांत, प्रथाएं, सहयोग, पारदर्शिता, प्रतिलिपि प्रस्तुत करने योग्यता, डेटा साझाकरण और ओपन रिसर्च वर्कफ़्लो'),
        t('Introduction to Satellite Remote Sensing for Air Quality Applications — Session 1: Overview of ARSET and Introduction to Satellite Remote Sensing; Session 2: Fundamentals of Remote Sensing Imagery and Tools to Access; Session 3: NASA Aerosol Products for Particulate Matter Air Quality; Session 4: NASA Trace Gas Products; Session 5: Course Overview, Q&A, and Future Satellite Capabilities for Air Quality Monitoring', 'वायु गुणवत्ता अनुप्रयोगों के लिए उपग्रह रिमोट सेंसिंग का परिचय — सत्र 1: ARSET का परिचय और उपग्रह रिमोट सेंसिंग; सत्र 2: रिमोट सेंसिंग इमेजरी के मूल सिद्धांत और डेटा एक्सेस टूल; सत्र 3: पार्टिकुलेट मैटर वायु गुणवत्ता के लिए NASA एयरोसोल उत्पाद; सत्र 4: NASA ट्रेस गैस उत्पाद; सत्र 5: पाठ्यक्रम सारांश, प्रश्नोत्तर और वायु गुणवत्ता निगरानी के लिए भविष्य की उपग्रह क्षमताएँ')
      ],
      icon: <Rocket size={20} className="text-blue-500" />
    },
    {
      org: t('ISRO / IIRS', 'इसरो / आईआईआरएस'),
      courses: [
        t('Aerosols: Measurement, Retrieval and Impacts — Physics & Optics, Aerosol Forcing, Boundary Layer Dynamics, Aerosol Chemistry, Health Impacts, Ground-Based Instrumentation, Remote Sensing Retrieval, Aerosol Modelling, WRF-Chem, CMAQ, GEOS-Chem, AI/ML-based Retrieval, Satellite/AERONET/Reanalysis Data and iAOD Visualization', 'एरोसोल: मापन, पुनर्प्राप्ति और प्रभाव — भौतिकी और प्रकाशिकी, एरोसोल फोर्सिंग, सीमा परत गतिशीलता, एरोसोल रसायन विज्ञान, स्वास्थ्य प्रभाव, ग्राउंड-आधारित उपकरण, रिमोट सेंसिंग पुनर्प्राप्ति, एरोसोल मॉडलिंग, WRF-Chem, CMAQ, GEOS-Chem, AI/ML-आधारित पुनर्प्राप्ति, सैटेलाइट/AERONET/पुनर्विश्लेषण डेटा और iAOD विज़ुअलाइज़ेशन'),
        t('AI/ML for Geodata Analysis — GIS Data Analytics, Data Collection, Data Cleaning, Exploratory Data Analysis, Data Visualization, Statistics, Digital Image Processing, Image Enhancement, Image Restoration, Image Transforms, Image Segmentation, Object Detection, Foundation Models for Geodata, Spatial Data Science, Python Image Processing, Geometric Transformations, Image Filtering, Machine Learning, ANN, Deep Learning, CNN, RNN, Image Classification, Instance & Semantic Segmentation, GeoAI, Agriculture Analytics, Smart Governance, Generative AI, LLMs and NLP for Geodata', 'जियोडेटा विश्लेषण के लिए एआई/एमएल — जीआईएस डेटा एनालिटिक्स, डेटा संग्रह, डेटा क्लीनिंग, एक्सप्लोरेटरी डेटा एनालिसिस, डेटा विज़ुअलाइज़ेशन, सांख्यिकी, डिजिटल इमेज प्रोसेसिंग, इमेज एन्हांसमेंट, इमेज रिस्टोरेशन, इमेज ट्रांसफॉर्म्स, इमेज सेगमेंटेशन, ऑब्जेक्ट डिटेक्शन, जियोडेटा के लिए फाउंडेशन मॉडल, स्थानिक डेटा साइंस, पायथन इमेज प्रोसेसिंग, ज्यामितीय ट्रांसफॉर्मेशन, इमेज फ़िल्टरिंग, मशीन लर्निंग, एएनएन, डीप लर्निंग, सीएनएन, आरएनएन, इमेज क्लासिफिकेशन, इंस्टेंस और सिमेंटिक सेगमेंटेशन, जियोएआई, कृषि एनालिटिक्स, स्मार्ट गवर्नेंस, जनरेटिव एआई, एलएलएम और जियोडेटा के लिए एनएलपी'),
        t('Climate Change Induced Disasters — Geospatial Technology Applications for Cryospheric Hazards, Forest Fires, Heatwaves, Droughts and Hydrological Hazards', 'जलवायु परिवर्तन से प्रेरित आपदाएं — क्रायोस्फेरिक खतरों, जंगल की आग, हीटवेव, सूखे और हाइड्रोलॉजिकल खतरों के लिए भू-स्थानिक प्रौद्योगिकी अनुप्रयोग'),
        t('Earth Observations & Tropical Cyclone Monitoring and Forecasting — Tropical Cyclone Genesis, Structure & Life Cycle, Numerical Weather Prediction Models, Multi-Sensor Earth Observation Satellites, Cyclone Monitoring, Data Assimilation, AI/ML Forecasting, Next-Generation AI for Extreme Weather Prediction, Cyclone-Induced Inundation, Hazard Mitigation and Operational Monitoring Products', 'पृथ्वी अवलोकन और उष्णकटिबंधीय चक्रवात निगरानी और पूर्वानुमान — उष्णकटिबंधीय चक्रवात उत्पत्ति, संरचना और जीवन चक्र, संख्यात्मक मौसम पूर्वानुमान मॉडल, मल्टी-सेंसर पृथ्वी अवलोकन उपग्रह, चक्रवात निगरानी, डेटा आत्मसात, एआई/एमएल पूर्वानुमान, चरम मौसम पूर्वानुमान के लिए अगली पीढ़ी का एआई, चक्रवात-प्रेरित जलप्लावन, खतरे को कम करना और परिचालन निगरानी उत्पाद'),
        t('AI/ML for Hydroinformatics — Basics of AI/ML; Introduction to Water Resources & AI/ML for Snow and Glacier Studies; Surface Water and Water Quality Mapping; Rainfall Runoff Modelling; Discharge/Flood Forecasting', 'हाइड्रोइंफॉर्मेटिक्स के लिए एआई/एमएल — एआई/एमएल के मूल सिद्धांत; जल संसाधनों का परिचय और बर्फ व ग्लेशियर अध्ययन के लिए एआई/एमएल; सतही जल और जल गुणवत्ता मानचित्रण; वर्षा-अपवाह मॉडलिंग; डिस्चार्ज/बाढ़ पूर्वानुमान'),
        t('NISAR Applications — SAR Fundamentals and NISAR Mission Overview; Overview of NISAR Products; Polarimetric Analysis using NISAR Data; Interferometric Analysis using NISAR Data; NISAR Data Applications', 'निसार (NISAR) अनुप्रयोग — SAR के मूल सिद्धांत और निसार मिशन का अवलोकन; निसार उत्पादों का अवलोकन; निसार डेटा का उपयोग करके पोलरिमेट्रिक विश्लेषण; निसार डेटा का उपयोग करके इंटरफेरोमेट्रिक विश्लेषण; निसार डेटा अनुप्रयोग'),
        t('Science Discussion (Vigyan Charcha) — Disasters; Remote Sensing & Geospatial Technology Concepts; Space Technology Applications in Social Development; Agriculture & Soil; Environment & Ecology; Water Resources; Geology; Urban Regions; Atmosphere; Emerging Space Applications Discussion', 'विज्ञान चर्चा — आपदा; सुदूर संवेदन एवं भू-स्थानिक प्रौद्योगिकी अवधारणाएँ; सामाजिक विकास में अंतरिक्ष प्रौद्योगिकी का अनुप्रयोग; कृषि और मृदा; पर्यावरण एवं पारिस्थितिकी; जल संसाधन; भूविज्ञान; शहरी क्षेत्र; वायुमंडल; उभरते अंतरिक्ष अनुप्रयोग परिचर्चा'),
        t('Basics of Remote Sensing, Geographical Information System (GIS) and Global Navigation Satellite System (GNSS): Module 1: Remote Sensing & Digital Image Analysis; Module 2: Global Navigation Satellite System (GNSS); Module 3: Geographical Information System (GIS); Module 4: Overview of Geocomputation and Geo-web Services; Module 5: RS & GIS Applications in Natural Resource Management', 'सुदूर संवेदन (RS), भौगोलिक सूचना प्रणाली (GIS) और वैश्विक नेविगेशन उपग्रह प्रणाली (GNSS) के मूल सिद्धांत : मॉड्यूल 1: सुदूर संवेदन और डिजिटल छवि विश्लेषण; मॉड्यूल 2: वैश्विक नेविगेशन उपग्रह प्रणाली; मॉड्यूल 3: भौगोलिक सूचना प्रणाली; मॉड्यूल 4: जियोकम्प्यूटेशन और जियो-वेब सेवाओं का अवलोकन; मॉड्यूल 5: प्राकृतिक संसाधन प्रबंधन में RS और GIS अनुप्रयोग')
      ],
      icon: <Globe size={20} className="text-orange-500" />
    },
    {
      org: t('Android App Development', 'एंड्रॉइड ऐप डेवलपमेंट'),
      courses: [
        t('Android App Development — Native Android application development, Kotlin, Jetpack development, Android UI, app interactivity, additional screens, internet connectivity, Firebase integration, Google Play Store publishing, AI-assisted Android development and final project development.', 'एंड्रॉइड ऐप डेवलपमेंट — नेटिव एंड्रॉइड एप्लिकेशन डेवलपमेंट, कोटलिन, जेटपैक डेवलपमेंट, एंड्रॉइड यूआई, ऐप इंटरैक्टिविटी, अतिरिक्त स्क्रीन, इंटरनेट कनेक्टिविटी, फायरबेस एकीकरण, गूगल प्ले स्टोर पब्लिशिंग, एआई-असिस्टेड एंड्रॉइड डेवलपमेंट और अंतिम प्रोजेक्ट डेवलपमेंट।'),
        t('Android App Development with AI — Jumpstart Your Android Adventure; Kotlin Bootcamp; Kickstarting Android App Development: Kotlin and Jetpack Compose; Levelling Up Kotlin Skills; Making an Android App Interactive; Adding Additional Screens to our Android App; Connecting Our App to the Internet; Introduction to BaaS and Firebase; Listing Apps in Google Play Store; Future of Android Development: Artificial Intelligence & Kotlin Multiplatform; The Final Project; Final Test.', 'एआई के साथ एंड्रॉइड ऐप डेवलपमेंट — अपने एंड्रॉइड एडवेंचर को जंपस्टार्ट करें; कोटलिन बूटकैंप; एंड्रॉइड ऐप डेवलपमेंट की शुरुआत: कोटलिन और जेटपैक कंपोज़; कोटलिन कौशल को बढ़ाना; एंड्रॉइड ऐप को इंटरैक्टिव बनाना; हमारे एंड्रॉइड ऐप में अतिरिक्त स्क्रीन जोड़ना; हमारे ऐप को इंटरनेट से जोड़ना; BaaS और फायरबेस का परिचय; गूगल प्ले स्टोर में ऐप्स सूचीबद्ध करना; एंड्रॉइड डेवलपमेंट का भविष्य: आर्टिफिशियल इंटेलिजेंस और कोटलिन मल्टीप्लेटफ़ॉर्म; अंतिम प्रोजेक्ट; अंतिम टेस्ट।')
      ],
      icon: <Smartphone size={20} className="text-green-500" />
    },
    {
      org: t('AI / AI Training', 'एआई / एआई प्रशिक्षण'),
      courses: [
        t('YUVA AI for ALL — NASSCOM FutureSkills Prime: The Future of AI, AI Ethics and Responsible AI, AI Capability to Think and Plan, AI to Learn and Create, and the Technology Behind AI', 'सभी के लिए युवा एआई — नैसकॉम फ्यूचरस्किल्स प्राइम: एआई का भविष्य, एआई नैतिकता और जिम्मेदार एआई, सोचने और योजना बनाने की एआई क्षमता, सीखने और बनाने के लिए एआई, और एआई के पीछे की तकनीक'),
        t('YUVA Artificial Intelligence (AI) — TCS iON: The Future of AI, AI Ethics and Responsible AI, AI Capability to Think and Plan, AI to Learn and Create, and the Technology Behind AI', 'युवा आर्टिफिशियल इंटेलिजेंस (एआई) — टीसीएस आईओएन: एआई का भविष्य, एआई नैतिकता और जिम्मेदार एआई, सोचने और योजना बनाने की एआई क्षमता, सीखने और बनाने के लिए एआई, और एआई के पीछे की तकनीक')
      ],
      icon: <BrainCircuit size={20} className="text-purple-500" />
    },
    {
      org: t('Other', 'अन्य'),
      courses: [
        t('Operating Systems Basics — Cisco Networking Academy: Android, Linux, Mobile Network Connectivity, Operating System Security, Windows, iOS', 'ऑपरेटिंग सिस्टम बेसिक्स — सिस्को नेटवर्किंग अकादमी: एंड्रॉइड, लिनक्स, मोबाइल नेटवर्क कनेक्टिविटी, ऑपरेटिंग सिस्टम सुरक्षा, विंडोज, आईओएस'),
        t('Visit Bharat Online Pledge; Recognition; VBYLD 2026', 'विजिट भारत ऑनलाइन प्रतिज्ञा; मान्यता; VBYLD 2026'),
        t('TATA Crucible Campus Quiz 2025', 'टाटा क्रूसिबल कैंपस क्विज़ 2025'),
        t("Puzzler's Pursuit — IIM Rohtak", 'पज़लर्स परस्यूट — आईआईएम रोहतक')
      ],
      icon: <Award size={20} className="text-pink-500" />
    }
  ];

  return (
    <section id="training" aria-labelledby="heading-training" className="py-20 md:py-32 px-6 md:px-10 relative z-10 pointer-events-none perspective-[1200px]">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto pointer-events-auto will-change-transform">
        <div className="mb-10 text-center md:text-left">
          <Text3D as="h2" id="heading-training" depth={6} className="tts-card text-3xl md:text-5xl font-black tracking-tight cursor-pointer" color="text-slate-900" shadowColor="#cbd5e1">{t('Training & Certifications', 'प्रशिक्षण और प्रमाणपत्र')}</Text3D>
          <Text3D as="p" depth={1} className="tts-card mt-3 text-sm md:text-base font-bold text-slate-500">{t('Professional development, specialized training, and foundational knowledge.', 'व्यावसायिक विकास, विशेष प्रशिक्षण और मूलभूत ज्ञान।')}</Text3D>
        </div>

        <div className="space-y-10 md:space-y-12">
          {trainingData.map((category, idx) => (
            <div key={idx} className="flex flex-col gap-4">
              <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.5, delay: isMobile ? 0 : 0.1 }} onClick={playUISound} className="tts-card inline-flex items-center gap-3 p-3 md:p-4 rounded-2xl border shadow-sm backdrop-blur-xl bg-white/90 border-slate-200 self-start cursor-pointer active:scale-95 transition-transform relative z-10">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 shadow-sm shrink-0">{category.icon}</div>
                <Text3D as="h3" depth={2} className="text-lg md:text-xl font-black pr-2" color="text-slate-900" shadowColor="#cbd5e1">{category.org}</Text3D>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 pl-4 md:pl-6 border-l-2 border-slate-200 ml-5 md:ml-7">
                {category.courses.map((course, cIdx) => (
                  <motion.article key={cIdx} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.3, delay: isMobile ? 0 : cIdx * 0.05 }} onClick={playUISound} whileHover={!isMobile ? { y: -2, boxShadow: '0px 10px 20px -5px rgba(0,0,0,0.1)' } : {}} className="tts-card p-4 border rounded-2xl shadow-sm relative group backdrop-blur-xl border-slate-200 bg-white/70 hover:bg-white transition-all duration-300 flex flex-col justify-start cursor-pointer active:scale-[0.98]">
                    <div className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="text-pink-500 font-black text-sm leading-none opacity-80 mt-0.5 shrink-0">✦</span>
                      <Text3D as="p" depth={1} className="text-xs md:text-sm font-medium text-slate-700 leading-snug">{course}</Text3D>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

const Footer = ({ rotateX, rotateY, isMobile }) => {
  const { t } = React.useContext(TranslationContext);
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (e) => { e.preventDefault(); playUISound(); setSubmitted(true); setTimeout(() => setSubmitted(false), 4000); };

  return (
    <footer id="contact" aria-labelledby="heading-contact" className="relative pt-20 md:pt-32 pb-8 px-6 md:px-10 overflow-hidden z-10 pointer-events-none perspective-[1200px]">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#f1f5f9] z-[-1]" />
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY, transformStyle: 'preserve-3d' }} className="max-w-7xl mx-auto border-t border-slate-200 pt-16 pointer-events-auto will-change-transform">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          <div className="lg:col-span-7 space-y-6">
            <Text3D as="h2" id="heading-contact" depth={6} className="tts-card text-4xl md:text-6xl font-black tracking-tighter cursor-pointer" color="text-slate-900" shadowColor="#cbd5e1">{t("Let's build something exceptional.", 'आइए कुछ असाधारण बनाएं।')}</Text3D>
            <Text3D as="p" depth={1} className="tts-card text-sm md:text-base text-slate-600 font-medium max-w-lg leading-relaxed cursor-pointer" onClick={playUISound}>
              {t('I am currently open to freelance engineering projects, contract opportunities, internships, and full-time software engineering or architecture roles. If you are looking for someone to design, build, optimize, or maintain a production-ready application, I would be glad to discuss your requirements. I can contribute across the complete development lifecycle—from architecture and UI engineering to multimedia systems, databases, backend integration, 3D/WebGL experiences, testing, deployment, and release. My primary strengths include Kotlin and Jetpack Compose for native Android applications, as well as React, Three.js, WebGL, and Firebase for interactive modern web experiences. If you have a project, product idea, technical requirement, or engineering opportunity that aligns with these skills, please feel free to reach out. I would be happy to connect, understand your needs, and explore how I can contribute to building it.', 'मैं वर्तमान में फ्रीलांस इंजीनियरिंग प्रोजेक्ट्स, कॉन्ट्रैक्ट अवसरों, इंटर्नशिप तथा फुल-टाइम सॉफ्टवेयर इंजीनियरिंग या आर्किटेक्चर भूमिकाओं के लिए उपलब्ध हूँ। यदि आप किसी प्रोडक्शन-रेडी एप्लिकेशन को डिजाइन, विकसित, ऑप्टिमाइज़ या मेंटेन करने के लिए किसी इंजीनियर की तलाश कर रहे हैं, तो मुझे आपकी आवश्यकताओं पर चर्चा करने में खुशी होगी। मैं पूरे डेवलपमेंट लाइफसाइकल में योगदान दे सकता हूँ—आर्किटेक्चर और UI इंजीनियरिंग से लेकर मल्टीमीडिया सिस्टम, डेटाबेस, बैकएंड इंटीग्रेशन, 3D/WebGL अनुभव, टेस्टिंग, डिप्लॉयमेंट और रिलीज़ तक। मेरी मुख्य विशेषज्ञताओं में नेटिव Android एप्लिकेशन के लिए Kotlin और Jetpack Compose तथा इंटरैक्टिव आधुनिक वेब अनुभवों के लिए React, Three.js, WebGL और Firebase शामिल हैं। यदि आपके पास कोई प्रोजेक्ट, प्रोडक्ट आइडिया, तकनीकी आवश्यकता या ऐसी इंजीनियरिंग opportunity है जो मेरी skills से मेल खाती है, तो कृपया मुझसे संपर्क करें। मुझे आपसे जुड़कर आपकी आवश्यकताओं को समझने और यह जानने में खुशी होगी कि मैं आपके प्रोजेक्ट के निर्माण में किस प्रकार योगदान दे सकता हूँ।')}
            </Text3D>
            <div className="flex flex-col gap-3">
              <motion.a whileHover={!isMobile ? { x: 6 } : {}} href="mailto:ishanmall789@gmail.com" title="Email Ishan Mall" onClick={playUISound} className="tts-card inline-flex items-center gap-3 text-xl md:text-2xl font-bold transition-colors text-slate-900 hover:text-pink-600 w-fit group">
                <Mail className="text-pink-500" /> <Text3D depth={2} color="currentColor" shadowColor="#e2e8f0">ishanmall789@gmail.com</Text3D> <ArrowUpRight size={22} className="text-pink-500 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </motion.a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <motion.div whileHover={!isMobile ? { y: -6, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' } : {}} className="p-6 md:p-8 rounded-3xl border shadow-xl backdrop-blur-xl bg-white/90 border-slate-200 transition-all duration-300">
              <h3 className="tts-card text-lg font-black text-slate-900 mb-4 flex items-center gap-2 cursor-pointer" onClick={playUISound}><Send size={18} className="text-cyan-500" /> <Text3D depth={1} as="span">{t('Send Direct Inquiry', 'सीधी पूछताछ भेजें')}</Text3D></h3>
              {submitted ? (
                <div className="tts-card p-4 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-sm font-bold flex items-center gap-2 shadow-inner"><CheckCircle2 size={18} className="text-cyan-600" /> <Text3D depth={1}>{t('Thank you! Your message has been initiated.', 'धन्यवाद! आपका संदेश भेज दिया गया है।')}</Text3D></div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div><label className="block text-xs font-bold text-slate-600 mb-1">{t('Your Name', 'आपका नाम')}</label><input type="text" required placeholder={t('e.g. Satoshi Nakamoto', 'उदा. सातोशी नाकामोतो')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 placeholder-slate-400 shadow-inner" /></div>
                  <div><label className="block text-xs font-bold text-slate-600 mb-1">{t('Email Address', 'ईमेल पता')}</label><input type="email" required placeholder="you@company.com" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 placeholder-slate-400 shadow-inner" /></div>
                  <div><label className="block text-xs font-bold text-slate-600 mb-1">{t('Project Brief', 'प्रोजेक्ट संक्षिप्त')}</label><textarea rows={3} required placeholder={t('Describe what you want to build...', 'वर्णन करें कि आप क्या बनाना चाहते हैं...')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 placeholder-slate-400 resize-none shadow-inner" /></div>
                  <motion.button type="submit" whileHover={{ y: -3, boxShadow: '0 12px 20px -3px rgba(236, 72, 153, 0.5)' }} whileTap={{ y: 0, boxShadow: '0 2px 5px -1px rgba(236, 72, 153, 0.4)' }} className="tts-card w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 via-pink-500 to-blue-500 shadow-lg text-sm transition-all"><Text3D depth={1} color="text-white">{t('Submit Project Request', 'प्रोजेक्ट अनुरोध सबमिट करें')}</Text3D></motion.button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t border-slate-200">
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'GitHub', icon: Code2, url: 'https://github.com/ishanmall' },
              { label: 'LinkedIn', icon: Briefcase, url: 'https://www.linkedin.com/in/ishan-mall-4b20ab296/' },
              { label: 'YouTube', icon: Tv, url: 'https://www.youtube.com/@ishanmall9527' },
              { label: 'Google Developer', icon: Code2, url: 'https://me.developers.google.com/u/114187295149454370660' },
              { label: 'Credly', icon: Award, url: 'https://www.credly.com/users/ishan-mall/' }
            ].map((social) => (
              <motion.a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer" title={`Ishan Mall on ${social.label}`} onClick={playUISound} whileHover={{ y: -3, boxShadow: '0 6px 10px -2px rgba(0,0,0,0.15)' }} whileTap={{ y: 0, boxShadow: 'none' }} className="tts-card flex items-center gap-2 px-4 py-2 rounded-full border font-bold bg-white/90 border-slate-200 text-slate-700 text-xs shadow-md transition-all active:scale-95"><social.icon size={16} /> <Text3D depth={1} color="text-slate-700">{social.label}</Text3D></motion.a>
            ))}
          </div>
          <Text3D as="p" depth={1} className="tts-card text-xs font-mono font-bold text-slate-400 cursor-pointer" onClick={playUISound}>&copy; {new Date().getFullYear()} Ishan Mall — Gorakhpur, UP, India.</Text3D>
        </div>
      </motion.div>
    </footer>
  );
};

export default function App() {
  const [isMobile, setIsMobile] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [lang, setLang] = useState('en');
  const [pendingLink, setPendingLink] = useState(null);
  const [voices, setVoices] = useState([]);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 24 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const t = (enString, hiString) => lang === 'hi' ? hiString : enString;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    window.scrollTo(0, 0);
    const handleMouseMove = (e) => {
      if (isMobile || shouldReduceMotion) return;
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    if ('speechSynthesis' in window) {
      const updateVoices = () => setVoices(window.speechSynthesis.getVoices());
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isMobile, shouldReduceMotion]);

  useEffect(() => {
    const handleGlobalClick = (e) => {
      if (!voiceEnabled) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (e.target.closest('.no-tts')) return;
      if (e.target.tagName && e.target.tagName.toLowerCase() === 'canvas') return;

      const anchor = e.target.closest('a');
      let textToRead = '';

      if (anchor && anchor.href && !anchor.href.includes('mailto') && !anchor.hasAttribute('download')) {
        e.preventDefault();
        if (pendingLink === anchor.href) {
          window.open(anchor.href, anchor.target || '_self');
          setPendingLink(null);
          return;
        } else {
          setPendingLink(anchor.href);
          setTimeout(() => setPendingLink(null), 5000);
        }
      }

      const validTags = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'li', 'div'];
      let sourceElement = null;
      if (e.target.closest('.tts-card')) sourceElement = e.target.closest('.tts-card');
      else if (validTags.includes(e.target.tagName.toLowerCase())) sourceElement = e.target;
      else if (anchor) sourceElement = anchor;

      if (sourceElement) {
        const clone = sourceElement.cloneNode(true);
        const hiddenElements = clone.querySelectorAll('[aria-hidden="true"]');
        hiddenElements.forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
        const noTtsElements = clone.querySelectorAll('.no-tts');
        noTtsElements.forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
        textToRead = clone.textContent;
      }

      if (textToRead && textToRead.length < 2500 && textToRead.trim().length > 0) {
        textToRead = textToRead.replace(/WIP/g, '').replace(/✦/g, '').replace(/•/g, '').trim();
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
        let preferredVoice = voices.find(v => v.lang.includes(lang === 'hi' ? 'hi' : 'en') && (v.name.includes('Female') || v.name.includes('Google') || v.name.includes('Zira') || v.name.includes('Swara') || v.name.includes('Sangeeta') || v.name.includes('Lekha')));
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.pitch = 1.0;
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
      }
    };
    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [voiceEnabled, pendingLink, lang, voices]);

  return (
    <TranslationContext.Provider value={{ lang, t }}>
      <SEOHead lang={lang} />
      <ReactLenis root options={{ lerp: isMobile ? 0.08 : 0.05, smoothWheel: true }}>
        <main className="min-h-screen bg-[#f8fafc] selection:bg-pink-500 selection:text-white overflow-hidden font-sans relative">
          <LoaderOverlay />
          <Global3DScene scrollYProgress={scrollYProgress} isMobile={isMobile} reducedMotion={shouldReduceMotion} />
          <Nav voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} lang={lang} setLang={setLang} />
          <Hero rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <Statistics rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <ProfileAndExperience rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <UnifiedDatabase rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <UnderConstructionSection rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <TechMatrixSection rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <CertificationsSection rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <TrainingCertificationsSection rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />
          <Footer rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} />

          <AnimatePresence>
            {pendingLink && voiceEnabled && (
              <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }} className="fixed bottom-10 left-1/2 z-[100] bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3.5 rounded-full font-bold shadow-2xl flex items-center gap-3 border border-white/20 pointer-events-none">
                <Volume2 size={20} className="animate-pulse" />
                <span className="text-sm md:text-base tracking-wide">{lang === 'hi' ? 'लिंक खोलने के लिए फिर से टैप करें' : 'Tap again to open link'}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </ReactLenis>
    </TranslationContext.Provider>
  );
}