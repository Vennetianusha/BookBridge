import fs from 'node:fs';
import path from 'node:path';

const booksDir = path.resolve('frontend/public/images/books');
const placeholdersDir = path.resolve('frontend/public/images/placeholders');
const categoriesDir = path.resolve('frontend/public/images/categories');
const bannersDir = path.resolve('frontend/public/images/banners');

for (const dir of [booksDir, placeholdersDir, categoriesDir, bannersDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function wrapLines(text, maxChars = 17, maxLines = 4) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

const books = [
  { file: 'algorithms.svg', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', edition: '4th Edition', tag: 'CS • ALGORITHMS', bg1: '#0f2540', bg2: '#1e3a5f', accent: '#10b981', motif: 'nodes' },
  { file: 'operating-systems.svg', title: 'Operating System Concepts', author: 'Abraham Silberschatz', edition: '10th Edition', tag: 'CS • SYSTEMS', bg1: '#172554', bg2: '#1e40af', accent: '#38bdf8', motif: 'grid' },
  { file: 'database-systems.svg', title: 'Database System Concepts', author: 'Silberschatz & Korth', edition: '7th Edition', tag: 'CS • DBMS', bg1: '#134e4a', bg2: '#0f766e', accent: '#6ee7b7', motif: 'layers' },
  { file: 'computer-networks.svg', title: 'Computer Networking: Top-Down', author: 'Kurose & Ross', edition: '8th Edition', tag: 'CS • NETWORKS', bg1: '#1e293b', bg2: '#334155', accent: '#34d399', motif: 'network' },
  { file: 'discrete-mathematics.svg', title: 'Discrete Mathematics & Applications', author: 'Kenneth H. Rosen', edition: '8th Edition', tag: 'MATH • DISCRETE', bg1: '#312e81', bg2: '#4338ca', accent: '#a5b4fc', motif: 'rings' },
  { file: 'engineering-math.svg', title: 'Higher Engineering Mathematics', author: 'B.S. Grewal', edition: '44th Edition', tag: 'MATH • ENGINEERING', bg1: '#0c4a6e', bg2: '#0369a1', accent: '#7dd3fc', motif: 'waves' },
  { file: 'linear-algebra.svg', title: 'Introduction to Linear Algebra', author: 'Gilbert Strang', edition: '5th Edition', tag: 'MATH • ALGEBRA', bg1: '#1e1b4b', bg2: '#3730a3', accent: '#34d399', motif: 'grid' },
  { file: 'digital-logic.svg', title: 'Digital Design & Logic', author: 'M. Morris Mano', edition: '6th Edition', tag: 'ECE • DIGITAL', bg1: '#064e3b', bg2: '#047857', accent: '#6ee7b7', motif: 'circuit' },
  { file: 'microelectronics.svg', title: 'Microelectronic Circuits', author: 'Sedra & Smith', edition: '8th Edition', tag: 'ECE • ANALOG', bg1: '#3f1d38', bg2: '#6b215a', accent: '#f9a8d4', motif: 'circuit' },
  { file: 'signals-systems.svg', title: 'Signals and Systems', author: 'Alan V. Oppenheim', edition: '2nd Edition', tag: 'ECE • SIGNALS', bg1: '#0f172a', bg2: '#1e3a8a', accent: '#2dd4bf', motif: 'waves' },
  { file: 'thermodynamics.svg', title: 'Engineering Thermodynamics', author: 'P.K. Nag', edition: '6th Edition', tag: 'MECH • THERMAL', bg1: '#7c2d12', bg2: '#9a3412', accent: '#fdba74', motif: 'rings' },
  { file: 'strength-materials.svg', title: 'Strength of Materials', author: 'R.K. Bansal', edition: '7th Edition', tag: 'MECH • SOLIDS', bg1: '#334155', bg2: '#475569', accent: '#fbbf24', motif: 'bars' },
  { file: 'fluid-mechanics.svg', title: 'Fluid Mechanics Fundamentals', author: 'Yunus Cengel', edition: '4th Edition', tag: 'MECH • FLUIDS', bg1: '#164e63', bg2: '#0e7490', accent: '#67e8f9', motif: 'waves' },
  { file: 'structural-analysis.svg', title: 'Structural Analysis', author: 'R.C. Hibbeler', edition: '10th Edition', tag: 'CIVIL • STRUCTURES', bg1: '#292524', bg2: '#57534e', accent: '#34d399', motif: 'bars' },
  { file: 'surveying.svg', title: 'Surveying & Geomatics', author: 'B.C. Punmia', edition: 'Vol. 1', tag: 'CIVIL • SURVEY', bg1: '#14532d', bg2: '#15803d', accent: '#86efac', motif: 'rings' },
  { file: 'engineering-physics.svg', title: 'Engineering Physics', author: 'H.K. Malik & A.K. Singh', edition: '2nd Edition', tag: 'PHYSICS • CORE', bg1: '#1e293b', bg2: '#0f766e', accent: '#5eead4', motif: 'rings' },
  { file: 'engineering-chemistry.svg', title: 'Engineering Chemistry', author: 'Jain & Jain', edition: '17th Edition', tag: 'CHEMISTRY • CORE', bg1: '#064e3b', bg2: '#0d9488', accent: '#a7f3d0', motif: 'nodes' },
  { file: 'java-complete.svg', title: 'Java: The Complete Reference', author: 'Herbert Schildt', edition: '13th Edition', tag: 'PROG • JAVA', bg1: '#0f2540', bg2: '#1d4ed8', accent: '#f59e0b', motif: 'code' },
  { file: 'python-crash.svg', title: 'Python Crash Course', author: 'Eric Matthes', edition: '3rd Edition', tag: 'PROG • PYTHON', bg1: '#1e3a5f', bg2: '#0284c7', accent: '#fde047', motif: 'code' },
  { file: 'clean-code.svg', title: 'Clean Code Handbook', author: 'Robert C. Martin', edition: '1st Edition', tag: 'PROG • CRAFT', bg1: '#111827', bg2: '#1f2937', accent: '#10b981', motif: 'code' },
  { file: 'gate-cs.svg', title: 'GATE Computer Science & IT', author: 'Made Easy Editorial', edition: '2026 Edition', tag: 'EXAM • GATE CS', bg1: '#1e1b4b', bg2: '#0f2540', accent: '#34d399', motif: 'bars' },
  { file: 'aptitude-aggarwal.svg', title: 'Quantitative Aptitude', author: 'R.S. Aggarwal', edition: 'Revised Edition', tag: 'EXAM • APTITUDE', bg1: '#0c4a6e', bg2: '#115e59', accent: '#5eead4', motif: 'grid' },
  { file: 'automata-theory.svg', title: 'Automata & Formal Languages', author: 'Hopcroft, Motwani & Ullman', edition: '3rd Edition', tag: 'CS • THEORY', bg1: '#172554', bg2: '#312e81', accent: '#10b981', motif: 'nodes' },
  { file: 'technical-comm.svg', title: 'Technical Communication', author: 'Meenakshi Raman', edition: '3rd Edition', tag: 'GENERAL • SKILLS', bg1: '#1e293b', bg2: '#0f2540', accent: '#6ee7b7', motif: 'layers' },
];

function motifSvg(type, accent) {
  switch (type) {
    case 'nodes':
      return `<g opacity="0.22" stroke="${accent}" stroke-width="1.6" fill="none">
        <line x1="210" y1="70" x2="275" y2="115"/><line x1="275" y1="115" x2="235" y2="175"/>
        <line x1="210" y1="70" x2="175" y2="135"/><line x1="175" y1="135" x2="235" y2="175"/>
        <circle cx="210" cy="70" r="8" fill="${accent}"/><circle cx="275" cy="115" r="10" fill="${accent}"/>
        <circle cx="235" cy="175" r="7" fill="${accent}"/><circle cx="175" cy="135" r="6" fill="${accent}"/>
      </g>`;
    case 'grid':
      return `<g opacity="0.16" stroke="${accent}" stroke-width="1">
        <path d="M170 40v170M205 40v170M240 40v170M275 40v170M140 70h170M140 105h170M140 140h170M140 175h170"/>
      </g>`;
    case 'layers':
      return `<g opacity="0.22" fill="none" stroke="${accent}" stroke-width="2">
        <rect x="175" y="60" width="110" height="22" rx="6"/>
        <rect x="165" y="96" width="120" height="22" rx="6"/>
        <rect x="180" y="132" width="105" height="22" rx="6"/>
      </g>`;
    case 'network':
      return `<g opacity="0.22" stroke="${accent}" stroke-width="1.5" fill="none">
        <circle cx="240" cy="110" r="32"/><circle cx="240" cy="110" r="60"/>
        <circle cx="240" cy="110" r="86" stroke-dasharray="5 5"/>
        <circle cx="240" cy="50" r="5" fill="${accent}"/><circle cx="292" cy="140" r="5" fill="${accent}"/>
      </g>`;
    case 'rings':
      return `<g opacity="0.2" stroke="${accent}" stroke-width="1.8" fill="none">
        <ellipse cx="245" cy="115" rx="75" ry="26" transform="rotate(-24 245 115)"/>
        <ellipse cx="245" cy="115" rx="75" ry="26" transform="rotate(36 245 115)"/>
        <circle cx="245" cy="115" r="7" fill="${accent}"/>
      </g>`;
    case 'waves':
      return `<g opacity="0.24" stroke="${accent}" stroke-width="2.2" fill="none">
        <path d="M120 95c30-35 60 35 90 0s60 35 90 0 60 35 90 0"/>
        <path d="M120 125c30-35 60 35 90 0s60 35 90 0 60 35 90 0"/>
        <path d="M120 155c30-35 60 35 90 0s60 35 90 0 60 35 90 0"/>
      </g>`;
    case 'circuit':
      return `<g opacity="0.24" stroke="${accent}" stroke-width="2" fill="none">
        <path d="M170 60h50v40h45v50h-30"/>
        <path d="M200 130h35v55h60"/>
        <circle cx="170" cy="60" r="4" fill="${accent}"/><circle cx="265" cy="100" r="4" fill="${accent}"/>
        <circle cx="200" cy="130" r="4" fill="${accent}"/>
      </g>`;
    case 'bars':
      return `<g opacity="0.2" fill="${accent}">
        <rect x="190" y="130" width="16" height="60" rx="3"/>
        <rect x="218" y="95" width="16" height="95" rx="3"/>
        <rect x="246" y="65" width="16" height="125" rx="3"/>
        <rect x="274" y="110" width="16" height="80" rx="3"/>
      </g>`;
    case 'code':
    default:
      return `<g opacity="0.24" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M210 85l-24 25 24 25"/>
        <path d="M258 85l24 25-24 25"/>
        <line x1="242" y1="78" x2="226" y2="142"/>
      </g>`;
  }
}

for (const b of books) {
  const lines = wrapLines(b.title, 15, 4);
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="36" y="${156 + idx * 32}" font-family="Plus Jakarta Sans, Inter, Segoe UI, Arial, sans-serif" font-size="25" font-weight="800" fill="#ffffff" letter-spacing="-0.4">${esc(line)}</text>`
    )
    .join('\n  ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${b.bg1}"/>
      <stop offset="100%" stop-color="${b.bg2}"/>
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <rect width="320" height="420" fill="url(#bg)"/>
  <rect x="0" y="0" width="20" height="420" fill="url(#spine)"/>
  <circle cx="290" cy="40" r="90" fill="${b.accent}" opacity="0.10"/>
  ${motifSvg(b.motif, b.accent)}
  <rect x="36" y="42" width="128" height="24" rx="12" fill="#ffffff" opacity="0.14"/>
  <text x="48" y="58" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="700" fill="${b.accent}" letter-spacing="0.9">${esc(b.tag)}</text>
  <rect x="36" y="108" width="44" height="4" rx="2" fill="${b.accent}"/>
  ${titleSvg}
  <line x1="36" y1="318" x2="284" y2="318" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>
  <text x="36" y="348" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="600" fill="#e2e8f0">${esc(b.author)}</text>
  <text x="36" y="374" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="500" fill="#cbd5e1" opacity="0.9">${esc(b.edition)}</text>
  <text x="284" y="374" text-anchor="end" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="10" font-weight="700" fill="${b.accent}" letter-spacing="1.2">BOOKBRIDGE</text>
  <rect x="0" y="410" width="320" height="10" fill="${b.accent}"/>
</svg>`;

  fs.writeFileSync(path.join(booksDir, b.file), svg, 'utf8');
}

// Placeholder cover
const placeholderSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
  <rect width="320" height="420" fill="#0f2540"/>
  <rect x="0" y="0" width="20" height="420" fill="#09182b"/>
  <rect x="36" y="150" width="44" height="4" rx="2" fill="#10b981"/>
  <text x="36" y="198" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="24" font-weight="800" fill="#ffffff">Academic</text>
  <text x="36" y="230" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="24" font-weight="800" fill="#ffffff">Textbook</text>
  <text x="36" y="264" font-family="Inter, sans-serif" font-size="13" fill="#94a3b8">BookBridge Verified Edition</text>
  <rect x="0" y="410" width="320" height="10" fill="#10b981"/>
</svg>`;
fs.writeFileSync(path.join(placeholdersDir, 'book-placeholder.svg'), placeholderSvg, 'utf8');

// Fallback hero illustration SVG (in case PNG isn't ready)
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
  <defs>
    <linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f0f4f8"/>
      <stop offset="100%" stop-color="#e6f7f1"/>
    </linearGradient>
  </defs>
  <rect width="640" height="420" rx="24" fill="url(#hbg)"/>
  <circle cx="520" cy="90" r="110" fill="#10b981" opacity="0.12"/>
  <circle cx="110" cy="360" r="120" fill="#0f2540" opacity="0.06"/>
  <g transform="translate(150, 90)">
    <rect x="0" y="185" width="320" height="54" rx="10" fill="#0f2540"/>
    <rect x="14" y="198" width="292" height="28" rx="4" fill="#ffffff" opacity="0.92"/>
    <rect x="28" y="128" width="280" height="52" rx="10" fill="#0d9488"/>
    <rect x="44" y="140" width="248" height="28" rx="4" fill="#ecfdf5"/>
    <rect x="16" y="72" width="260" height="50" rx="10" fill="#1e3a5f"/>
    <rect x="30" y="84" width="232" height="26" rx="4" fill="#e2e8f0"/>
    <rect x="52" y="18" width="220" height="48" rx="10" fill="#334e68"/>
    <rect x="68" y="30" width="188" height="24" rx="4" fill="#f8fafc"/>
  </g>
</svg>`;
fs.writeFileSync(path.join(bannersDir, 'hero-books.svg'), heroSvg, 'utf8');

console.log(`Generated ${books.length} local book covers + placeholder + hero fallback.`);
