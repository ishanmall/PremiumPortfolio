import React, { useRef, useMemo, Suspense, useEffect, useState, useContext } from 'react';
import { motion, useScroll, useMotionValue, useSpring, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import {
  ArrowUpRight, Code2, Play, Briefcase, Camera, Tv, Award, GraduationCap, BookOpen,
  Menu, X, Smartphone, Layers, CheckCircle2, Mail, Send, Globe, Rocket, BrainCircuit,
  MonitorSmartphone, Search, Filter, Orbit, Wrench, Volume2, VolumeX, Languages,
  SmilePlus, Puzzle, Gamepad2, Sun, Sunset, Moon, Download, Palette, Video, Gauge,
  ExternalLink, Info, Car, Waves,
} from 'lucide-react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useProgress, Environment, Lightformer, OrbitControls } from '@react-three/drei';

const SITE_URL = 'https://portfolio-b1973.web.app';
const PROFILE_IMG = '/isha.ndisha_1785611777_3954320607764516452_77465641188.webp';

const RESUME_CONFIG = {
  phone: '',
  cgpa: '',
  schoolXII: '',
  schoolX: '',
};

const CAR_CANDIDATES = [
  '/aventador.glb',
  '/car.glb',
  '/lamborghini_aventador_roadster__www.vecarz.com.glb',
];
const MODELS = {
  tree: '/tree.glb',
  buildings: '/buildings.glb',
  road: '/road.glb',
};
const OPTIONAL_MODELS = {
  cone: '/cone.glb',
  bench: '/bench.glb',
  busStop: '/bus_stop.glb',
  billboard: '/billboard.glb',
  lamp: '/lamp.glb',
  drone: '/drone.glb',
  airship: '/airship.glb',
};
const ICONS = { Camera, Globe, Layers, BookOpen, Smartphone, Orbit, MonitorSmartphone, SmilePlus, Gamepad2, Puzzle, Waves, Car };

const PROJECTS = [
  ['GalleryBox', 'Android', 'Camera', 'text-pink-500', 'https://play.google.com/store/apps/details?id=com.gallerybox',
    'All-in-one Android multimedia suite with gallery, stories, trash lifecycle, duo music player, radio, and video tools.',
    'गैलरी, स्टोरीज़, ट्रैश, डुओ म्यूज़िक प्लेयर, रेडियो और वीडियो टूल्स वाला संपूर्ण एंड्रॉइड मल्टीमीडिया ऐप।',
    ['Kotlin', 'Compose', 'Hilt', 'Room']],
  ['Ananta Brahmanda', 'Android', 'Globe', 'text-purple-500', 'https://play.google.com/store/apps/details?id=com.brahmanda',
    'Interactive astronomy and cosmic exploration Android app with planetary insights and space visuals.',
    'ग्रहों की जानकारी और अंतरिक्ष विज़ुअल्स के साथ इंटरैक्टिव खगोल विज्ञान एंड्रॉइड ऐप।',
    ['Kotlin', 'Compose', 'OpenGL']],
  ['ResumeMakers', 'Android', 'Layers', 'text-blue-500', 'https://play.google.com/store/apps/details?id=com.ishanmall.resumemaker',
    'Offline Android resume builder with Room storage, Apache POI DOCX/Excel export, and clean ATS layouts.',
    'Room डेटाबेस और Apache POI एक्सपोर्ट के साथ ऑफ़लाइन एंड्रॉइड रिज़्यूमे बिल्डर।',
    ['Kotlin', 'Room', 'Apache POI']],
  ['Ananta Gita', 'Android', 'BookOpen', 'text-orange-500', 'https://play.google.com/store/apps/details?id=com.anantagita',
    'Bilingual Bhagavad Gita reader with structured chapters, Sanskrit shlokas, and clear translations.',
    'संस्कृत श्लोकों और स्पष्ट अनुवाद के साथ द्विभाषी भगवद् गीता ऐप।',
    ['Kotlin', 'Compose', 'TTS']],
  ['Water Ejector', 'Android', 'Smartphone', 'text-cyan-500', 'https://play.google.com/store/apps/details?id=com.waterejector',
    'Acoustic frequency generator designed to expel moisture and dust from smartphone speakers.',
    'स्मार्टफोन स्पीकर से पानी और धूल निकालने के लिए ध्वनि आवृत्ति जनरेटर।',
    ['Kotlin', 'AudioTrack', 'DSP']],

  ['Water Simulator', 'Websites', 'Waves', 'text-sky-500', 'https://realistic-water.web.app/',
    'Real-time 3D WebGL ocean water simulator featuring custom GLSL wave shaders, caustics, and interactive hydrodynamics.',
    'कस्टम GLSL वेव शेडर्स, कॉस्टिक्स और इंटरैक्टिव हाइड्रोडायनामिक्स वाला रीयल-टाइम 3D WebGL वॉटर सिमुलेटर।',
    ['Three.js', 'GLSL', 'WebGL']],
  ['Cosmic Codex', 'Websites', 'Orbit', 'text-indigo-500', 'https://cosmic-codex-14559.web.app/',
    'Real-time 3D astrophysics web suite simulating Kerr black holes, white dwarfs, and neutron stars.',
    'केर ब्लैक होल, व्हाइट ड्वार्फ और न्यूट्रॉन स्टार्स का रीयल-टाइम 3D एस्ट्रोफिजिक्स सिमुलेटर।',
    ['React', 'Three.js', 'GLSL']],
  ['Premium Portfolio 3D', 'Websites', 'MonitorSmartphone', 'text-pink-500', 'https://portfolio-b1973.web.app/',
    'Scroll-driven interactive 3D Aventador city portfolio with bilingual EN/HI UI, TTS, and 1-page PDF resume.',
    'स्क्रॉल-संचालित 3D अवेंटाडोर पोर्टफोलियो, द्विभाषी UI, वॉइस असिस्ट और 1-पेज PDF रिज़्यूमे।',
    ['React', 'R3F', 'Firebase']],
  ['Gaystiny', 'Websites', 'SmilePlus', 'text-yellow-500', 'https://gaystiny-a5016.web.app/',
    'Interactive modern web platform built for fast, responsive community engagement.',
    'तेज़ और रिस्पॉन्सिव कम्युनिटी अनुभव के लिए आधुनिक वेब प्लेटफॉर्म।',
    ['React', 'Tailwind', 'Firebase']],
  ['Mandir Dharshan', 'Websites', 'Globe', 'text-orange-500', 'https://mandir-dharshan.web.app/',
    'Digital temple exploration portal presenting cultural heritage and sacred architecture.',
    'सांस्कृतिक विरासत और मंदिर वास्तुकला का डिजिटल दर्शन पोर्टल।',
    ['React', 'Tailwind', 'Firebase']],
  ['Who Is God?', 'Websites', 'BookOpen', 'text-amber-500', 'https://who-is-god.web.app/',
    'Philosophical interactive web experience exploring spiritual texts and perspectives.',
    'आध्यात्मिक ग्रंथों और दृष्टिकोणों का इंटरैक्टिव वेब अनुभव।',
    ['React', 'Framer', 'Firebase']],

  ['3D World Car Game', 'Website Games', 'Car', 'text-emerald-500', 'https://car-game-28bba.web.app/',
    'Basic beginner outline of a 3D world driving game featuring custom shaders, vehicle physics, and open terrain.',
    'कस्टम शेडर्स, व्हीकल फिजिक्स और ओपन टेरेन के साथ 3D वर्ल्ड गेम की शुरुआती बुनियादी रूपरेखा।',
    ['React', 'R3F', '3D World']],
  ['3D Dinosaur Game', 'Website Games', 'Globe', 'text-green-500', 'https://dinosaur-8f282.web.app/',
    '3D WebGL reimagining of the classic desert runner with procedural obstacles and crisp controls.',
    'क्लासिक डेजर्ट रनर का 3D WebGL संस्करण।',
    ['Three.js', 'WebGL', 'Physics']],
  ['3D Ludo Game', 'Website Games', 'Gamepad2', 'text-emerald-500', 'https://ludo-bf2b4.web.app/',
    '3D board adaptation of classic Ludo with animated dice physics and AI opponents.',
    'एनिमेटेड पासा फिजिक्स और AI के साथ 3D लूडो बोर्ड गेम।',
    ['Three.js', 'React', 'Game AI']],
  ['3D Carrom Game', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://carrom-9315f.web.app/',
    'Physics-driven 3D Carrom striker and coin collision simulation for desktop and touch.',
    'डेस्कटॉप और मोबाइल के लिए फिजिक्स-आधारित 3D कैरम गेम।',
    ['Three.js', 'Rigid-Body', 'Touch']],
  ['3D Chess Game', 'Website Games', 'Gamepad2', 'text-purple-500', 'https://chess-27194.web.app/',
    'Full-rule 3D Chess featuring move highlights, castling, promotion, and AI play.',
    'पूर्ण नियमों और AI के साथ 3D शतरंज गेम।',
    ['Three.js', 'Minimax AI', 'React']],
  ['3D Tic-Tac-Toe Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://tic-tac-toe-2fa6d.web.app/',
    'Bright 3D Tic-Tac-Toe with responsive camera angles and unbeatable AI mode.',
    'रिस्पॉन्सिव 3D टिक-टैक-टो और स्मार्ट AI मोड।',
    ['Three.js', 'React', 'Firebase']],
  ['3D Business Board Game', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://bussiness-tycoon-6ec83.web.app/',
    '3D property trading tycoon board game with dice rolls, rent economics, and turn logic.',
    'प्रॉपर्टी ट्रेडिंग और किराया इकोनॉमिक्स वाला 3D बिज़नेस बोर्ड गेम।',
    ['Three.js', 'React', 'State']],
  ['3D Indian Chess', 'Website Games', 'Gamepad2', 'text-amber-500', 'https://indian-chess-bc1e1.web.app/',
    'Authentic 3D Chaturanga / Chaturaji ancient Indian chess ruleset and 3D pieces.',
    'प्राचीन भारतीय शतरंज (चतुरंग / चतुरजी) का प्रामाणिक 3D संस्करण।',
    ['Three.js', 'Chaturanga', 'AI']],
  ['3D Pachisi', 'Website Games', 'Gamepad2', 'text-orange-500', 'https://pachisi-c241a.web.app/',
    'Traditional cross-and-circle Indian board game in 3D with cowrie shell throws.',
    'कौड़ी पासे और पारंपरिक नियमों के साथ 3D पचीसी गेम।',
    ['Three.js', 'React', 'Firebase']],
  ['3D Sudoku', 'Website Games', 'Gamepad2', 'text-blue-500', 'https://sudoku-ebba7.web.app/',
    'Interactive 3D Sudoku board with solver validation, hints, and difficulty tiers.',
    'हिंट्स और सॉल्वर वैलिडेशन के साथ 3D सुडोकू पज़ल।',
    ['Three.js', 'Backtracking', 'UI']],
  ['3D Snake Game', 'Website Games', 'Gamepad2', 'text-green-500', 'https://snake-d9f59.web.app/',
    'High-contrast 3D arcade Snake with smooth grid interpolation and mobile swipe support.',
    'स्मूद ग्रिड इंटरपोलेशन और स्वाइप कंट्रोल के साथ 3D स्नेक गेम।',
    ['Three.js', 'Arcade', 'Touch']],
  ['3D 2048 Game', 'Website Games', 'Gamepad2', 'text-rose-500', 'https://classic-2048-1fa97.web.app/',
    'Tactile 3D sliding tile puzzle with animated merges and score persistence.',
    'एनिमेटेड टाइल मर्ज और स्कोर ट्रैकिंग के साथ 3D 2048।',
    ['Three.js', 'React', 'Animations']],
  ['3D Air Hockey Game', 'Website Games', 'Gamepad2', 'text-cyan-500', 'https://air-hockey-14d65.web.app/',
    'Fast 2D/3D puck impulse physics Air Hockey with responsive paddle tracking and AI.',
    'तेज़ पक कोलिज़न फिजिक्स और AI के साथ 3D एयर हॉकी।',
    ['Three.js', 'Kinematics', 'AI']],
  ['3D Checkers Game', 'Website Games', 'Gamepad2', 'text-red-500', 'https://checkers-89ecf.web.app/',
    '3D Draughts / Checkers with multi-jump captures, king promotions, and AI opponent.',
    'मल्टी-जंप और किंग प्रमोशन के साथ 3D चेकर्स गेम।',
    ['Three.js', 'Board AI', 'React']],
  ['3D Doodle Jump', 'Website Games', 'Gamepad2', 'text-green-500', 'https://doodle-jump-96a59.web.app/',
    'Vertical platformer powered by explicit parabolic gravity and spring-boost kinematics.',
    'गुरुत्वाकर्षण और स्प्रिंग किनेमेटिक्स पर आधारित 3D डूडल जंप।',
    ['Three.js', 'Kinematics', 'Touch']],
  ['3D Flappy Bird', 'Website Games', 'Gamepad2', 'text-yellow-500', 'https://flappy-bird-10665.web.app/',
    'Crisp 3D side-scrolling obstacle dodger with responsive tap impulse physics.',
    'तेज़ टैप इम्पल्स फिजिक्स के साथ 3D फ्लैपी बर्ड।',
    ['Three.js', 'Physics', 'WebGL']],
  ["3D Rubik's Cube Solver", 'Website Games', 'Gamepad2', 'text-blue-500', 'https://rubiks-49a51.web.app/',
    'Simulator covering 108 cube variations with scramble, hint, auto-solve, undo, and redo.',
    '108 क्यूब वेरिएशन, स्क्रैम्बल, हिंट और ऑटो-सॉल्व वाला 3D रूबिक्स क्यूब।',
    ['Three.js', '108 Modes', 'Solver']],

  ['InstaSwift', 'Extensions', 'Puzzle', 'text-pink-600', 'https://github.com/ishanmall/InstaSwift',
    'Chrome extension for fast media discovery and background-persistent workflow tools on Instagram.',
    'इंस्टाग्राम के लिए तेज़ मीडिया स्कैनिंग और बैकग्राउंड टूल्स क्रोम एक्सटेंशन।',
    ['JavaScript', 'Chrome MV3', 'DOM']],
  ['FacebookSwift', 'Extensions', 'Puzzle', 'text-blue-600', 'https://github.com/ishanmall/FacebookSwift',
    'Chrome utility extension optimizing media scanning and navigation on Facebook.',
    'फेसबुक मीडिया स्कैनिंग और नेविगेशन के लिए क्रोम एक्सटेंशन।',
    ['JavaScript', 'Chrome MV3', 'Workers']],
  ['WhatsAppSwift', 'Extensions', 'Puzzle', 'text-green-600', 'https://github.com/ishanmall/WhatsAppSwift',
    'Productivity browser extension streamlining WhatsApp Web utilities and quick actions.',
    'व्हाट्सएप वेब प्रोडक्टिविटी और क्विक एक्शंस के लिए क्रोम एक्सटेंशन।',
    ['JavaScript', 'Chrome MV3', 'Web']],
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
    org: ['Artificial Intelligence', 'आर्टिफिशियल इंटेलिजेंस'], icon: BrainCircuit, color: 'text-purple-500',
    courses: [
      ['YUVA AI for ALL', 'सभी के लिए युवा एआई'],
      ['Operating Systems Basics', 'ऑपरेटिंग सिस्टम बेसिक्स'],
    ],
  },
  {
    org: ['Achievements', 'उपलब्धियाँ'], icon: Award, color: 'text-pink-500',
    courses: [
      ['TATA Crucible Campus Quiz 2025', 'टाटा क्रूसिबल कैंपस क्विज़ 2025'],
      ["Puzzler's Pursuit", 'पज़लर्स परस्यूट'],
    ],
  },
];

const CAR_PAINTS = [
  { id: 'giallo', labelEn: 'Giallo Orion', labelHi: 'जियालो ओरियन', hex: '#f5b800', roughness: 0.14, metalness: 0.35, clearcoat: 1.0 },
  { id: 'rosso', labelEn: 'Rosso Mars', labelHi: 'रोसो मार्स', hex: '#d91e2a', roughness: 0.14, metalness: 0.38, clearcoat: 1.0 },
  { id: 'blu', labelEn: 'Blu Cepheus', labelHi: 'ब्लू सेफियस', hex: '#0284c7', roughness: 0.14, metalness: 0.45, clearcoat: 1.0 },
  { id: 'verde', labelEn: 'Verde Mantis', labelHi: 'वेर्दे मैंटिस', hex: '#22c55e', roughness: 0.15, metalness: 0.38, clearcoat: 1.0 },
  { id: 'nero', labelEn: 'Nero Nemesis', labelHi: 'नीरो नेमेसिस', hex: '#1e242b', roughness: 0.50, metalness: 0.25, clearcoat: 0.18 },
  { id: 'bianco', labelEn: 'Bianco Isis', labelHi: 'बियांको आइसिस', hex: '#f4f7fb', roughness: 0.14, metalness: 0.22, clearcoat: 1.0 },
];

const SCENE_THEMES = {
  day: {
    top: '#38bdf8', mid: '#bae6fd', horizon: '#e6f0fa', fog: '#e6f0fa',
    hemiSky: '#e0f2fe', hemiGround: '#cbd5e1', hemiInt: 1.1,
    sunPos: [26, 40, 18], sunInt: 2.1, sunColor: '#fffdf2',
    sunDir: [0.46, 0.72, -0.52], sunGlowColor: '#fffbeb', cloudColor: '#ffffff', starOpacity: 0.0,
    fillInt: 0.65, fillColor: '#bae6fd',
    lampGlow: 1.2, lampConeOpacity: 0.0, windowGlow: 0.0, headGlow: 2.4, beamOpacity: 0.0,
    roadWetness: 0.14, exposure: 1.06,
    envTop: '#ffffff', envSide: '#bae6fd', envInt: 1.5,
  },
  sunset: {
    top: '#2e1f5e', mid: '#f472b6', horizon: '#fdba74', fog: '#f5b895',
    hemiSky: '#fed7aa', hemiGround: '#334155', hemiInt: 0.85,
    sunPos: [-28, 16, -24], sunInt: 2.4, sunColor: '#ff924c',
    sunDir: [-0.54, 0.24, -0.8], sunGlowColor: '#ff7b3b', cloudColor: '#fed7aa', starOpacity: 0.25,
    fillInt: 0.55, fillColor: '#c084fc',
    lampGlow: 3.1, lampConeOpacity: 0.07, windowGlow: 0.85, headGlow: 5.4, beamOpacity: 0.14,
    roadWetness: 0.58, exposure: 1.08,
    envTop: '#fdba74', envSide: '#f472b6', envInt: 1.25,
  },
  night: {
    top: '#020617', mid: '#0f172a', horizon: '#1e293b', fog: '#0f172a',
    hemiSky: '#38bdf8', hemiGround: '#020617', hemiInt: 0.42,
    sunPos: [-18, 32, 16], sunInt: 0.75, sunColor: '#93c5fd',
    sunDir: [-0.42, 0.65, -0.63], sunGlowColor: '#dbeafe', cloudColor: '#334155', starOpacity: 1.0,
    fillInt: 0.38, fillColor: '#38bdf8',
    lampGlow: 5.2, lampConeOpacity: 0.16, windowGlow: 1.65, headGlow: 8.2, beamOpacity: 0.26,
    roadWetness: 0.88, exposure: 1.02,
    envTop: '#1e293b', envSide: '#38bdf8', envInt: 0.95,
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, inLanguage: ['en', 'hi'],
      name: 'Ishan Mall — Android Developer, Software Engineer & 3D Web Portfolio',
      description: 'Official portfolio of Ishan Mall featuring published Android apps, 3D WebGL/React websites, water & astrophysics simulators, 3D web games, Chrome extensions, and NASA/ISRO certifications.',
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
        ...PROJECTS.map(([name, cat, , , url, desc], i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': cat === 'Android' ? 'MobileApplication' : cat === 'Extensions' ? 'SoftwareApplication' : 'WebApplication',
            name, description: desc || name, url, author: { '@id': `${SITE_URL}/#person` },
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

class GLTFMeshGpuInstancingExtension {
  constructor(parser) {
    this.parser = parser;
    this.name = 'EXT_mesh_gpu_instancing';
  }
  createNodeMesh(nodeIndex) {
    const nodeDef = this.parser.json.nodes[nodeIndex];
    if (!nodeDef?.extensions?.[this.name] || nodeDef.mesh === undefined) return null;
    const attrs = nodeDef.extensions[this.name].attributes || {};
    return Promise.all([
      this.parser.getDependency('mesh', nodeDef.mesh),
      attrs.TRANSLATION !== undefined ? this.parser.getDependency('accessor', attrs.TRANSLATION) : Promise.resolve(null),
      attrs.ROTATION !== undefined ? this.parser.getDependency('accessor', attrs.ROTATION) : Promise.resolve(null),
      attrs.SCALE !== undefined ? this.parser.getDependency('accessor', attrs.SCALE) : Promise.resolve(null),
    ]).then(([meshObj, tAcc, rAcc, sAcc]) => {
      const count = (tAcc && tAcc.count) || (rAcc && rAcc.count) || (sAcc && sAcc.count) || 0;
      if (!count) return meshObj;
      const mats = new Array(count);
      const pos = new THREE.Vector3();
      const quat = new THREE.Quaternion();
      const scl = new THREE.Vector3();
      const mat = new THREE.Matrix4();
      for (let i = 0; i < count; i++) {
        if (tAcc) pos.set(tAcc.getX(i), tAcc.getY(i), tAcc.getZ(i)); else pos.set(0, 0, 0);
        if (rAcc) quat.set(rAcc.getX(i), rAcc.getY(i), rAcc.getZ(i), rAcc.getW(i)).normalize(); else quat.identity();
        if (sAcc) scl.set(sAcc.getX(i), sAcc.getY(i), sAcc.getZ(i)); else scl.set(1, 1, 1);
        mat.compose(pos, quat, scl);
        mats[i] = mat.clone();
      }
      const toInst = (src) => {
        const inst = new THREE.InstancedMesh(src.geometry, src.material, count);
        inst.name = src.name;
        for (let i = 0; i < count; i++) inst.setMatrixAt(i, mats[i]);
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingBox();
        inst.computeBoundingSphere();
        return inst;
      };
      if (meshObj.isMesh) return toInst(meshObj);
      const group = new THREE.Group();
      group.name = meshObj.name;
      meshObj.children.forEach((child) => group.add(child.isMesh ? toInst(child) : child.clone(true)));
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
    inst.name = src.name;
    inst.position.copy(src.position);
    inst.quaternion.copy(src.quaternion);
    inst.scale.copy(src.scale);
    inst.instanceMatrix.copy(src.instanceMatrix);
    inst.instanceMatrix.needsUpdate = true;
    if (src.instanceColor) inst.instanceColor = src.instanceColor.clone();
    inst.computeBoundingBox();
    inst.computeBoundingSphere();
    return inst;
  }
  const clone = src.clone(false);
  for (let i = 0; i < src.children.length; i++) clone.add(cloneObjectSafe(src.children[i]));
  return clone;
};

const normalizeGLB = (rawScene, targetHeight) => {
  const cloned = cloneObjectSafe(rawScene);
  cloned.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (targetHeight && size.y > 0.0001) {
    cloned.scale.multiplyScalar(targetHeight / size.y);
    cloned.updateWorldMatrix(true, true);
  }
  const finalBox = new THREE.Box3().setFromObject(cloned);
  const finalCenter = new THREE.Vector3();
  finalBox.getCenter(finalCenter);
  cloned.position.x -= finalCenter.x;
  cloned.position.y -= finalBox.min.y;
  cloned.position.z -= finalCenter.z;
  const wrapper = new THREE.Group();
  wrapper.add(cloned);
  return wrapper;
};

const HELV_W = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const HELV_B = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

const generatePortfolioPDF = () => {
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const M = 36;
  const RIGHT_X = PAGE_W - M;

  const BLUE = [0.067, 0.333, 0.8];
  const DARK = [0.2, 0.2, 0.2];
  const BLACK = [0, 0, 0];
  const cmds = [];
  const annots = [];

  const measureText = (str, size, bold = false) => {
    const tbl = bold ? HELV_B : HELV_W;
    let units = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code === 0x2022) units += 350;
      else if (code === 0x2013) units += 556;
      else if (code === 0x2014) units += 1000;
      else if (code >= 32 && code <= 126) units += tbl[code - 32];
      else units += 500;
    }
    return (units / 1000) * size;
  };

  const encodePdfStr = (str) => {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const code = str.charCodeAt(i);
      if (ch === '\\') out += '\\\\';
      else if (ch === '(') out += '\\(';
      else if (ch === ')') out += '\\)';
      else if (code === 0x2022) out += '\\225';
      else if (code === 0x2013) out += '\\226';
      else if (code === 0x2014) out += '\\227';
      else if (code === 0x2018 || code === 0x2019) out += "'";
      else if (code === 0x201c || code === 0x201d) out += '"';
      else if (code >= 32 && code <= 126) out += ch;
      else out += ' ';
    }
    return out;
  };

  const drawText = (txt, x, yy, size = 9.5, bold = false, rgb = BLACK) => {
    cmds.push(
      `BT /${bold ? 'F2' : 'F1'} ${size.toFixed(2)} Tf ${rgb.join(' ')} rg 1 0 0 1 ${x.toFixed(2)} ${yy.toFixed(2)} Tm (${encodePdfStr(txt)}) Tj ET`
    );
  };

  const drawLink = (label, uri, x, yy, size = 9.5, bold = false) => {
    const cleanLabel = String(label).trim();
    const w = measureText(cleanLabel, size, bold);
    drawText(cleanLabel, x, yy, size, bold, BLUE);
    cmds.push(
      `${BLUE.join(' ')} RG 0.55 w ${x.toFixed(2)} ${(yy - 1.3).toFixed(2)} m ${(x + w).toFixed(2)} ${(yy - 1.3).toFixed(2)} l S 0 0 0 RG`
    );
    annots.push({ rect: [x, yy - 2, x + w, yy + size * 0.92], uri });
    return w;
  };

  let y = PAGE_H - M - 16;

  const drawSection = (title) => {
    y -= 10;
    drawText(title.toUpperCase(), M, y, 11, true, BLACK);
    const lineY = y - 3;
    cmds.push(`0.15 0.15 0.15 RG 1.0 w ${M} ${lineY.toFixed(2)} m ${RIGHT_X.toFixed(2)} ${lineY.toFixed(2)} l S 0 0 0 RG`);
    y = lineY - 5 - 8.5;
  };

  const drawParagraph = (txt, x, size = 9.5, bold = false, rgb = BLACK) => {
    const lineH = size * 1.16;
    const words = String(txt).trim().split(/\s+/);
    let line = '';
    const maxW = RIGHT_X - x;
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (measureText(test, size, bold) > maxW && line) {
        drawText(line, x, y, size, bold, rgb);
        y -= lineH;
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) {
      drawText(line, x, y, size, bold, rgb);
      y -= lineH;
    }
  };

  const drawBullet = ({ prefix = '', text = '', linkLabel = '', linkUri = '', size = 9.2, indent = 0 }) => {
    const lineH = size * 1.15;
    const bulletX = M + indent + 2;
    const textX = bulletX + 9.5;
    drawText('•', bulletX, y, size, false, BLACK);

    const tokens = [];
    if (prefix) prefix.trim().split(/\s+/).forEach((w) => tokens.push({ txt: w, bold: true }));
    if (text) text.trim().split(/\s+/).forEach((w) => tokens.push({ txt: w, bold: false }));
    if (linkLabel && linkUri) {
      tokens.push({ txt: '–', bold: false });
      tokens.push({ txt: linkLabel.trim(), bold: true, uri: linkUri });
    }

    const spaceW = measureText(' ', size, false);
    let curX = textX;
    let firstOnLine = true;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const w = measureText(tok.txt, size, tok.bold);
      const needed = firstOnLine ? w : spaceW + w;
      if (!firstOnLine && curX + needed > RIGHT_X) {
        y -= lineH;
        curX = textX;
        firstOnLine = true;
      }
      if (!firstOnLine) curX += spaceW;
      if (tok.uri) drawLink(tok.txt, tok.uri, curX, y, size, true);
      else drawText(tok.txt, curX, y, size, tok.bold, BLACK);
      curX += w;
      firstOnLine = false;
    }
    y -= lineH + 1.8;
  };

  const drawProjectHeading = (title, stackStr, linkLabel, linkUri) => {
    const size = 9.7;
    let x = M;
    drawText(title, x, y, size, true, BLACK);
    x += measureText(title, size, true);

    const sepStack = `  |  ${stackStr}  –  `;
    drawText(sepStack, x, y, 9.1, false, DARK);
    x += measureText(sepStack, 9.1, false);

    drawLink(linkLabel, linkUri, x, y, 9.1, true);
    y -= size * 1.22;
  };

  drawText('ISHAN MALL', M, y, 20, true, BLACK);
  y -= 15;
  drawText('Android Developer & Software Engineer  |  Gorakhpur, Uttar Pradesh, India', M, y, 10.5, false, DARK);
  y -= 14;

  const contactItems = [];
  if (RESUME_CONFIG.phone.trim()) contactItems.push({ text: RESUME_CONFIG.phone.trim() });
  contactItems.push(
    { label: 'ishanmall789@gmail.com', uri: 'mailto:ishanmall789@gmail.com' },
    { label: 'Portfolio 3D', uri: SITE_URL },
    { label: 'GitHub', uri: 'https://github.com/ishanmall' },
    { label: 'LinkedIn', uri: 'https://www.linkedin.com/in/ishan-mall-4b20ab296/' },
    { label: 'Play Store', uri: 'https://play.google.com/store/apps/dev?id=4926136840256493221' },
    { label: 'Credly', uri: 'https://www.credly.com/users/ishan-mall/' }
  );

  let cx = M;
  const linkSize = 9.4;
  const pipeStr = '  |  ';
  const pipeW = measureText(pipeStr, linkSize, false);
  contactItems.forEach((item, idx) => {
    if (item.uri) {
      cx += drawLink(item.label, item.uri, cx, y, linkSize, false);
    } else {
      drawText(item.text, cx, y, linkSize, false, DARK);
      cx += measureText(item.text, linkSize, false);
    }
    if (idx < contactItems.length - 1) {
      drawText(pipeStr, cx, y, linkSize, false, DARK);
      cx += pipeW;
    }
  });
  y -= 9;

  drawSection('Professional Summary');
  drawParagraph(
    'Software engineer specializing in Android development (Kotlin, Jetpack Compose), modern web technologies (React, TypeScript, Three.js), and interactive 3D experiences. Experienced in scientific visualization, astrophysics simulations, multimedia systems, AI/ML, computer vision, and building scalable, high-performance applications.',
    M, 9.5, false, BLACK
  );
  y += 1.5;

  drawSection('Education');
  const eduDegree = 'B.Tech in Computer Science & Engineering';
  const eduDate = '2024 – 2027';
  drawText(eduDegree, M, y, 9.6, true, BLACK);
  drawText(eduDate, RIGHT_X - measureText(eduDate, 9.4, true), y, 9.4, true, BLACK);
  y -= 11.8;

  const instLine = RESUME_CONFIG.cgpa.trim()
    ? `Institute of Technology & Management, GIDA, Gorakhpur (AKTU)  |  CGPA: ${RESUME_CONFIG.cgpa.trim()}`
    : 'Institute of Technology & Management, GIDA, Gorakhpur (AKTU)';
  drawText(instLine, M, y, 9.3, false, DARK);
  y -= 11.8;

  const xiiLabel = RESUME_CONFIG.schoolXII.trim()
    ? `Class XII (Science) – ${RESUME_CONFIG.schoolXII.trim()} (2022)`
    : 'Class XII (Science) (2022)';
  const xLabel = RESUME_CONFIG.schoolX.trim()
    ? `Class X – ${RESUME_CONFIG.schoolX.trim()} (2020)`
    : 'Class X (2020)';
  drawText(`${xiiLabel}  |  ${xLabel}`, M, y, 9.2, false, DARK);
  y -= 9;

  drawSection('Technical Skills');
  drawBullet({
    prefix: 'Android Development:',
    text: 'Kotlin, Jetpack Compose, Hilt (DI), Room DB, Paging 3, Coil, Apache POI, Coroutines & Flow, Gradle KTS, Google Play Console',
    size: 9.2,
  });
  drawBullet({
    prefix: '3D & Web Engineering:',
    text: 'React, TypeScript, Three.js, React Three Fiber (R3F), WebGL / GLSL Shaders, Tailwind CSS, Framer Motion, Lenis, Vite',
    size: 9.2,
  });
  drawBullet({
    prefix: 'Cloud, Tools & Extensions:',
    text: 'Firebase (Hosting, Firestore), Git & GitHub, Chrome Extensions (MV3), glTF-Transform / Draco, Node.js, REST APIs',
    size: 9.2,
  });
  drawBullet({
    prefix: 'AI/ML, Space & GIS:',
    text: 'Python, AI/ML for Geodata, Computer Vision, NASA Remote Sensing, ISRO / IIRS GIS & GNSS, Hyperspectral & Microwave RS',
    size: 9.2,
  });
  y += 1.5;

  drawSection('Projects');

  drawProjectHeading(
    'GalleryBox',
    'Kotlin, Jetpack Compose, Hilt, Room, Coil',
    'Play Store',
    'https://play.google.com/store/apps/details?id=com.gallerybox'
  );
  drawBullet({
    text: 'Built and published a high-speed Android multimedia manager featuring photo/video gallery organization, trash lifecycle recovery, duo audio playback, radio streaming, and video utilities.',
    size: 9.1,
  });
  drawBullet({
    text: 'Engineered smooth scrolling and low-memory media rendering for large local libraries using Jetpack Compose, Coil, Paging 3, and Kotlin Coroutines / Flow.',
    size: 9.1,
  });
  y -= 3.5;

  drawProjectHeading(
    'Water Simulator',
    'Three.js, GLSL Shaders, WebGL, Firebase',
    'Live Demo',
    'https://realistic-water.web.app/'
  );
  drawBullet({
    text: 'Built a real-time 3D WebGL ocean water simulator featuring custom GLSL wave shaders, caustics, and interactive hydrodynamic controls.',
    size: 9.1,
  });
  drawBullet({
    text: 'Engineered responsive lighting, reflections, and smooth frame pacing for real-time simulation across desktop and mobile browsers.',
    size: 9.1,
  });
  y -= 3.5;


  drawProjectHeading(
    'Cosmic Codex',
    'React, TypeScript, Three.js, React Three Fiber, GLSL Shaders, Firebase',
    'Live Demo',
    'https://cosmic-codex-14559.web.app/'
  );
  drawBullet({
    text: 'Created an interactive 3D WebGL astrophysics simulation modeling Kerr black holes, accretion disks, white dwarfs, and neutron stars.',
    size: 9.1,
  });
  drawBullet({
    text: 'Implemented custom GLSL shaders and smooth orbital controls delivering responsive 60 FPS performance across desktop and mobile browsers.',
    size: 9.1,
  });
  y -= 3.5;

  drawText('Additional Published Apps, Web Platforms & Extensions (28+ Live Releases)', M, y, 9.4, true, BLACK);
  y -= 11.4;
  drawBullet({
    prefix: 'Android Apps:',
    text: 'Ananta Brahmanda, Ananta Gita, Water Ejector, Ananta Sanatan (In Development)',
    linkLabel: 'Play Store',
    linkUri: 'https://play.google.com/store/apps/dev?id=4926136840256493221',
    size: 9.0,
  });
  drawBullet({
    prefix: '3D Web & Platforms:',
    text: 'Water Simulator, Premium Portfolio 3D, Gaystiny, Mandir Dharshan, Who Is God?',
    linkLabel: 'Portfolio 3D',
    linkUri: SITE_URL,
    size: 9.0,
  });
  drawBullet({
    prefix: 'Browser Extensions (MV3):',
    text: 'InstaSwift, FacebookSwift, WhatsAppSwift',
    linkLabel: 'GitHub',
    linkUri: 'https://github.com/ishanmall',
    size: 9.0,
  });
  drawBullet({
    prefix: '17 Interactive 3D Web Games:',
    text: "Built browser-based 3D games in Three.js / WebGL including 3D World Car Game, 3D Chess, 3D Indian Chess, Carrom, Ludo, Rubik's Cube Solver, Sudoku, Air Hockey, Checkers, and 2048",
    linkLabel: 'Play All',
    linkUri: `${SITE_URL}/#projects`,
    size: 9.0,
  });
  y += 1.5;

  drawSection('Certifications & Training');
  drawBullet({
    prefix: 'NASA (ARSET & Open Science):',
    text: 'Completed 7 certifications in Fundamentals of Remote Sensing, Air Quality Applications, Hyperspectral Data for Land & Coastal Systems, Sustainable Earth Science, and NASA Open Science 101.',
    size: 9.0,
  });
  drawBullet({
    prefix: 'ISRO / IIRS (13 Specialized Courses):',
    text: 'Certified in AI/ML for Geodata Analysis & Hydroinformatics, GIS & GNSS, Microwave & Hyperspectral Remote Sensing, NISAR Applications, Tropical Cyclone Forecasting, and Planetary Raman Spectroscopy.',
    size: 9.0,
  });
  drawBullet({
    prefix: 'Android & Artificial Intelligence:',
    text: 'Certified in Android App Development with AI, YUVA AI for All, and Operating Systems Basics.',
    size: 9.0,
  });
  drawBullet({
    prefix: 'Achievements:',
    text: "Participant, TATA Crucible Campus Quiz 2025 and Puzzler's Pursuit.",
    size: 9.0,
  });

  const objects = [];
  const addObj = (body) => { objects.push(body); return objects.length; };

  addObj('');
  addObj('');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const streamStr = cmds.join('\n');
  const contentId = addObj(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream`);
  const annotIds = annots.map((a) =>
    addObj(
      `<< /Type /Annot /Subtype /Link /Rect [${a.rect.map((n) => n.toFixed(2)).join(' ')}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${encodePdfStr(a.uri)}) >> >>`
    )
  );
  const annotEntry = annotIds.length ? ` /Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : '';
  const pageId = addObj(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R${annotEntry} >>`
  );

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Kids [${pageId} 0 R] /Count 1 >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((body, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'Ishan_Mall_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 1500);
};

const SEOHead = ({ lang = 'en' }) => {
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    const title = lang === 'hi'
      ? 'ईशान मल्ल (Ishan Mall) — एंड्रॉइड डेवलपर, सॉफ्टवेयर इंजीनियर, ऐप्स, वेबसाइट्स व प्रमाणपत्र'
      : 'Ishan Mall — Android Developer, Software Engineer | Apps, 3D Websites & Certifications';
    const desc = 'Official portfolio of Ishan Mall (B.Tech CSE, AKTU, Gorakhpur). Published Android apps, 3D WebGL/React websites, water & astrophysics simulators, 3D web games, Chrome extensions, and NASA/ISRO certifications.';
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

class SceneErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.warn('3D fallback:', err?.message || err); }
  render() { return this.state.hasError ? (this.props.fallback ?? null) : this.props.children; }
}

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

const START_POINT = trackCurve.getPointAt(SCROLL_T_START);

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
  const uvAttr = new THREE.Float32BufferAttribute(uvs, 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', uvAttr);
  g.setAttribute('uv1', uvAttr);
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

const makeFacadeFallbackTex = (hue, warm, isEmissiveMask = false) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isEmissiveMask ? '#000000' : (warm ? '#d6d3ce' : '#cbd5e1');
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 18; y < 492; y += 34) {
    if (!isEmissiveMask) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, y - 4, 256, 3);
    }
    for (let x = 14; x < 242; x += 38) {
      if (isEmissiveMask) {
        const lit = ((x * 17 + y * 31) % 7) > 2;
        if (lit) {
          ctx.fillStyle = ((x + y) % 3 === 0) ? '#fde68a' : '#bae6fd';
          ctx.fillRect(x + 2, y + 2, 22, 18);
        }
      } else {
        ctx.fillStyle = `hsl(${hue}, 38%, ${32 + ((x * y) % 18)}%)`;
        ctx.fillRect(x, y, 26, 22);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(x + 2, y + 2, 22, 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeMilestoneSignTex = (title, subtitle, accentHex) => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = accentHex;
  ctx.fillRect(24, 28, 12, 104);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(title, 54, 78);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 22px monospace';
  ctx.fillText(subtitle, 54, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeBillboardTex = (eyebrow, title, subtitle, accentHex, flipY = false) => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 410;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 1024, 410);
  bg.addColorStop(0, '#0b1120');
  bg.addColorStop(0.6, '#111827');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 410);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 988, 374);

  ctx.fillStyle = accentHex;
  ctx.fillRect(46, 54, 16, 302);

  ctx.fillStyle = accentHex;
  ctx.font = '800 30px monospace';
  ctx.fillText(eyebrow, 92, 114);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText(title, 92, 224);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText(subtitle, 92, 302);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(92, 330, 840, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = flipY;
  tex.needsUpdate = true;
  return tex;
};

const makeGlowPoolTex = (innerColor, midColor) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.45, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const SkyDome = ({ themeMode, reducedMotion }) => {
  const domeRef = useRef(null);
  const { camera, gl, scene } = useThree();
  const targetColors = useMemo(() => ({
    top: new THREE.Color(), mid: new THREE.Color(), horizon: new THREE.Color(), fog: new THREE.Color(),
    sunGlow: new THREE.Color(), cloud: new THREE.Color(), sunDir: new THREE.Vector3(),
  }), []);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(SCENE_THEMES.day.top) },
      midColor: { value: new THREE.Color(SCENE_THEMES.day.mid) },
      horizonColor: { value: new THREE.Color(SCENE_THEMES.day.horizon) },
      sunGlowColor: { value: new THREE.Color(SCENE_THEMES.day.sunGlowColor) },
      cloudColor: { value: new THREE.Color(SCENE_THEMES.day.cloudColor) },
      sunDir: { value: new THREE.Vector3(...SCENE_THEMES.day.sunDir).normalize() },
      starOpacity: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunGlowColor;
      uniform vec3 cloudColor;
      uniform vec3 sunDir;
      uniform float starOpacity;
      uniform float uTime;
      varying vec3 vPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.22, 0.86, h));

        float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
        float mie = pow(sunDot, 10.0) * 0.38 + pow(sunDot, 160.0) * 0.9;
        float disk = smoothstep(0.9982, 0.9994, sunDot);
        col += sunGlowColor * (mie + disk * 1.15) * smoothstep(-0.04, 0.12, dir.y);

        if (dir.y > 0.03) {
          vec2 cloudUv = dir.xz / (dir.y + 0.22) * 1.35 + vec2(uTime * 0.012, uTime * 0.006);
          float cVal = fbm(cloudUv);
          float cMask = smoothstep(0.48, 0.82, cVal) * smoothstep(0.03, 0.26, dir.y) * (1.0 - starOpacity * 0.65);
          vec3 litCloud = mix(cloudColor * 0.86, sunGlowColor * 1.1, pow(sunDot, 4.0) * 0.55);
          col = mix(col, litCloud, cMask * 0.58);
        }

        if (starOpacity > 0.01 && dir.y > 0.06) {
          vec2 starGrid = floor(dir.xz / (dir.y + 0.15) * 95.0);
          float sHash = hash21(starGrid);
          if (sHash > 0.992) {
            float twinkle = 0.55 + 0.45 * sin(uTime * 2.6 + sHash * 600.0);
            col += vec3(0.92, 0.96, 1.0) * starOpacity * twinkle * smoothstep(0.06, 0.35, dir.y);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  }), []);

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }, delta) => {
    if (domeRef.current) domeRef.current.position.copy(camera.position);
    const cfg = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 4);
    targetColors.top.set(cfg.top);
    targetColors.mid.set(cfg.mid);
    targetColors.horizon.set(cfg.horizon);
    targetColors.fog.set(cfg.fog);
    targetColors.sunGlow.set(cfg.sunGlowColor);
    targetColors.cloud.set(cfg.cloudColor);
    targetColors.sunDir.set(...cfg.sunDir).normalize();

    mat.uniforms.topColor.value.lerp(targetColors.top, k);
    mat.uniforms.midColor.value.lerp(targetColors.mid, k);
    mat.uniforms.horizonColor.value.lerp(targetColors.horizon, k);
    mat.uniforms.sunGlowColor.value.lerp(targetColors.sunGlow, k);
    mat.uniforms.cloudColor.value.lerp(targetColors.cloud, k);
    mat.uniforms.sunDir.value.lerp(targetColors.sunDir, k).normalize();
    mat.uniforms.starOpacity.value = THREE.MathUtils.lerp(mat.uniforms.starOpacity.value, cfg.starOpacity, k);
    if (!reducedMotion) mat.uniforms.uTime.value = clock.elapsedTime;

    if (scene.fog) scene.fog.color.lerp(targetColors.fog, k);
    gl.toneMappingExposure = THREE.MathUtils.lerp(gl.toneMappingExposure, cfg.exposure, k);
    gl.setClearColor(scene.fog ? scene.fog.color : targetColors.fog);
  });

  return (
    <mesh ref={domeRef} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[128, 32, 20]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
};

const DynamicSunLight = ({ scrollYProgress, themeMode, isMobile }) => {
  const lightRef = useRef(null);
  const targetObj = useMemo(() => new THREE.Object3D(), []);
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const shadowSize = isMobile ? 1024 : 2048;

  useEffect(() => {
    if (lightRef.current) lightRef.current.target = targetObj;
  }, [targetObj]);

  useFrame(() => {
    if (!lightRef.current) return;
    const t = scrollToT(THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1));
    const { point } = getTrackFrame(t, frameRef.current);
    targetObj.position.set(point.x, DECK_Y, point.z - 4);
    targetObj.updateMatrixWorld();
    lightRef.current.position.set(
      point.x + theme.sunPos[0],
      theme.sunPos[1],
      point.z - 4 + theme.sunPos[2]
    );
  });

  return (
    <>
      <primitive object={targetObj} />
      <directionalLight
        ref={lightRef}
        castShadow
        intensity={theme.sunInt}
        color={theme.sunColor}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-camera-near={2}
        shadow-camera-far={120}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
      />
    </>
  );
};

const SpeedParticles = ({ scrollYProgress, telemetryRef, reducedMotion, themeMode }) => {
  const pointsRef = useRef(null);
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const count = 160;

  const { geo, mat } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 14;
      positions[i * 3 + 1] = 0.25 + rand() * 5.2;
      positions[i * 3 + 2] = (rand() - 0.5) * 32;
      scales[i] = 0.6 + rand() * 1.4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 0 },
        uColor: { value: new THREE.Color('#38bdf8') },
        uOpacity: { value: 0.35 },
      },
      vertexShader: `
        attribute float aScale;
        uniform float uTime;
        uniform float uSpeed;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          float drift = uTime * (1.2 + uSpeed * 18.0);
          p.z = mod(p.z + drift + 16.0, 32.0) - 16.0;
          p.y += sin(uTime * 1.6 + p.x * 0.7) * 0.14;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aScale * (28.0 / max(-mv.z, 1.0));
          vAlpha = smoothstep(16.0, 4.0, abs(p.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = pow(1.0 - d * 2.0, 2.0);
          gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
        }
      `,
    });
    return { geo: g, mat: m };
  }, []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(({ clock }) => {
    if (!pointsRef.current || reducedMotion) return;
    const t = scrollToT(THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1));
    const { point } = getTrackFrame(t, frameRef.current);
    pointsRef.current.position.set(point.x, DECK_Y, point.z);
    const speedNorm = Math.min(1, (telemetryRef?.current?.speedKmh || 0) / 180);
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uSpeed.value = speedNorm;
    mat.uniforms.uColor.value.set(themeMode === 'sunset' ? '#fdba74' : themeMode === 'night' ? '#38bdf8' : '#e0f2fe');
    mat.uniforms.uOpacity.value = (themeMode === 'day' ? 0.22 : 0.42) + speedNorm * 0.35;
  });

  if (reducedMotion) return null;
  return <points ref={pointsRef} geometry={geo} material={mat} frustumCulled={false} />;
};

const CityRoadMesh = ({ maps, isMobile, themeMode, hideProceduralLamps = false }) => {
  const dashRef = useRef(null), poleRef = useRef(null), armRef = useRef(null), headRef = useRef(null), coneRef = useRef(null);
  const fallbackRoad = useMemo(() => (maps?.road?.map ? null : makeAsphaltFallbackTex()), [maps]);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const wetnessUniform = useRef({ value: SCENE_THEMES.day.roadWetness });

  const roadMaterial = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: maps?.road?.map ? '#9aa6b8' : '#ffffff',
      map: maps?.road?.map || fallbackRoad,
      normalMap: maps?.road?.normalMap || null,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: maps?.road?.roughnessMap || null,
      metalnessMap: maps?.road?.metalnessMap || null,
      aoMap: maps?.road?.aoMap || null,
      aoMapIntensity: maps?.road?.aoMap ? 0.9 : 0,
      roughness: maps?.road?.roughnessMap ? 0.72 : 0.65,
      metalness: maps?.road?.metalnessMap ? 0.42 : 0.16,
      envMapIntensity: 1.45,
    });
    m.customProgramCacheKey = () => 'wet-asphalt-pbr-v1';
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uWetness = wetnessUniform.current;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', 'varying vec3 vRoadWorldPos;\n#include <common>')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRoadWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `
          uniform float uWetness;
          varying vec3 vRoadWorldPos;
          float roadHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float roadNoise(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(roadHash(i), roadHash(i + vec2(1.0, 0.0)), f.x),
              mix(roadHash(i + vec2(0.0, 1.0)), roadHash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          #include <common>
        `)
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          float puddleN = roadNoise(vRoadWorldPos.xz * 0.14) * 0.65 + roadNoise(vRoadWorldPos.xz * 0.42) * 0.35;
          float puddleMask = smoothstep(0.46, 0.74, puddleN) * uWetness;
          roughnessFactor = mix(roughnessFactor, 0.07, puddleMask);
        `)
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          float wetDark = 1.0 - smoothstep(0.46, 0.74, roadNoise(vRoadWorldPos.xz * 0.14) * 0.65 + roadNoise(vRoadWorldPos.xz * 0.42) * 0.35) * uWetness * 0.34;
          diffuseColor.rgb *= wetDark;
        `);
    };
    return m;
  }, [maps, fallbackRoad]);

  useEffect(() => () => roadMaterial.dispose(), [roadMaterial]);

  useFrame((_, delta) => {
    const targetWet = (SCENE_THEMES[themeMode] || SCENE_THEMES.day).roadWetness;
    wetnessUniform.current.value = THREE.MathUtils.lerp(wetnessUniform.current.value, targetWet, 1 - Math.exp(-Math.min(delta, 0.1) * 4));
  });

  const assets = useMemo(() => {
    const segs = isMobile ? 160 : 260;
    const roadGeo = buildRibbonGeo(segs, -ROAD_HALF, ROAD_HALF, DECK_Y + 0.01, 2, 92);
    const leftEdgeGeo = buildRibbonGeo(segs, -ROAD_HALF + 0.14, -ROAD_HALF + 0.28, DECK_Y + 0.025, 1, 1);
    const rightEdgeGeo = buildRibbonGeo(segs, ROAD_HALF - 0.28, ROAD_HALF - 0.14, DECK_Y + 0.025, 1, 1);
    const leftWalkGeo = buildSidewalkGeo(segs, -1);
    const rightWalkGeo = buildSidewalkGeo(segs, 1);

    const dashes = [], poles = [], arms = [], heads = [], cones = [];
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
        const hx = bx - right.x * side * 1.15;
        const hz = bz - right.z * side * 1.15;
        poles.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 2.7, bz), q, one));
        arms.push(new THREE.Matrix4().compose(new THREE.Vector3(bx - right.x * side * 0.65, DECK_Y + 5.15, bz - right.z * side * 0.65), q, one));
        heads.push(new THREE.Matrix4().compose(new THREE.Vector3(hx, DECK_Y + 5.05, hz), q, one));
        cones.push(new THREE.Matrix4().compose(new THREE.Vector3(hx, DECK_Y + 2.55, hz), q, one));
      }
    }
    return { roadGeo, leftEdgeGeo, rightEdgeGeo, leftWalkGeo, rightWalkGeo, dashes, poles, arms, heads, cones };
  }, [isMobile]);

  useEffect(() => {
    const apply = (ref, list) => {
      if (!ref.current) return;
      list.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(dashRef, assets.dashes);
    if (!hideProceduralLamps) {
      apply(poleRef, assets.poles);
      apply(armRef, assets.arms);
      apply(headRef, assets.heads);
      apply(coneRef, assets.cones);
    }
  }, [assets, hideProceduralLamps, theme.lampConeOpacity]);

  useEffect(() => () => {
    [assets.roadGeo, assets.leftEdgeGeo, assets.rightEdgeGeo, assets.leftWalkGeo, assets.rightWalkGeo].forEach((g) => g.dispose());
    fallbackRoad?.dispose();
  }, [assets, fallbackRoad]);

  return (
    <group>
      <mesh position={[0, GROUND_Y, -100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 560]} />
        <meshStandardMaterial
          color={themeMode === 'night' ? '#334155' : (maps?.ground?.map ? '#cbd5e1' : '#dbe3ec')}
          map={maps?.ground?.map || null}
          normalMap={maps?.ground?.normalMap || null}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughness={0.92}
        />
      </mesh>
      <mesh geometry={assets.roadGeo} material={roadMaterial} receiveShadow />
      <mesh geometry={assets.leftEdgeGeo} receiveShadow><meshStandardMaterial color="#f8fafc" roughness={0.6} /></mesh>
      <mesh geometry={assets.rightEdgeGeo} receiveShadow><meshStandardMaterial color="#f8fafc" roughness={0.6} /></mesh>
      <mesh geometry={assets.leftWalkGeo} receiveShadow castShadow><meshStandardMaterial color={themeMode === 'night' ? '#64748b' : '#d9e0e8'} map={maps?.sidewalk?.map || null} roughness={0.86} /></mesh>
      <mesh geometry={assets.rightWalkGeo} receiveShadow castShadow><meshStandardMaterial color={themeMode === 'night' ? '#64748b' : '#d9e0e8'} map={maps?.sidewalk?.map || null} roughness={0.86} /></mesh>

      <instancedMesh ref={dashRef} args={[null, null, assets.dashes.length]} frustumCulled={false} receiveShadow>
        <boxGeometry args={[0.16, 0.02, 1.55]} />
        <meshStandardMaterial color="#fef08a" roughness={0.55} />
      </instancedMesh>

      {!hideProceduralLamps && (
        <>
          <instancedMesh ref={poleRef} args={[null, null, assets.poles.length]} frustumCulled={false} castShadow receiveShadow>
            <cylinderGeometry args={[0.06, 0.09, 5.1, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.28} />
          </instancedMesh>
          <instancedMesh ref={armRef} args={[null, null, assets.arms.length]} frustumCulled={false} castShadow>
            <boxGeometry args={[1.35, 0.08, 0.08]} />
            <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.28} />
          </instancedMesh>
          <instancedMesh ref={headRef} args={[null, null, assets.heads.length]} frustumCulled={false}>
            <boxGeometry args={[0.55, 0.12, 0.24]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={theme.lampGlow} toneMapped={false} />
          </instancedMesh>
          {theme.lampConeOpacity > 0 && (
            <instancedMesh ref={coneRef} args={[null, null, assets.cones.length]} frustumCulled={false}>
              <coneGeometry args={[2.1, 4.9, 12, 1, true]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={theme.lampConeOpacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
            </instancedMesh>
          )}
        </>
      )}
    </group>
  );
};

const TexturedCityRoad = ({ isMobile, themeMode, hideProceduralLamps }) => {
  const { scene } = useGLTF(MODELS.road, true, true, extendGLTFLoader);
  const maps = useMemo(() => {
    let mat = null;
    scene.traverse((c) => { if (c.isMesh && c.material && !mat) mat = c.material; });
    if (!mat) return null;
    const prep = (tex, rx, ry, isColor = false) => {
      if (!tex) return null;
      const t = tex.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = isMobile ? 2 : 8;
      if (isColor) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    return {
      road: {
        map: prep(mat.map, 1.8, 92, true),
        normalMap: prep(mat.normalMap, 1.8, 92),
        roughnessMap: prep(mat.roughnessMap, 1.8, 92),
        metalnessMap: prep(mat.metalnessMap || mat.roughnessMap, 1.8, 92),
        aoMap: prep(mat.aoMap, 1.8, 92),
      },
      sidewalk: { map: prep(mat.map, 0.8, 92, true) },
      ground: { map: prep(mat.map, 84, 90, true), normalMap: prep(mat.normalMap, 84, 90) },
    };
  }, [scene, isMobile]);

  useEffect(() => () => { if (maps) Object.values(maps).forEach((g) => Object.values(g).forEach((t) => t?.dispose())); }, [maps]);
  return <CityRoadMesh maps={maps} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={hideProceduralLamps} />;
};

const CityBuildingsMesh = ({ facadeMaps, isMobile, themeMode }) => {
  const towerARef = useRef(null), towerBRef = useRef(null), towerCRef = useRef(null), roofRef = useRef(null);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;

  const fallbackMats = useMemo(() => ({
    a: facadeMaps?.a ? null : makeFacadeFallbackTex(210, false, false),
    b: facadeMaps?.b ? null : makeFacadeFallbackTex(200, true, false),
    c: facadeMaps?.c ? null : makeFacadeFallbackTex(198, false, false),
    windowMask: makeFacadeFallbackTex(210, false, true),
  }), [facadeMaps]);

  const { listA, listB, listC, roofs } = useMemo(() => {
    const listA = [], listB = [], listC = [], roofs = [], placed = [];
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
          const variant = (i + rIdx * 2 + (side > 0 ? 1 : 0)) % 3;
          if (variant === 0) listA.push(bodyMat);
          else if (variant === 1) listB.push(bodyMat);
          else listC.push(bodyMat);

          roofs.push(new THREE.Matrix4().compose(new THREE.Vector3(x, GROUND_Y + h + 0.45, z), q, new THREE.Vector3(w * 0.72, 0.9, d * 0.72)));
          placed.push([x, z, Math.max(w, d) * 0.55]);
        }
      }
    });
    return { listA, listB, listC, roofs };
  }, [isMobile]);

  useEffect(() => {
    const apply = (ref, arr) => {
      if (!ref.current) return;
      arr.forEach((m, i) => ref.current.setMatrixAt(i, m));
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(towerARef, listA); apply(towerBRef, listB); apply(towerCRef, listC); apply(roofRef, roofs);
  }, [listA, listB, listC, roofs]);

  useEffect(() => () => {
    fallbackMats.a?.dispose(); fallbackMats.b?.dispose(); fallbackMats.c?.dispose(); fallbackMats.windowMask?.dispose();
  }, [fallbackMats]);

  return (
    <group>
      {listA.length > 0 && (
        <instancedMesh ref={towerARef} args={[null, null, listA.length]} frustumCulled={false} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#f1f5f9" map={facadeMaps?.a || fallbackMats.a} emissive="#fef08a" emissiveMap={fallbackMats.windowMask} emissiveIntensity={theme.windowGlow} roughness={0.54} metalness={0.26} envMapIntensity={1.2} />
        </instancedMesh>
      )}
      {listB.length > 0 && (
        <instancedMesh ref={towerBRef} args={[null, null, listB.length]} frustumCulled={false} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#f8fafc" map={facadeMaps?.b || facadeMaps?.a || fallbackMats.b} emissive="#bae6fd" emissiveMap={fallbackMats.windowMask} emissiveIntensity={theme.windowGlow * 0.85} roughness={0.6} metalness={0.2} envMapIntensity={1.15} />
        </instancedMesh>
      )}
      {listC.length > 0 && (
        <instancedMesh ref={towerCRef} args={[null, null, listC.length]} frustumCulled={false} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#dbeafe" map={facadeMaps?.c || facadeMaps?.a || fallbackMats.c} roughnessMap={facadeMaps?.glassRough || null} metalnessMap={facadeMaps?.glassRough || null} emissive="#38bdf8" emissiveMap={fallbackMats.windowMask} emissiveIntensity={theme.windowGlow * 0.95} roughness={0.2} metalness={0.75} envMapIntensity={1.55} />
        </instancedMesh>
      )}
      {roofs.length > 0 && (
        <instancedMesh ref={roofRef} args={[null, null, roofs.length]} frustumCulled={false} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#64748b" map={facadeMaps?.roof || null} roughness={0.75} metalness={0.22} />
        </instancedMesh>
      )}
    </group>
  );
};

const TexturedCityBuildings = ({ isMobile, themeMode }) => {
  const { scene } = useGLTF(MODELS.buildings, true, true, extendGLTFLoader);
  const facadeMaps = useMemo(() => {
    const byName = {}, anyMaps = [];
    let glassRough = null;
    scene.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const name = c.material.name || '';
      if (c.material.map) {
        if (!byName[name]) byName[name] = c.material.map;
        if (!anyMaps.includes(c.material.map)) anyMaps.push(c.material.map);
      }
      if (!glassRough && /Material\.002|Material\.005|Material\.010/i.test(name) && (c.material.roughnessMap || c.material.metalnessMap)) {
        glassRough = c.material.roughnessMap || c.material.metalnessMap;
      }
    });
    const cloneTex = (tex, rx, ry, isColor = true) => {
      if (!tex) return null;
      const t = tex.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      if (isColor) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return t;
    };
    const m1 = byName['Material.001'] || anyMaps[0] || null;
    const m2 = byName['Material.004'] || byName['Material.007'] || anyMaps[1] || m1;
    const m3 = byName['Material.009'] || byName['Material.011'] || byName['Material.002'] || byName['Material.005'] || anyMaps[2] || m1;
    return {
      a: cloneTex(m1, 1, 2, true),
      b: cloneTex(m2, 1, 2, true),
      c: cloneTex(m3, 1, 2, true),
      roof: cloneTex(byName['Material.003'] || null, 1, 1, true),
      glassRough: cloneTex(glassRough, 1, 2, false),
    };
  }, [scene]);

  useEffect(() => () => Object.values(facadeMaps).forEach((t) => t?.dispose()), [facadeMaps]);
  return <CityBuildingsMesh facadeMaps={facadeMaps} isMobile={isMobile} themeMode={themeMode} />;
};

const RoadsideTrees = ({ isMobile, reducedMotion }) => {
  const { scene } = useGLTF(MODELS.tree, true, true, extendGLTFLoader);
  const trunkRef = useRef(null), leafRef = useRef(null), planterRef = useRef(null);
  const windUniform = useRef({ value: 0 });

  const data = useMemo(() => {
    scene.updateWorldMatrix(true, true);
    const meshes = [];
    scene.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) meshes.push(o); });
    if (!meshes.length) return null;

    const instancedLeaves = meshes.find((m) => m.isInstancedMesh) || null;
    const trunkCandidates = meshes.filter((m) => m !== instancedLeaves);
    trunkCandidates.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count);
    const trunkMesh = trunkCandidates[0] || meshes[0];
    const leafMesh = instancedLeaves || trunkCandidates.find((m) => m !== trunkMesh) || null;

    const leafMat = leafMesh?.material ? leafMesh.material.clone() : null;
    if (leafMat) {
      leafMat.alphaTest = 0.25;
      leafMat.side = THREE.DoubleSide;
      leafMat.transparent = false;
      leafMat.customProgramCacheKey = () => 'roadside-tree-wind-v1';
      leafMat.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = windUniform.current;
        shader.vertexShader = `uniform float uWindTime;\n${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float phase = position.y * 0.8;
          #ifdef USE_INSTANCING
            phase += instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.35;
          #endif
          transformed.x += sin(uWindTime * 1.9 + phase) * 0.14;
          transformed.z += cos(uWindTime * 1.4 + phase) * 0.09;`
        );
      };
      leafMat.needsUpdate = true;
    }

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
    const leavesPerTree = isMobile ? 16 : 28;
    const dummy = new THREE.Object3D(), treeWorld = new THREE.Matrix4(), q = new THREE.Quaternion(), instM = new THREE.Matrix4();

    spots.forEach(({ x, z, scale, rot }) => {
      q.setFromAxisAngle(WORLD_UP, rot);
      treeWorld.compose(new THREE.Vector3(x, DECK_Y + 0.14, z), q, new THREE.Vector3(scale, scale, scale));
      trunkMats.push(treeWorld.clone().multiply(trunkMesh.matrixWorld));
      planterMats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, DECK_Y + 0.2, z), q, new THREE.Vector3(1.15, 0.14, 1.15)));

      if (leafMesh) {
        if (leafMesh.isInstancedMesh && leafMesh.count > 0) {
          const step = Math.max(1, Math.floor(leafMesh.count / leavesPerTree));
          const leafWorldBase = treeWorld.clone().multiply(leafMesh.matrixWorld);
          for (let k = 0; k < leafMesh.count; k += step) {
            leafMesh.getMatrixAt(k, instM);
            leafMats.push(leafWorldBase.clone().multiply(instM));
          }
        } else {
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

  useFrame(({ clock }) => {
    if (!reducedMotion) windUniform.current.value = clock.elapsedTime;
  });

  useEffect(() => () => data?.leafMat?.dispose(), [data]);

  if (!data || !data.trunkMats.length) return null;

  return (
    <group>
      <instancedMesh ref={planterRef} args={[null, null, data.planterMats.length]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[data.trunkGeo, data.trunkMat, data.trunkMats.length]} frustumCulled={false} castShadow receiveShadow />
      {data.leafGeo && data.leafMats.length > 0 && (
        <instancedMesh ref={leafRef} args={[data.leafGeo, data.leafMat, data.leafMats.length]} frustumCulled={false} castShadow receiveShadow />
      )}
    </group>
  );
};

const RoadsideMilestones = ({ lang, themeMode }) => {
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const stops = useMemo(() => [
    { t: 0.31, en: 'EXPERIENCE', hi: 'अनुभव', sub: '01 • ANDROID & 3D', accent: '#06b6d4' },
    { t: 0.44, en: 'PROJECTS', hi: 'प्रोजेक्ट्स', sub: '02 • 31+ BUILDS', accent: '#ec4899' },
    { t: 0.56, en: 'IN THE LAB', hi: 'प्रयोगशाला', sub: '03 • ACTIVE REPOS', accent: '#f59e0b' },
    { t: 0.67, en: 'CERTIFICATIONS', hi: 'प्रमाणपत्र', sub: '04 • NASA & ISRO', accent: '#8b5cf6' },
  ].map((s) => {
    const { point, tangent } = getTrackFrame(s.t);
    const yaw = Math.atan2(tangent.x, tangent.z);
    const tex = makeMilestoneSignTex(lang === 'hi' ? s.hi : s.en, s.sub, s.accent);
    return { ...s, point, yaw, tex };
  }), [lang]);

  useEffect(() => () => stops.forEach((s) => s.tex.dispose()), [stops]);

  return (
    <group>
      {stops.map(({ en, point, yaw, tex, accent }) => (
        <group key={en} position={[point.x, DECK_Y, point.z]} rotation={[0, yaw, 0]}>
          <mesh position={[-4.55, 3.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.18, 6.2, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} />
          </mesh>
          <mesh position={[4.55, 3.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.18, 6.2, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} />
          </mesh>
          <mesh position={[0, 6.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.4, 0.24, 0.28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 5.45, 0.16]} castShadow>
            <planeGeometry args={[5.4, 1.65]} />
            <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={themeMode === 'night' ? 1.05 : themeMode === 'sunset' ? 0.55 : 0.22} roughness={0.32} />
          </mesh>
          <mesh position={[0, 5.45, -0.16]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[5.4, 1.65]} />
            <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={themeMode === 'night' ? 0.75 : 0.16} roughness={0.32} />
          </mesh>
          <mesh position={[0, 6.26, 0]}>
            <boxGeometry args={[5.6, 0.08, 0.34]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={theme.lampGlow} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const OptionalStreetLamps = ({ url, isMobile, themeMode }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const coneRef = useRef(null);
  const meshRefs = useRef([]);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;

  const data = useMemo(() => {
    const normalized = normalizeGLB(scene, 5.6);
    normalized.updateWorldMatrix(true, true);

    const placements = [];
    const cones = [];
    const lampStops = isMobile ? 16 : 26;
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);

    for (let i = 1; i < lampStops; i++) {
      const { point, tangent, right } = getTrackFrame(i / lampStops);
      const baseYaw = Math.atan2(tangent.x, tangent.z);
      for (const side of [-1, 1]) {
        const bx = point.x + right.x * side * (ROAD_HALF + 0.72);
        const bz = point.z + right.z * side * (ROAD_HALF + 0.72);
        if (minTrackDistXZ(bx, bz) < ROAD_HALF + 0.45) continue;
        q.setFromAxisAngle(WORLD_UP, baseYaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2));
        placements.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 0.16, bz), q, one));
        cones.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, DECK_Y + 2.65, bz), q, one));
      }
    }

    const parts = [];
    const glowMats = [];
    const instM = new THREE.Matrix4();

    normalized.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const srcMat = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!srcMat) return;
      const matName = (srcMat.name || '').toLowerCase();
      const objName = (o.name || '').toLowerCase();
      const isGlow =
        /glass|bulb|lamp|light|emissive/i.test(matName) ||
        /glass|bulb/i.test(objName) ||
        (srcMat.emissiveIntensity && srcMat.emissiveIntensity > 1);

      const mat = srcMat.clone();
      if (isGlow) {
        mat.toneMapped = false;
        if (!mat.emissive || mat.emissive.equals(new THREE.Color(0x000000))) {
          mat.emissive = new THREE.Color('#fef08a');
        }
        glowMats.push(mat);
      }

      const matrices = [];
      if (o.isInstancedMesh && o.count > 0) {
        for (let p = 0; p < placements.length; p++) {
          const base = placements[p].clone().multiply(o.matrixWorld);
          for (let k = 0; k < o.count; k++) {
            o.getMatrixAt(k, instM);
            matrices.push(base.clone().multiply(instM));
          }
        }
      } else {
        for (let p = 0; p < placements.length; p++) {
          matrices.push(placements[p].clone().multiply(o.matrixWorld));
        }
      }

      parts.push({ geometry: o.geometry, material: mat, matrices, isGlow });
    });

    return { parts, glowMats, cones };
  }, [scene, isMobile]);

  useEffect(() => {
    const intensity = themeMode === 'night' ? 8.5 : themeMode === 'sunset' ? 4.4 : 1.3;
    data.glowMats.forEach((m) => {
      m.emissiveIntensity = intensity;
      m.needsUpdate = true;
    });
  }, [themeMode, data]);

  useEffect(() => {
    data.parts.forEach((part, idx) => {
      const ref = meshRefs.current[idx];
      if (!ref) return;
      part.matrices.forEach((m, i) => ref.setMatrixAt(i, m));
      ref.instanceMatrix.needsUpdate = true;
    });
    if (coneRef.current) {
      data.cones.forEach((m, i) => coneRef.current.setMatrixAt(i, m));
      coneRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [data, theme.lampConeOpacity]);

  useEffect(() => () => {
    data.parts.forEach((p) => p.material?.dispose());
  }, [data]);

  if (!data.parts.length) return null;

  return (
    <group>
      {data.parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => { meshRefs.current[idx] = el; }}
          args={[part.geometry, part.material, part.matrices.length]}
          frustumCulled={false}
          castShadow={!part.isGlow}
          receiveShadow={!part.isGlow}
        />
      ))}
      {theme.lampConeOpacity > 0 && data.cones.length > 0 && (
        <instancedMesh ref={coneRef} args={[null, null, data.cones.length]} frustumCulled={false}>
          <coneGeometry args={[2.3, 5.1, 12, 1, true]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={theme.lampConeOpacity} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </instancedMesh>
      )}
    </group>
  );
};

const OptionalRoadsideBillboards = ({ url, lang, themeMode }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);

  const boards = useMemo(() => {
    const base = normalizeGLB(scene, 7.6);
    const defs = [
      {
        t: 0.28, side: 1, accent: '#06b6d4',
        eyebrowEn: 'ANDROID • 3D WEBGL • AI', eyebrowHi: 'एंड्रॉइड • 3D WEBGL • AI',
        titleEn: 'ISHAN MALL', titleHi: 'ईशान मल्ल',
        subEn: '31+ LIVE APPS, GAMES & SIMULATORS', subHi: '31+ लाइव ऐप्स, गेम्स व सिमुलेटर',
      },
      {
        t: 0.40, side: -1, accent: '#ec4899',
        eyebrowEn: 'GOOGLE PLAY STORE', eyebrowHi: 'गूगल प्ले स्टोर',
        titleEn: 'GALLERYBOX', titleHi: 'गैलरीबॉक्स',
        subEn: 'KOTLIN • JETPACK COMPOSE • HILT', subHi: 'KOTLIN • JETPACK COMPOSE • HILT',
      },
      {
        t: 0.52, side: 1, accent: '#6366f1',
        eyebrowEn: '3D ASTROPHYSICS & HYDRODYNAMICS', eyebrowHi: '3D एस्ट्रोफिजिक्स व सिमुलेशन',
        titleEn: 'COSMIC CODEX', titleHi: 'कॉस्मिक कोडेक्स',
        subEn: 'CUSTOM GLSL SHADERS • THREE.JS', subHi: 'कस्टम GLSL शेडर्स • THREE.JS',
      },
      {
        t: 0.64, side: -1, accent: '#f59e0b',
        eyebrowEn: 'SPACE & REMOTE SENSING', eyebrowHi: 'अंतरिक्ष व रिमोट सेंसिंग',
        titleEn: 'NASA & ISRO', titleHi: 'नासा व इसरो',
        subEn: '20+ CERTIFIED TECHNICAL COURSES', subHi: '20+ प्रमाणित तकनीकी पाठ्यक्रम',
      },
    ];

    const items = [];
    const customMats = [];
    const customTexs = [];

    defs.forEach((d) => {
      const { point, tangent, right } = getTrackFrame(d.t);
      const lat = SIDEWALK_OUTER + 1.15;
      const x = point.x + right.x * d.side * lat;
      const z = point.z + right.z * d.side * lat;
      if (minTrackDistXZ(x, z) < SIDEWALK_OUTER + 0.5) return;

      const obj = cloneObjectSafe(base);
      let panelMat = null;
      let panelTex = null;

      obj.traverse((c) => {
        if (!c.isMesh) return;
        c.castShadow = true;
        c.receiveShadow = true;
        const n = (c.name || '').toLowerCase();
        if (n.includes('billboard_panel') || n === 'sm_billboard_panel_4') {
          const origFlipY = c.material?.map ? c.material.map.flipY : false;
          panelTex = makeBillboardTex(
            lang === 'hi' ? d.eyebrowHi : d.eyebrowEn,
            lang === 'hi' ? d.titleHi : d.titleEn,
            lang === 'hi' ? d.subHi : d.subEn,
            d.accent,
            origFlipY
          );
          panelMat = new THREE.MeshStandardMaterial({
            map: panelTex,
            emissive: new THREE.Color('#ffffff'),
            emissiveMap: panelTex,
            emissiveIntensity: 0.25,
            roughness: 0.35,
            metalness: 0.08,
          });
          c.material = panelMat;
          customMats.push(panelMat);
          customTexs.push(panelTex);
        }
      });

      const yaw = Math.atan2(-tangent.x, -tangent.z) + (d.side > 0 ? -0.34 : 0.34);
      items.push({ obj, pos: [x, GROUND_Y + 0.05, z], yaw, panelMat });
    });

    return { items, customMats, customTexs };
  }, [scene, lang]);

  useEffect(() => {
    const glow = themeMode === 'night' ? 1.15 : themeMode === 'sunset' ? 0.6 : 0.22;
    boards.customMats.forEach((m) => { m.emissiveIntensity = glow; });
  }, [themeMode, boards]);

  useEffect(() => () => {
    boards.customMats.forEach((m) => m.dispose());
    boards.customTexs.forEach((t) => t.dispose());
  }, [boards]);

  return (
    <group>
      {boards.items.map((b, i) => (
        <primitive key={i} object={b.obj} position={b.pos} rotation={[0, b.yaw, 0]} />
      ))}
    </group>
  );
};

const OptionalHoverDrone = ({ url, scrollYProgress, reducedMotion }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const model = useMemo(() => normalizeGLB(scene, 0.55), [scene]);
  const ref = useRef(null);
  const carTarget = useRef(new THREE.Vector3());
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = scrollToT(THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1));
    const { point, right } = getTrackFrame(Math.min(1, t + 0.03));
    const carFrame = getTrackFrame(t);
    const time = clock.elapsedTime;
    ref.current.position.set(
      point.x + right.x * (3.2 + Math.sin(time * 0.9) * 0.9),
      4.4 + Math.sin(time * 2.1) * 0.35,
      point.z + right.z * (3.2 + Math.sin(time * 0.9) * 0.9)
    );
    if (!reducedMotion) {
      carTarget.current.set(carFrame.point.x, carFrame.point.y + 0.9, carFrame.point.z);
      ref.current.lookAt(carTarget.current);
    }
  });
  return <primitive ref={ref} object={model} />;
};

const OptionalSkyAirship = ({ url, scrollYProgress, reducedMotion }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const clone = useMemo(() => {
    const c = cloneObjectSafe(scene);
    c.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        o.material.fog = false;
      }
    });
    return c;
  }, [scene]);
  const ref = useRef(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1);
    const { point } = getTrackFrame(Math.min(1, scrollToT(s) + 0.14));
    const time = reducedMotion ? 0 : clock.elapsedTime * 0.15;
    ref.current.position.set(point.x + Math.sin(time) * 14 - 8, 19 + Math.sin(time * 2.2) * 0.9, point.z - 18);
    ref.current.rotation.y = Math.cos(time) * 0.35 + Math.PI * 0.5;
  });
  return <primitive ref={ref} object={clone} scale={1.8} />;
};

const OptionalRoadsideCones = ({ url }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const clones = useMemo(() => {
    const base = normalizeGLB(scene, 0.72);
    return [-1, 1].flatMap((side) =>
      [0, 1, 2].map((k) => {
        const { point, right } = getTrackFrame(0.555 + k * 0.008);
        return {
          obj: cloneObjectSafe(base),
          pos: [point.x + right.x * side * (ROAD_HALF - 0.35), DECK_Y + 0.015, point.z + right.z * side * (ROAD_HALF - 0.35)],
        };
      })
    );
  }, [scene]);
  return <group>{clones.map((c, i) => <primitive key={i} object={c.obj} position={c.pos} />)}</group>;
};

const OptionalSidewalkBenches = ({ url, isMobile }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const clones = useMemo(() => {
    const base = normalizeGLB(scene, 0.95);
    const arr = [];
    const count = isMobile ? 6 : 12;
    for (let i = 0; i < count; i++) {
      const t = 0.22 + (i / count) * 0.58;
      const side = i % 2 === 0 ? -1 : 1;
      const { point, tangent, right } = getTrackFrame(t);
      arr.push({
        obj: cloneObjectSafe(base),
        pos: [point.x + right.x * side * (ROAD_HALF + 1.85), DECK_Y + 0.16, point.z + right.z * side * (ROAD_HALF + 1.85)],
        rot: Math.atan2(tangent.x, tangent.z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2),
      });
    }
    return arr;
  }, [scene, isMobile]);
  return <group>{clones.map((b, i) => <primitive key={i} object={b.obj} position={b.pos} rotation={[0, b.rot, 0]} />)}</group>;
};

const OptionalBusStops = ({ url }) => {
  const { scene } = useGLTF(url, true, true, extendGLTFLoader);
  const stops = useMemo(() => {
    const base = normalizeGLB(scene, 2.75);
    return [
      { t: 0.36, side: 1 },
      { t: 0.61, side: -1 },
    ].map(({ t, side }) => {
      const { point, tangent, right } = getTrackFrame(t);
      return {
        obj: cloneObjectSafe(base),
        pos: [point.x + right.x * side * (ROAD_HALF + 2.05), DECK_Y + 0.16, point.z + right.z * side * (ROAD_HALF + 2.05)],
        rot: Math.atan2(tangent.x, tangent.z) + (side > 0 ? -Math.PI / 2 : Math.PI / 2),
      };
    });
  }, [scene]);
  return <group>{stops.map((s, i) => <primitive key={i} object={s.obj} position={s.pos} rotation={[0, s.rot, 0]} />)}</group>;
};

const OptionalGLBProps = ({ avail, scrollYProgress, isMobile, reducedMotion, lang, themeMode }) => (
  <group>
    {avail.lamp && (
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <OptionalStreetLamps url={OPTIONAL_MODELS.lamp} isMobile={isMobile} themeMode={themeMode} />
        </Suspense>
      </SceneErrorBoundary>
    )}
    {avail.billboard && (
      <SceneErrorBoundary>
        <Suspense fallback={null}>
          <OptionalRoadsideBillboards url={OPTIONAL_MODELS.billboard} lang={lang} themeMode={themeMode} />
        </Suspense>
      </SceneErrorBoundary>
    )}
    {avail.drone && (
      <SceneErrorBoundary><Suspense fallback={null}><OptionalHoverDrone url={OPTIONAL_MODELS.drone} scrollYProgress={scrollYProgress} reducedMotion={reducedMotion} /></Suspense></SceneErrorBoundary>
    )}
    {avail.airship && (
      <SceneErrorBoundary><Suspense fallback={null}><OptionalSkyAirship url={OPTIONAL_MODELS.airship} scrollYProgress={scrollYProgress} reducedMotion={reducedMotion} /></Suspense></SceneErrorBoundary>
    )}
    {avail.cone && (
      <SceneErrorBoundary><Suspense fallback={null}><OptionalRoadsideCones url={OPTIONAL_MODELS.cone} /></Suspense></SceneErrorBoundary>
    )}
    {avail.bench && (
      <SceneErrorBoundary><Suspense fallback={null}><OptionalSidewalkBenches url={OPTIONAL_MODELS.bench} isMobile={isMobile} /></Suspense></SceneErrorBoundary>
    )}
    {avail.busStop && (
      <SceneErrorBoundary><Suspense fallback={null}><OptionalBusStops url={OPTIONAL_MODELS.busStop} /></Suspense></SceneErrorBoundary>
    )}
  </group>
);

const CameraRig = ({ scrollYProgress, isMobile, reducedMotion, cameraMode, telemetryRef }) => {
  const { camera } = useThree();
  const orbitRef = useRef(null);
  const offset = useRef(new THREE.Vector3(-2.4, 2.7, 8.6));
  const lookAt = useRef(new THREE.Vector3());
  const pos = useRef(new THREE.Vector3());
  const targetOff = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const ahead = useRef(new THREE.Vector3());
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const phys = useRef({ last: 0, speed: 0, dir: 0, reversing: false });

  useFrame((_, delta) => {
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1);
    const dt = Math.min(Math.max(delta, 1e-4), 0.1);
    const t = scrollToT(s);
    const f = getTrackFrame(t, frameRef.current);
    pos.current.copy(f.point);

    const p = phys.current;
    const ds = s - p.last;
    p.last = s;
    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds;
    if (p.dir > 0.002) p.reversing = false;
    else if (p.dir < -0.002) p.reversing = true;
    p.speed = THREE.MathUtils.lerp(p.speed, Math.abs(ds / dt) * 0.01, 0.15);

    if (telemetryRef?.current) {
      const kmh = Math.min(350, Math.round(p.speed * 26000));
      telemetryRef.current.speedKmh = kmh;
      telemetryRef.current.gear = kmh < 2 ? 'P' : (p.reversing ? 'R' : 'D');
      telemetryRef.current.progress = s;
    }

    if (cameraMode === 'orbit') {
      if (orbitRef.current) {
        orbitRef.current.target.lerp(ahead.current.set(pos.current.x, pos.current.y + 0.72, pos.current.z), 0.14);
        orbitRef.current.update();
      }
      return;
    }

    if (cameraMode === 'hood') {
      targetPos.current.copy(pos.current).addScaledVector(f.tangent, -0.2).add(new THREE.Vector3(0, 1.22, 0));
      camera.position.lerp(targetPos.current, reducedMotion ? 0.45 : 0.16);
      ahead.current.copy(pos.current).addScaledVector(f.tangent, 18);
      ahead.current.y += 0.95;
      lookAt.current.lerp(ahead.current, 0.2);
      camera.lookAt(lookAt.current);
      return;
    }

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

  if (cameraMode === 'orbit') {
    return (
      <OrbitControls
        ref={orbitRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={3.2}
        maxDistance={13}
        maxPolarAngle={Math.PI * 0.48}
        minPolarAngle={0.18}
      />
    );
  }
  return null;
};

const CarSoftShadow = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 512);
    ctx.save(); ctx.translate(128, 256); ctx.scale(1, 2);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
    g.addColorStop(0, 'rgba(6,10,20,0.78)');
    g.addColorStop(0.55, 'rgba(6,10,20,0.44)');
    g.addColorStop(0.82, 'rgba(6,10,20,0.12)');
    g.addColorStop(1, 'rgba(6,10,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[0, DECK_Y + 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.75, 5.4]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
};

const VolumetricBeamMaterial = ({ opacity }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uOpacity: { value: opacity },
      uColor: { value: new THREE.Color('#fff9db') },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float axial = pow(clamp(vUv.y, 0.0, 1.0), 1.7);
        float edge = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.35);
        gl_FragColor = vec4(uColor, axial * edge * uOpacity);
      }
    `,
  }), []);

  useEffect(() => { mat.uniforms.uOpacity.value = opacity; }, [opacity, mat]);
  useEffect(() => () => mat.dispose(), [mat]);
  return <primitive object={mat} attach="material" />;
};

const FallbackRoadster = ({ scrollYProgress, reducedMotion, carPaint, roofOpen }) => {
  const ref = useRef(null);
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const phys = useRef({ last: 0, dir: 0, reversing: false, yaw: 0 });
  const paint = CAR_PAINTS.find((p) => p.id === carPaint) || CAR_PAINTS[0];

  useFrame((_, delta) => {
    if (!ref.current) return;
    const s = THREE.MathUtils.clamp(scrollYProgress.get(), 0, 1);
    const dt = Math.min(Math.max(delta, 1e-4), 0.1);
    const p = phys.current;
    const ds = s - p.last;
    p.last = s;
    if ((ds > 0 && p.dir < 0) || (ds < 0 && p.dir > 0)) p.dir = 0;
    p.dir += ds;
    if (p.dir > 0.002) p.reversing = false;
    else if (p.dir < -0.002) p.reversing = true;

    const f = getTrackFrame(scrollToT(s), frameRef.current);
    ref.current.position.lerp(f.point, reducedMotion ? 0.4 : 0.18);
    const targetYaw = p.reversing ? Math.atan2(f.tangent.x, f.tangent.z) : Math.atan2(-f.tangent.x, -f.tangent.z);
    const yawDiff = Math.atan2(Math.sin(targetYaw - p.yaw), Math.cos(targetYaw - p.yaw));
    p.yaw += yawDiff * (reducedMotion ? 0.5 : 1 - Math.exp(-dt * 7));
    ref.current.rotation.set(0, p.yaw, 0);
  });

  return (
    <group ref={ref} position={[START_POINT.x, START_POINT.y, START_POINT.z]}>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.5, 4.5]} />
        <meshPhysicalMaterial color={paint.hex} metalness={paint.metalness} roughness={paint.roughness} clearcoat={paint.clearcoat} clearcoatRoughness={0.08} />
      </mesh>
      {!roofOpen && (
        <mesh position={[0, 0.85, 0.15]} castShadow>
          <boxGeometry args={[1.45, 0.34, 1.9]} />
          <meshPhysicalMaterial color="#0f172a" metalness={0.85} roughness={0.12} clearcoat={1} />
        </mesh>
      )}
      {[[-0.95, 0.34, -1.35], [0.95, 0.34, -1.35], [-0.95, 0.34, 1.35], [0.95, 0.34, 1.35]].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.28, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      ))}
      <CarSoftShadow />
    </group>
  );
};

const AventadorCar = ({ url, scrollYProgress, isMobile, reducedMotion, carPaint, roofOpen, wingMode, themeMode }) => {
  const carGroup = useRef(null);
  const targetPos = useRef(new THREE.Vector3());
  const frameRef = useRef({ point: new THREE.Vector3(), tangent: new THREE.Vector3(), right: new THREE.Vector3() });
  const nextTangent = useRef(new THREE.Vector3());
  const crossTmp = useRef(new THREE.Vector3());
  const phys = useRef({ last: 0, speed: 0, dir: 0, reversing: false, yaw: 0, brakeGlow: 3.5, steerAngle: 0, roofAnim: 0, wingAnim: 0 });
  const { scene: rawScene } = useGLTF(url, true, true, extendGLTFLoader);
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;

  const glowPools = useMemo(() => ({
    head: makeGlowPoolTex('rgba(255,250,220,0.42)', 'rgba(255,244,195,0.14)'),
    tail: makeGlowPoolTex('rgba(255,36,36,0.38)', 'rgba(255,20,20,0.12)'),
  }), []);

  useEffect(() => () => { glowPools.head.dispose(); glowPools.tail.dispose(); }, [glowPools]);

  const { carScene, rig, transform } = useMemo(() => {
    const cloned = cloneObjectSafe(rawScene);
    cloned.updateWorldMatrix(true, true);

    const fullBox = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    fullBox.getSize(size);
    fullBox.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z, 0.001);
    const normScale = maxHoriz > 8 || maxHoriz < 2 ? 4.6 / maxHoriz : 1;

    let lfZ = null, lrZ = null;
    const wp = new THREE.Vector3();
    cloned.traverse((o) => {
      const n = (o.name || '').toLowerCase();
      if (/^wheel_lf/.test(n)) { o.getWorldPosition(wp); lfZ = wp.z; }
      if (/^wheel_lr/.test(n)) { o.getWorldPosition(wp); lrZ = wp.z; }
    });
    const frontIsPosZ = lfZ !== null && lrZ !== null && lfZ > lrZ;
    const modelFlipY = frontIsPosZ ? Math.PI : 0;

    const wheels = [], frontWheels = [], frontSusps = [];
    const brakes = [], heads = [], bodies = [], extraMats = [];
    let steerWheel = null, steerBaseRot = null;
    let roofNode = null, roofBasePos = null;
    let wingNode = null, wingBasePos = null;
    let intakeL = null, intakeLBaseZ = 0, intakeR = null, intakeRBaseZ = 0;
    let gaugeArrow = null, gaugeBaseY = 0;

    cloned.traverse((obj) => {
      const n = (obj.name || '').toLowerCase();
      if (/^wheel_(lf|rf)/.test(n)) {
        obj.rotation.order = 'ZXY';
        wheels.push(obj);
        frontWheels.push(obj);
      } else if (/^wheel_(lr|rr)/.test(n)) {
        obj.rotation.order = 'ZXY';
        wheels.push(obj);
      } else if (/^susp_(lf|rf)/.test(n)) {
        frontSusps.push(obj);
      } else if (/^steer_hr/.test(n) && !steerWheel) {
        steerWheel = obj;
        steerBaseRot = obj.rotation.clone();
      } else if (/^roof1/.test(n) && !roofNode) {
        roofNode = obj;
        roofBasePos = obj.position.clone();
      } else if (/^wing1/.test(n) && !wingNode) {
        wingNode = obj;
        wingBasePos = obj.position.clone();
      } else if (/^intake_/.test(n) && !intakeL) {
        intakeL = obj;
        intakeLBaseZ = obj.rotation.z;
      } else if (/^intaker_/.test(n) && !intakeR) {
        intakeR = obj;
        intakeRBaseZ = obj.rotation.z;
      } else if (/^arrow_\d+/.test(n) && !gaugeArrow) {
        gaugeArrow = obj;
        gaugeBaseY = obj.rotation.y;
      }
    });

    const mBox = new THREE.Box3(), mCenter = new THREE.Vector3(), mSize = new THREE.Vector3();
    const carLen = Math.max(1, fullBox.max.z - fullBox.min.z);
    const carHeight = Math.max(0.5, fullBox.max.y - fullBox.min.y);
    const bodyMap = new Map(), headMap = new Map(), brakeMap = new Map();

    cloned.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const mat = c.material;
      const matName = (mat.name || '').toLowerCase();
      const parentName = (c.parent?.parent?.name || c.parent?.name || '').toLowerCase();

      c.castShadow = !mat.transparent;
      c.receiveShadow = true;

      mBox.setFromObject(c);
      mBox.getCenter(mCenter);
      mBox.getSize(mSize);

      const relZ = frontIsPosZ ? (mCenter.z - fullBox.min.z) / carLen : (fullBox.max.z - mCenter.z) / carLen;
      const relY = (mCenter.y - fullBox.min.y) / carHeight;

      const isBodyPaint =
        !mat.transparent &&
        (/steer_circle_leather_(7|14|37|69|82)$/.test(matName) ||
          (mat.clearcoat !== undefined && mat.clearcoat > 0.5 && !mat.map));

      const isRearLight =
        !isBodyPaint &&
        ((relZ < 0.14 && relY > 0.45 && relY < 0.74 && Math.abs(mCenter.x) > 0.2 * normScale && mSize.z < 0.6 / normScale) ||
          parentName.includes('r_turn') || parentName.includes('tail') || parentName.includes('brake'));

      const isFrontLight =
        !isBodyPaint &&
        ((relZ > 0.84 && relY > 0.28 && relY < 0.6 && Math.abs(mCenter.x) > 0.45 * normScale && mSize.z < 0.7 / normScale) ||
          parentName.includes('headlight') || parentName.includes('high_beam'));

      if (isBodyPaint) {
        let cm = bodyMap.get(mat);
        if (!cm) {
          cm = mat.clone();
          cm.map = null;
          cm.envMapIntensity = 1.65;
          if ('clearcoat' in cm) { cm.clearcoat = 1.0; cm.clearcoatRoughness = 0.05; }
          bodyMap.set(mat, cm);
          bodies.push(cm);
        }
        c.material = cm;
      } else if (isRearLight) {
        let cm = brakeMap.get(mat);
        if (!cm) {
          cm = mat.clone();
          cm.toneMapped = false;
          cm.emissive = new THREE.Color('#ff1818');
          cm.emissiveIntensity = 3.2;
          brakeMap.set(mat, cm);
          brakes.push(cm);
        }
        c.material = cm;
      } else if (isFrontLight) {
        let cm = headMap.get(mat);
        if (!cm) {
          cm = mat.clone();
          cm.toneMapped = false;
          cm.emissive = new THREE.Color('#fff9db');
          cm.emissiveIntensity = 2.8;
          headMap.set(mat, cm);
          heads.push(cm);
        }
        c.material = cm;
      } else if (parentName.includes('disc') || parentName.includes('wheel') || parentName.includes('rim')) {
        const cm = mat.clone();
        cm.metalness = Math.max(cm.metalness ?? 0, 0.84);
        cm.roughness = Math.min(cm.roughness ?? 1, 0.22);
        cm.envMapIntensity = 1.5;
        extraMats.push(cm);
        c.material = cm;
      } else if (mat.transparent || /glass|window|windshield/i.test(matName)) {
        const cm = mat.clone();
        cm.envMapIntensity = 1.8;
        if ('roughness' in cm) cm.roughness = Math.min(cm.roughness ?? 0.2, 0.08);
        extraMats.push(cm);
        c.material = cm;
      }
    });

    return {
      carScene: cloned,
      rig: {
        wheels, frontWheels, frontSusps, steerWheel, steerBaseRot,
        roofNode, roofBasePos, wingNode, wingBasePos,
        intakeL, intakeLBaseZ, intakeR, intakeRBaseZ, gaugeArrow, gaugeBaseY,
        brakes, heads, bodies, extraMats,
      },
      transform: {
        normScale,
        modelFlipY,
        frontIsPosZ,
        minY: Number.isFinite(fullBox.min.y) ? fullBox.min.y : 0,
        centerX: Number.isFinite(center.x) ? center.x : 0,
        centerZ: Number.isFinite(center.z) ? center.z : 0,
        sizeY: size.y,
        sizeZ: size.z,
      },
    };
  }, [rawScene]);

  useEffect(() => () => {
    [...rig.bodies, ...rig.brakes, ...rig.heads, ...rig.extraMats].forEach((m) => m?.dispose());
  }, [rig]);

  useEffect(() => {
    phys.current.last = scrollYProgress.get();
    const { tangent } = getTrackFrame(scrollToT(phys.current.last));
    phys.current.yaw = Math.atan2(-tangent.x, -tangent.z);
  }, [scrollYProgress]);

  useEffect(() => {
    const paint = CAR_PAINTS.find((p) => p.id === carPaint) || CAR_PAINTS[0];
    rig.bodies.forEach((m) => {
      m.color.set(paint.hex);
      m.roughness = paint.roughness;
      m.metalness = paint.metalness;
      if ('clearcoat' in m) m.clearcoat = paint.clearcoat;
      m.needsUpdate = true;
    });
  }, [carPaint, rig]);

  useEffect(() => {
    const intensity = isMobile ? theme.headGlow * 0.75 : theme.headGlow;
    rig.heads.forEach((m) => { m.emissiveIntensity = intensity; });
  }, [theme, isMobile, rig]);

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

    const t = scrollToT(s);
    const f = getTrackFrame(t, frameRef.current);
    targetPos.current.copy(f.point);
    carGroup.current.position.lerp(targetPos.current, reducedMotion ? 0.4 : 0.18);

    const targetYaw = p.reversing ? Math.atan2(f.tangent.x, f.tangent.z) : Math.atan2(-f.tangent.x, -f.tangent.z);
    const yawDiff = Math.atan2(Math.sin(targetYaw - p.yaw), Math.cos(targetYaw - p.yaw));
    p.yaw += yawDiff * (reducedMotion ? 0.5 : 1 - Math.exp(-dt * 7));
    carGroup.current.rotation.set(0, p.yaw, 0);

    trackCurve.getTangentAt(Math.min(1, t + 0.025), nextTangent.current).normalize();
    const curveTurn = crossTmp.current.crossVectors(f.tangent, nextTangent.current).y;
    const targetSteer = THREE.MathUtils.clamp(curveTurn * 4.5 * (p.reversing ? -1 : 1), -0.32, 0.32);
    p.steerAngle = THREE.MathUtils.lerp(p.steerAngle, targetSteer, 1 - Math.exp(-dt * 8));

    for (let i = 0; i < rig.frontWheels.length; i++) rig.frontWheels[i].rotation.z = p.steerAngle;
    for (let i = 0; i < rig.frontSusps.length; i++) rig.frontSusps[i].rotation.z = p.steerAngle;
    if (rig.steerWheel && rig.steerBaseRot) rig.steerWheel.rotation.y = rig.steerBaseRot.y - p.steerAngle * 2.2;

    const ventOpen = THREE.MathUtils.clamp(p.speed * 18, 0, 0.24);
    if (rig.intakeL) rig.intakeL.rotation.z = rig.intakeLBaseZ + ventOpen;
    if (rig.intakeR) rig.intakeR.rotation.z = rig.intakeRBaseZ - ventOpen;

    if (rig.gaugeArrow) rig.gaugeArrow.rotation.y = rig.gaugeBaseY - THREE.MathUtils.clamp(p.speed * 180, 0, 2.4);

    if (rig.roofNode && rig.roofBasePos) {
      p.roofAnim = THREE.MathUtils.lerp(p.roofAnim, roofOpen ? 1 : 0, 1 - Math.exp(-dt * 7));
      rig.roofNode.position.set(rig.roofBasePos.x, rig.roofBasePos.y, rig.roofBasePos.z - p.roofAnim * 0.65);
      rig.roofNode.visible = p.roofAnim < 0.92;
    }

    if (rig.wingNode && rig.wingBasePos) {
      const wantWingUp = wingMode === 'up' || (wingMode === 'auto' && p.speed > 0.004);
      p.wingAnim = THREE.MathUtils.lerp(p.wingAnim, wantWingUp ? 1 : 0, 1 - Math.exp(-dt * 6));
      rig.wingNode.position.set(rig.wingBasePos.x, rig.wingBasePos.y, rig.wingBasePos.z - p.wingAnim * 0.14);
    }

    const targetBrake = p.reversing || p.speed < 0.0025 ? (isMobile ? 4.2 : 7.0) : 1.8;
    p.brakeGlow = THREE.MathUtils.lerp(p.brakeGlow, targetBrake, 1 - Math.exp(-dt * 8));
    for (let i = 0; i < rig.brakes.length; i++) rig.brakes[i].emissiveIntensity = p.brakeGlow;

    if (!reducedMotion && p.speed > 1e-4) {
      const spin = p.speed * 145 * (p.reversing ? -1 : 1);
      for (let i = 0; i < rig.wheels.length; i++) rig.wheels[i].rotation.x += spin;
    }
  });

  const finalScale = transform.normScale * (isMobile ? 0.9 : 1);
  const flipSign = transform.frontIsPosZ ? 1 : -1;
  const xOffset = flipSign * transform.centerX * finalScale;
  const zOffset = flipSign * transform.centerZ * finalScale;
  const yOffset = DECK_Y + 0.02 - transform.minY * finalScale;
  const beamZ = -Math.max(1.8, transform.sizeZ * finalScale * 0.48);
  const beamY = Math.max(0.45, transform.sizeY * finalScale * 0.44);

  return (
    <group ref={carGroup} position={[START_POINT.x, START_POINT.y, START_POINT.z]}>
      <group rotation={[0, transform.modelFlipY, 0]} position={[xOffset, yOffset, zOffset]} scale={finalScale}>
        <primitive object={carScene} />
      </group>
      {theme.beamOpacity > 0 && (
        <group position={[0, beamY, beamZ]}>
          {[-0.68, 0.68].map((x) => (
            <mesh key={x} position={[x, -0.16, -3.4]} rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
              <coneGeometry args={[1.35, 7.2, 20, 1, true]} />
              <VolumetricBeamMaterial opacity={theme.beamOpacity} />
            </mesh>
          ))}
          <mesh position={[0, -beamY + 0.04, -4.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5.4, 8.6]} />
            <meshBasicMaterial map={glowPools.head} transparent opacity={themeMode === 'night' ? 0.95 : 0.48} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[0, -beamY + 0.04, Math.abs(beamZ) * 2.1 + 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.4, 3.6]} />
            <meshBasicMaterial map={glowPools.tail} transparent opacity={themeMode === 'night' ? 0.85 : 0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      )}
      <CarSoftShadow />
    </group>
  );
};

const SmartRacingCar = (props) => {
  const [carUrl, setCarUrl] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      for (const candidate of CAR_CANDIDATES) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && !ct.includes('text/html')) {
            if (active) setCarUrl(candidate);
            return;
          }
        } catch {}
      }
    })();
    return () => { active = false; };
  }, []);

  if (!carUrl) return <FallbackRoadster {...props} />;
  return (
    <SceneErrorBoundary fallback={<FallbackRoadster {...props} />}>
      <Suspense fallback={<FallbackRoadster {...props} />}>
        <AventadorCar url={carUrl} {...props} />
      </Suspense>
    </SceneErrorBoundary>
  );
};

Object.values(MODELS).forEach((p) => useGLTF.preload(p, true, true, extendGLTFLoader));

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

const Global3DScene = ({ scrollYProgress, isMobile, reducedMotion, themeMode, carPaint, roofOpen, wingMode, cameraMode, telemetryRef, lang }) => {
  const theme = SCENE_THEMES[themeMode] || SCENE_THEMES.day;
  const [avail, setAvail] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all(
      Object.entries(OPTIONAL_MODELS).map(async ([k, url]) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          return [k, res.ok && !ct.includes('text/html')];
        } catch {
          return [k, false];
        }
      })
    ).then((entries) => { if (active) setAvail(Object.fromEntries(entries)); });
    return () => { active = false; };
  }, []);

  return (
    <div
      aria-hidden={cameraMode !== 'orbit'}
      className={`fixed inset-0 transition-opacity ${cameraMode === 'orbit' ? 'pointer-events-auto z-30 cursor-grab active:cursor-grabbing' : 'pointer-events-none z-0'}`}
      style={{ backgroundColor: theme.fog }}
    >
      <Canvas
        shadows="soft"
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{
          position: [START_POINT.x - 2.6, START_POINT.y + 2.5, START_POINT.z + 8.4],
          fov: isMobile ? 56 : 48,
          near: 0.3,
          far: 150,
        }}
        gl={{
          alpha: false,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: theme.exposure,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.setClearColor(theme.fog);
        }}
      >
        <CameraRig
          scrollYProgress={scrollYProgress}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          cameraMode={cameraMode}
          telemetryRef={telemetryRef}
        />
        <SkyDome themeMode={themeMode} reducedMotion={reducedMotion} />

        <SceneErrorBoundary>
          <Environment key={themeMode} resolution={isMobile ? 64 : 128} frames={1}>
            <Lightformer form="rect" intensity={theme.envInt * 1.15} color={theme.envTop} position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[28, 28, 1]} />
            <Lightformer form="ring" intensity={theme.envInt * 1.1} color={theme.envSide} position={[14, 5, 8]} rotation={[0, -Math.PI / 2, 0]} scale={[14, 14, 1]} />
            <Lightformer form="rect" intensity={theme.envInt * 0.9} color={theme.horizon} position={[-14, 4, -8]} rotation={[0, Math.PI / 2, 0]} scale={[20, 7, 1]} />
            <Lightformer form="circle" intensity={theme.envInt * 1.6} color={theme.sunGlowColor} position={theme.sunPos} scale={8} />
          </Environment>
        </SceneErrorBoundary>

        <hemisphereLight args={[theme.hemiSky, theme.hemiGround, theme.hemiInt]} />
        <DynamicSunLight scrollYProgress={scrollYProgress} themeMode={themeMode} isMobile={isMobile} />
        <directionalLight position={[-20, 18, -24]} intensity={theme.fillInt} color={theme.fillColor} />
        <fog attach="fog" args={[theme.fog, 36, isMobile ? 92 : 122]} />

        <SceneErrorBoundary fallback={<CityRoadMesh maps={null} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} />}>
          <Suspense fallback={<CityRoadMesh maps={null} isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} />}>
            <TexturedCityRoad isMobile={isMobile} themeMode={themeMode} hideProceduralLamps={Boolean(avail.lamp)} />
          </Suspense>
        </SceneErrorBoundary>

        <SceneErrorBoundary fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} themeMode={themeMode} />}>
          <Suspense fallback={<CityBuildingsMesh facadeMaps={null} isMobile={isMobile} themeMode={themeMode} />}>
            <TexturedCityBuildings isMobile={isMobile} themeMode={themeMode} />
          </Suspense>
        </SceneErrorBoundary>

        <SceneErrorBoundary>
          <Suspense fallback={null}><RoadsideTrees isMobile={isMobile} reducedMotion={reducedMotion} /></Suspense>
        </SceneErrorBoundary>

        <RoadsideMilestones lang={lang} themeMode={themeMode} />

        <SmartRacingCar
          scrollYProgress={scrollYProgress}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          carPaint={carPaint}
          roofOpen={roofOpen}
          wingMode={wingMode}
          themeMode={themeMode}
        />

        <SpeedParticles
          scrollYProgress={scrollYProgress}
          telemetryRef={telemetryRef}
          reducedMotion={reducedMotion}
          themeMode={themeMode}
        />

        <OptionalGLBProps
          avail={avail}
          scrollYProgress={scrollYProgress}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          lang={lang}
          themeMode={themeMode}
        />
      </Canvas>
    </div>
  );
};

const CarControlsAndHUD = ({ carPaint, setCarPaint, roofOpen, setRoofOpen, wingMode, setWingMode, cameraMode, setCameraMode, telemetryRef }) => {
  const { t, lang } = useContext(TranslationContext);
  const [expanded, setExpanded] = useState(false);
  const speedRef = useRef(null), gearRef = useRef(null), barRef = useRef(null), sectRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const checkpoints = [
      [0.14, 'Hero', 'होम'],
      [0.28, 'Experience', 'अनुभव'],
      [0.56, 'Projects', 'प्रोजेक्ट्स'],
      [0.72, 'Lab', 'प्रयोगशाला'],
      [0.88, 'Certifications', 'प्रमाणपत्र'],
      [1.01, 'Contact', 'संपर्क'],
    ];
    const tick = () => {
      const data = telemetryRef.current;
      if (data) {
        if (speedRef.current) speedRef.current.textContent = String(data.speedKmh).padStart(3, '0');
        if (gearRef.current) {
          gearRef.current.textContent = data.gear;
          gearRef.current.className = `px-1.5 py-0.5 rounded text-[10px] font-black font-mono ${
            data.gear === 'R' ? 'bg-rose-500 text-white' : data.gear === 'D' ? 'bg-cyan-500 text-white' : 'bg-slate-200 text-slate-700'
          }`;
        }
        if (barRef.current) barRef.current.style.width = `${Math.min(100, (data.speedKmh / 240) * 100)}%`;
        if (sectRef.current) {
          const cp = checkpoints.find(([limit]) => data.progress <= limit) || checkpoints[0];
          sectRef.current.textContent = lang === 'hi' ? cp[2] : cp[1];
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [telemetryRef, lang]);

  const camModes = [
    ['chase', t('Chase', 'चेज़')],
    ['hood', t('Hood', 'हुड')],
    ['orbit', t('Orbit', 'ऑर्बिट')],
  ];

  const wingModes = [
    ['auto', t('Auto', 'ऑटो')],
    ['up', t('Up', 'ऊपर')],
    ['down', t('Down', 'नीचे')],
  ];

  return (
    <>
      {cameraMode === 'orbit' && (
        <div className="no-tts fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-slate-900/90 text-white px-4 py-2 rounded-full shadow-xl border border-white/15 backdrop-blur-md">
          <Orbit size={15} className="text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-xs font-bold">{t('Aventador 360° View — Drag to rotate, scroll to zoom', 'अवेंटाडोर 360° व्यू — घुमाने के लिए ड्रैग करें')}</span>
          <button
            onClick={() => { playUISound(); setCameraMode('chase'); }}
            className="ml-1 px-2.5 py-1 rounded-full bg-pink-500 hover:bg-pink-600 text-[11px] font-black"
          >
            {t('Exit', 'बाहर')}
          </button>
        </div>
      )}

      <div className="no-tts fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl space-y-3 w-64"
            >
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  <Palette size={12} className="text-pink-500" />{t('Aventador Paint', 'अवेंटाडोर पेंट')}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {CAR_PAINTS.map((p) => (
                    <button
                      key={p.id}
                      title={t(p.labelEn, p.labelHi)}
                      aria-label={p.labelEn}
                      onClick={() => { playUISound(); setCarPaint(p.id); }}
                      className={`h-7 w-7 rounded-full border-2 transition-transform ${carPaint === p.id ? 'scale-110 border-pink-500 ring-2 ring-pink-300' : 'border-slate-300 hover:scale-105'}`}
                      style={{ backgroundColor: p.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  <Car size={12} className="text-amber-500" />{t('Roadster Top', 'रोडस्टर रूफ')}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => { playUISound(); setRoofOpen(false); }}
                    className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${!roofOpen ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {t('Roof On', 'रूफ बंद')}
                  </button>
                  <button
                    onClick={() => { playUISound(); setRoofOpen(true); }}
                    className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${roofOpen ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {t('Open Top', 'ओपन टॉप')}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  <Rocket size={12} className="text-indigo-500" />{t('Active Aero Wing', 'एक्टिव एयरो विंग')}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {wingModes.map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => { playUISound(); setWingMode(id); }}
                      className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${wingMode === id ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  <Video size={12} className="text-cyan-500" />{t('Camera View', 'कैमरा व्यू')}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {camModes.map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => { playUISound(); setCameraMode(id); }}
                      className={`py-1.5 rounded-xl text-[11px] font-bold transition-all ${cameraMode === id ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { playUISound(); setExpanded((v) => !v); }}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 hover:bg-white backdrop-blur-md border border-slate-200/90 shadow-lg text-xs font-black text-slate-800"
          >
            <Palette size={14} className="text-pink-500" />
            <span>{t('3D Garage', '3D गैराज')}</span>
          </button>

          <div aria-hidden="true" className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg pointer-events-none">
            <Gauge size={16} className="text-cyan-600 shrink-0" />
            <div className="min-w-[82px]">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span ref={speedRef} className="text-sm font-black font-mono text-slate-900 tabular-nums">000</span>
                  <span className="text-[9px] font-bold text-slate-500">KM/H</span>
                </div>
                <span ref={gearRef} className="px-1.5 py-0.5 rounded text-[10px] font-black font-mono bg-slate-200 text-slate-700">P</span>
              </div>
              <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden my-0.5">
                <div ref={barRef} className="h-full bg-gradient-to-r from-cyan-500 via-pink-500 to-indigo-600 transition-all duration-75" style={{ width: '0%' }} />
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 truncate">
                <span ref={sectRef}>{t('Hero', 'होम')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const Nav = ({ voiceEnabled, setVoiceEnabled, lang, setLang, themeMode, cycleTheme, scrollYProgress }) => {
  const { t } = useContext(TranslationContext);
  const [isOpen, setIsOpen] = useState(false);
  const links = [
    ['Experience', 'अनुभव', '#experience'], ['Projects', 'प्रोजेक्ट्स', '#projects'],
    ['Lab', 'प्रयोगशाला', '#lab'], ['Certifications', 'प्रमाणपत्र', '#training'], ['Contact', 'संपर्क', '#contact'],
  ];
  const toggleVoice = () => { playUISound(); setVoiceEnabled(!voiceEnabled); window.speechSynthesis?.cancel(); };
  const toggleLang = () => { playUISound(); setLang(lang === 'en' ? 'hi' : 'en'); window.speechSynthesis?.cancel(); };
  const handleResume = () => { playUISound(); generatePortfolioPDF(); };

  const ThemeIcon = themeMode === 'day' ? Sun : themeMode === 'sunset' ? Sunset : Moon;
  const themeLabel = themeMode === 'day' ? t('Day', 'दिन') : themeMode === 'sunset' ? t('Sunset', 'सूर्यास्त') : t('Night', 'रात');

  return (
    <header>
      <nav aria-label="Primary Navigation" className="fixed top-0 left-0 right-0 z-50 p-3.5 md:px-7 md:py-3.5 flex justify-between items-center backdrop-blur-md border-b bg-white/90 border-slate-200/80 shadow-sm">
        <a href="#" onClick={playUISound} className="flex items-center gap-2 tts-card">
          <Text3D depth={3} className="text-xl md:text-2xl font-black tracking-tighter" gradient="from-cyan-400 via-pink-500 to-blue-600">ISHAN</Text3D>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-600 border border-pink-500/20">PORTFOLIO 3D</span>
        </a>
        <ul className="hidden lg:flex gap-6 text-sm font-bold text-slate-800">
          {links.map(([en, hi, href]) => (
            <li key={en}><a href={href} onClick={playUISound} className="hover:text-pink-500 transition-colors tts-card">{lang === 'hi' ? hi : en}</a></li>
          ))}
        </ul>
        <div className="hidden md:flex items-center gap-2">
          <button aria-label="Switch scene theme" onClick={() => { playUISound(); cycleTheme(); }} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">
            <ThemeIcon size={14} className={themeMode === 'night' ? 'text-indigo-500' : 'text-amber-500'} />{themeLabel}
          </button>
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50"><Languages size={14} className="text-blue-500" />{lang === 'en' ? 'हिंदी' : 'ENG'}</button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-sm hover:bg-slate-50">{voiceEnabled ? <Volume2 size={14} className="text-pink-500 animate-pulse" /> : <VolumeX size={14} />}{voiceEnabled ? t('Voice ON', 'आवाज़ चालू') : t('Voice OFF', 'आवाज़ बंद')}</button>
          <button onClick={handleResume} className="no-tts flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 shadow-sm">
            <Download size={13} className="text-cyan-600" />{t('Resume PDF', 'रिज़्यूमे PDF')}
          </button>
          <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md"><Play size={13} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}</a>
        </div>
        <div className="md:hidden flex items-center gap-1.5">
          <button aria-label="Switch scene theme" onClick={() => { playUISound(); cycleTheme(); }} className="no-tts p-2 bg-slate-100 rounded-full"><ThemeIcon size={17} className={themeMode === 'night' ? 'text-indigo-500' : 'text-amber-500'} /></button>
          <button aria-label="Switch language" onClick={toggleLang} className="no-tts p-2 bg-slate-100 rounded-full"><Languages size={17} className="text-blue-500" /></button>
          <button aria-label="Toggle voice" onClick={toggleVoice} className="no-tts p-2 bg-slate-100 rounded-full">{voiceEnabled ? <Volume2 size={17} className="text-pink-500" /> : <VolumeX size={17} />}</button>
          <button aria-label="Toggle menu" onClick={() => { playUISound(); setIsOpen(!isOpen); }} className="p-2 text-slate-800 no-tts">{isOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
        <motion.div style={{ scaleX: scrollYProgress }} className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-cyan-400 via-pink-500 to-blue-600 pointer-events-none" />
      </nav>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="fixed inset-0 z-40 bg-white/95 pt-24 px-6 flex flex-col gap-4 md:hidden overflow-y-auto pb-10">
            {links.map(([en, hi, href]) => (
              <a key={en} href={href} onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card text-2xl font-black text-slate-800 hover:text-pink-500 border-b border-slate-100 pb-3">{lang === 'hi' ? hi : en}</a>
            ))}
            <button onClick={() => { handleResume(); setIsOpen(false); }} className="no-tts mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-slate-900 bg-slate-100 border border-slate-200">
              <Download size={15} className="text-cyan-600" />{t('Download Resume PDF', 'रिज़्यूमे PDF डाउनलोड करें')}
            </button>
            <a href="https://play.google.com/store/apps/dev?id=4926136840256493221" target="_blank" rel="noopener noreferrer" onClick={() => { playUISound(); setIsOpen(false); }} className="tts-card inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md">
              <Play size={15} fill="currentColor" />{t('Play Store', 'प्ले स्टोर')}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Hero = ({ rotateX, rotateY, isMobile, themeMode }) => {
  const { t } = useContext(TranslationContext);
  const darkSky = themeMode === 'night';
  return (
    <section aria-label="Hero" className="h-[100svh] flex flex-col justify-center p-6 md:p-10 relative z-10 perspective-[1200px] pointer-events-none">
      <motion.div style={{ rotateX: isMobile ? 0 : rotateX, rotateY: isMobile ? 0 : rotateY }} className="w-full max-w-7xl mx-auto pointer-events-auto mt-16 md:mt-20 will-change-transform">
        <h1 className="tts-card text-[14vw] md:text-[8.6vw] leading-[0.88] tracking-tighter uppercase font-black flex flex-col items-start select-none cursor-pointer drop-shadow-[0_4px_18px_rgba(255,255,255,0.45)]">
          <span className="sr-only">Ishan Mall — </span>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={darkSky ? '#0f172a' : '#ffffff'} color={darkSky ? 'text-white' : 'text-slate-900'}>{t('ANDROID', 'एंड्रॉइड')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={darkSky ? '#3b0764' : '#e9d5ff'} gradient="from-pink-500 via-purple-500 to-indigo-600">{t('DEVELOPER', 'डेवलपर')}</Text3D>
          <Text3D depth={isMobile ? 3 : 6} isMobile={isMobile} shadowColor={darkSky ? '#164e63' : '#cffafe'} gradient="from-cyan-400 via-blue-500 to-pink-500">{t('ENGINEER', 'इंजीनियर')}</Text3D>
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
              <button
                onClick={(e) => { e.stopPropagation(); playUISound(); generatePortfolioPDF(); }}
                className="no-tts inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black text-white bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 hover:opacity-95 shadow-md"
              >
                <Download size={14} className="text-cyan-400" />
                {t('Download 1-Page ATS Resume (PDF)', '1-पेज ATS रिज़्यूमे डाउनलोड करें (PDF)')}
              </button>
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
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('ALL');
  const [previewProj, setPreviewProj] = useState(null);

  const filters = [
    ['ALL', t('ALL', 'सभी')], ['Websites', t('Websites', 'वेबसाइटें')], ['Website Games', t('Website Games', 'वेबसाइट गेम्स')],
    ['Android', t('Android', 'एंड्रॉइड')], ['Extensions', t('Extensions', 'एक्सटेंशन')],
  ];
  const items = useMemo(() => PROJECTS.filter(([title, category, , , , descEn, , stack]) =>
    (cat === 'ALL' || category === cat) &&
    `${title} ${category} ${descEn} ${(stack || []).join(' ')}`.toLowerCase().includes(search.toLowerCase())
  ), [cat, search]);

  return (
    <section id="projects" aria-labelledby="heading-projects" className="py-12 md:py-16 relative z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 md:px-10 pointer-events-auto">
        <div className="mb-6 inline-block bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-md">
          <Text3D as="h2" id="heading-projects" depth={3} className="tts-card text-3xl md:text-4xl font-black tracking-tight cursor-pointer">{t('Projects', 'प्रोजेक्ट्स')}</Text3D>
          <p className="tts-card mt-1 text-xs md:text-sm font-bold text-slate-600">{t('31+ live Android apps, 3D web simulators, games, and browser extensions.', '31+ लाइव एंड्रॉइड ऐप्स, 3D सिमुलेटर, गेम्स और ब्राउज़र एक्सटेंशन।')}</p>
        </div>

        <div className="relative max-w-2xl mb-4 group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-500" size={18} />
          <input type="text" aria-label="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search projects or tech stack...', 'प्रोजेक्ट्स या टेक स्टैक खोजें...')} className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white/95 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm font-medium text-slate-900 shadow-md" />
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {filters.map(([key, label]) => (
            <button key={key} onClick={() => { playUISound(); setCat(key); }} className={`tts-card px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all shadow-sm ${cat === key ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white border-transparent shadow-md' : 'bg-white/95 text-slate-700 hover:bg-white border-slate-200'}`}>
              {key === 'ALL' && <Filter size={13} />}{label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {items.length ? items.map((proj) => {
            const [title, category, iconName, iconColor, url, descEn, descHi, stack = []] = proj;
            const Icon = ICONS[iconName] || Globe;
            return (
              <div key={title} className="tts-card p-4 rounded-2xl border shadow-md bg-white/95 hover:bg-white hover:-translate-y-0.5 transition-all border-slate-200/80 flex flex-col justify-between gap-2.5 group">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <a href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 shrink-0"><Icon size={18} className={iconColor} /></div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-black text-slate-900 truncate leading-tight group-hover:text-pink-600 transition-colors">{title}</h3>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{category}</span>
                      </div>
                    </a>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Quick preview ${title}`}
                        onClick={() => { playUISound(); setPreviewProj(proj); }}
                        className="no-tts p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-slate-100 transition-colors"
                      >
                        <Info size={15} />
                      </button>
                      <a href={url} target="_blank" rel="noopener noreferrer" title={title} onClick={playUISound} className="p-1.5 rounded-lg text-slate-400 hover:text-pink-500 hover:bg-slate-100 transition-colors">
                        <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-slate-600 line-clamp-2 leading-snug">{t(descEn, descHi)}</p>
                </div>
                <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-100">
                  {stack.map((pill) => (
                    <span key={pill} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100/90 text-slate-700">{pill}</span>
                  ))}
                </div>
              </div>
            );
          }) : (
            <div className="col-span-full py-10 text-center bg-white/95 rounded-2xl border border-slate-200 text-slate-600 font-bold">{t('No results found', 'कोई परिणाम नहीं मिला')}</div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {previewProj && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setPreviewProj(null)}
            className="no-tts fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {(() => { const Icon = ICONS[previewProj[2]] || Globe; return <div className="p-2.5 rounded-2xl bg-slate-100 border border-slate-200"><Icon size={22} className={previewProj[3]} /></div>; })()}
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{previewProj[0]}</h3>
                    <span className="text-xs font-bold uppercase tracking-wider text-pink-600">{previewProj[1]}</span>
                  </div>
                </div>
                <button aria-label="Close preview" onClick={() => setPreviewProj(null)} className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"><X size={18} /></button>
              </div>
              <p className="text-sm font-medium text-slate-700 leading-relaxed">{t(previewProj[5], previewProj[6])}</p>
              <div className="flex flex-wrap gap-1.5">
                {(previewProj[7] || []).map((pill) => (
                  <span key={pill} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">{pill}</span>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button onClick={() => setPreviewProj(null)} className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">{t('Close', 'बंद करें')}</button>
                <a href={previewProj[4]} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-pink-500 shadow-md">
                  <ExternalLink size={14} />{t('Open Project', 'प्रोजेक्ट खोलें')}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
              {items.map(([title, stack, url]) => (
                <a key={title} href={url} target="_blank" rel="noopener noreferrer" onClick={playUISound} className="tts-card flex items-center justify-between p-4 rounded-2xl border shadow-md bg-white/95 border-slate-200/80 hover:bg-white group">
                  <div>
                    <span className="block text-sm md:text-base font-black text-slate-900">{title}</span>
                    <span className="block text-[11px] font-bold text-slate-500 mt-0.5">{stack}</span>
                  </div>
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

const SHLOKA_AUDIO = '/shloka.mpeg';

const ShlokaTicker = ({ voiceEnabled }) => {
  const { lang } = useContext(TranslationContext);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(SHLOKA_AUDIO);
    audioRef.current = audio;
    const onStop = () => { audio.pause(); audio.currentTime = 0; };
    window.addEventListener('stop-shloka', onStop);
    return () => { audio.pause(); window.removeEventListener('stop-shloka', onStop); };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!voiceEnabled) { audio.pause(); audio.currentTime = 0; }
  }, [voiceEnabled]);

  const handleShlokaClick = () => {
    playUISound();
    const audio = audioRef.current;
    if (!voiceEnabled || !audio) return;
    window.speechSynthesis?.cancel();
    if (!audio.paused) audio.pause();
    else { audio.currentTime = 0; audio.play().catch(() => {}); }
  };

  const shlokaLine =
    lang === 'hi'
      ? 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥ परित्राणाय साधूनां विनाशाय च दुष्कृताम् । धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥'
      : 'Yadā yadā hi dharmasya glānir bhavati bhārata, abhyutthānam adharmasya tadātmānaṁ sṛjāmy aham. Paritrāṇāya sādhūnāṁ vināśāya ca duṣkṛtām, dharmasaṁsthāpanārthāya sambhavāmi yuge yuge.';

  return (
    <div
      onClick={handleShlokaClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleShlokaClick()}
      className="no-tts w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 hover:bg-white backdrop-blur-md py-3 shadow-md my-6 cursor-pointer transition-colors"
    >
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, ease: 'linear', duration: 24 }}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        {[0, 1].map((idx) => (
          <div key={idx} className="flex items-center gap-3 pr-12 text-xs md:text-sm font-black text-slate-900">
            <BookOpen size={15} className="text-pink-500 shrink-0" />
            <span>{shlokaLine}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

const Footer = ({ voiceEnabled }) => {
  const { t } = useContext(TranslationContext);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    playUISound();
    setStatus('sending');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch('https://formsubmit.co/ajax/ishanmall789@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: form.name, email: form.email, message: form.message,
          _subject: `Portfolio Inquiry from ${form.name}`, _template: 'table', _captcha: 'false',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === 'false' || data.success === false) throw new Error(data.message || 'Request failed');
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timer);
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
    <footer id="contact" aria-labelledby="heading-contact" className="relative pt-12 md:pt-16 pb-20 sm:pb-16 px-6 md:px-10 z-10 pointer-events-none">
      <div className="max-w-7xl mx-auto pt-8 pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

        <ShlokaTicker voiceEnabled={voiceEnabled} />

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
  const [themeMode, setThemeMode] = useState('day');
  const [carPaint, setCarPaint] = useState('giallo');
  const [roofOpen, setRoofOpen] = useState(false);
  const [wingMode, setWingMode] = useState('auto');
  const [cameraMode, setCameraMode] = useState('chase');
  const [pendingLink, setPendingLink] = useState(null);
  const [voices, setVoices] = useState([]);
  const telemetryRef = useRef({ speedKmh: 0, gear: 'P', progress: 0 });
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const mouseX = useMotionValue(0), mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const t = (en, hi) => (lang === 'hi' ? hi : en);

  const cycleTheme = () => setThemeMode((m) => (m === 'day' ? 'sunset' : m === 'sunset' ? 'night' : 'day'));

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
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
        window.speechSynthesis.cancel();
      }
    };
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
      <ReactLenis root options={{ lerp: isMobile ? 0.1 : 0.07, smoothWheel: cameraMode !== 'orbit' }}>
        <main className="min-h-screen selection:bg-pink-500 selection:text-white overflow-hidden font-sans relative">
          <LoaderOverlay />
          <Global3DScene
            scrollYProgress={scrollYProgress}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            themeMode={themeMode}
            carPaint={carPaint}
            roofOpen={roofOpen}
            wingMode={wingMode}
            cameraMode={cameraMode}
            telemetryRef={telemetryRef}
            lang={lang}
          />
          <Nav
            voiceEnabled={voiceEnabled}
            setVoiceEnabled={setVoiceEnabled}
            lang={lang}
            setLang={setLang}
            themeMode={themeMode}
            cycleTheme={cycleTheme}
            scrollYProgress={scrollYProgress}
          />
          <div className={cameraMode === 'orbit' ? 'opacity-15 pointer-events-none transition-opacity duration-300' : 'opacity-100 transition-opacity duration-300'}>
            <Hero rotateX={rotateX} rotateY={rotateY} isMobile={isMobile} themeMode={themeMode} />
            <ProfileAndExperience />
            <ProjectsSection />
            <UnderConstructionSection />
            <TrainingCertificationsSection />
            <Footer voiceEnabled={voiceEnabled} />
          </div>
          <CarControlsAndHUD
            carPaint={carPaint}
            setCarPaint={setCarPaint}
            roofOpen={roofOpen}
            setRoofOpen={setRoofOpen}
            wingMode={wingMode}
            setWingMode={setWingMode}
            cameraMode={cameraMode}
            setCameraMode={setCameraMode}
            telemetryRef={telemetryRef}
          />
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
