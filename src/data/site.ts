/**
 * ALL site content lives here.
 * To add media: put the file in /public/media and set `src: '/media/file.jpg'`.
 */
import type { Media, Project, WheelCard } from './types';

const HD = 16 / 9;

/** Project screenshot from /public/media/projects. */
const shot = (name: string, alt: string, ratio = HD): Media => ({
  src: `/media/projects/${name}.webp`,
  alt,
  ratio,
});

export const site = {
  title: 'Uoikkattan S | Portfolio',
  description: 'Portfolio of Uoikkattan S, a B.Tech AI & Data Science student.',
  lang: 'en',
  /** 1200 x 630 picture shown when the link is shared. */
  shareImage: '/share.jpg?v=2',
};

export const hero = {
  welcome: ['Welcome', 'to my'],
  word: 'PORTFOLIO',
  name: 'Uoikkattan S',
  role: 'AI & DS student',
  /** Square logo; empty shows a placeholder ring. */
  logo: '/media/logo-portrait.webp' as string | undefined,
  ringText: 'Portfolio',
  /** Drawn as dots in the red bar: a light-on-black cut-out. `focus` is the point to keep in view (x, y from 0 to 1). */
  portrait: { src: '/media/hero-dots.webp', focus: '0.5 0.42' },
};

export const contact = {
  heading: 'Contact',
  text: 'Say hello or see more of my work.',
  /** Shown in About and in the closing section. */
  email: 'uoikkattanuthai03@gmail.com',
  phone: '+91 80156 99152',
  /** Photo on the card that opens from the phone number. */
  photo: '/media/me-card.webp',
  /** Drawn as lines in the closing section: a cut-out where brighter means more ink. */
  portrait: '/media/contact-lines.webp',
  links: [
    { label: 'GitHub', url: 'https://github.com/Uoikkattan' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/uoikkattan' },
    /** The PDF is in /public; replace the file to update it. */
    { label: 'Resume', url: '/Uoikkattan_Resume.pdf' },
  ],
};

export const about = {
  portrait: undefined as string | undefined,
  /** The second entry is dimmed, as in the reference. */
  bios: [
    {
      tag: 'Bio',
      paragraphs: [
        'Hi, I’m <strong>Uoikkattan S</strong>, a second-year <strong>B.Tech AI &amp; Data Science</strong> student. I learn by building, and this portfolio shows the projects I have made so far.',
      ],
    },
    {
      tag: 'Focus',
      paragraphs: [
        'My focus is full stack development. I enjoy building reliable, responsive web apps, connecting APIs and solving practical problems for the people who use them.',
      ],
    },
  ],
  /** Listed under the last entry of `bios`. */
  focus: [
    { title: 'Front end', text: 'Clean, responsive pages that work on any screen' },
    { title: 'Back end', text: 'APIs, sign-in and server logic' },
    { title: 'Databases', text: 'Well-organised data that apps can rely on' },
    { title: 'AI features', text: 'Useful AI tools built into real apps' },
  ],
  /** Rename the heading to 'Work experience' once there is some to show. */
  timeline: {
    heading: 'Education',
    entries: [
      {
        label: 'College',
        lines: [
          'Sri Shakthi Institute of Engineering and Technology',
          'Coimbatore',
          'B.Tech AI & Data Science, 2nd year',
        ],
      },
      {
        label: 'School',
        lines: ['Mother Theresa Matric Hr.Sec School', 'Kayathar'],
      },
    ],
  },
  skills: [
    ['Python', 'JavaScript', 'TypeScript', 'SQL'],
    ['React', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3'],
    ['FastAPI', 'Node.js', 'REST APIs'],
    ['PostgreSQL', 'Supabase', 'SQLite'],
  ],
  certificates: [
    { title: 'Full Stack Development, 30 Days MasterClass', by: 'NoviTech R&D' },
    { title: 'SQL Hiring Secrets, 3-Hour Bootcamp', by: 'NoviTech R&D' },
    { title: 'Introduction to Model Context Protocol (MCP)', by: 'Anthropic' },
    { title: 'Bharatiya Antariksh Hackathon 2026, participation', by: 'ISRO and Hack2skill' },
    { title: 'AI & ML Career Awareness Workshop, participation', by: 'ZILAUN Training Institute' },
    { title: 'Microsoft Excel Productivity & Data Analysis Workshop', by: 'Sri Shakthi Institute' },
  ],
};

export const projects: Project[] = [
  {
    id: 'carreros',
    navLabel: 'CarrerOS',
    title: 'CarrerOS',
    subtitle: 'Campus placement preparation',
    description:
      'A web app that helps students get ready for campus placements. Students pick a role, study each topic, practise questions, take mock interviews and apply for jobs in one place. Placement officers and recruiters have their own portals for drives and job posts.',
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'Python', 'PostgreSQL', 'Supabase'],
    links: [{ label: 'Live demo', url: 'https://carrer-os-xi.vercel.app' }],
    cover: shot('career-cover', 'CarrerOS home page with a preview of the training roadmap', 1.11),
    blocks: [
      { kind: 'video', item: shot('career-home', 'CarrerOS home page: Prepare for your campus placement') },
      {
        kind: 'grid',
        columns: 2,
        items: [
          shot('career-steps', 'The four steps: pick a role, learn, practise, fix weak spots'),
          shot('career-register', 'Create an account page with a role selector'),
        ],
      },
    ],
  },
  {
    id: 'seyon',
    navLabel: 'SEYON',
    title: 'SEYON',
    subtitle: 'Online store for a fashion studio',
    description:
      'A storefront and admin panel for SEYON Threadline Designs, a women’s custom stitching business. Shoppers can browse and filter designs, use the cart and send a custom stitching request. The owner manages products, orders and enquiries from the admin panel. Still in development, with payments in test mode.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Razorpay'],
    links: [{ label: 'GitHub', url: 'https://github.com/Uoikkattan/Seyon' }],
    cover: shot('seyon-cover', 'SEYON home page: Threads that tell your story', 1.11),
    blocks: [
      { kind: 'video', item: shot('seyon-home', 'SEYON home page with an embroidered turquoise saree') },
      {
        kind: 'grid',
        columns: 3,
        items: [
          shot('seyon-arrivals', 'New arrivals on the home page'),
          shot('seyon-collections', 'Collections page with category filters and search'),
          shot('seyon-stitch', 'Custom stitching request form'),
        ],
      },
      { kind: 'wide', items: [shot('seyon-studio', 'Style Studio page: Your occasion. Your style.')] },
    ],
  },
  {
    id: 'kids-studio',
    navLabel: 'Kids Studio',
    title: 'Kids Studio AI',
    subtitle: 'Stories into narrated videos',
    description:
      'A tool that runs on your own computer and turns story scripts into short narrated videos. AI models run locally through Ollama, and Blender creates the 3D scenes. Background music is added automatically, and the finished video and audio can be reviewed and downloaded.',
    stack: ['Python', 'Ollama', 'Blender'],
    /** Illustrations rendered with artwork/kids_studio_scene.py, not app screenshots. */
    cover: shot('kids-cover', 'Illustration: a clay elephant walks across an open storybook towards a small house', 1.11),
    blocks: [
      { kind: 'video', item: shot('kids-wide', 'Illustration: the storybook at night with the house lit up') },
      {
        kind: 'grid',
        columns: 3,
        items: [
          shot('kids-frame-1', 'Illustration: the clay elephant in a red scarf'),
          shot('kids-frame-2', 'Illustration: the little house glowing at night'),
          shot('kids-frame-3', 'Illustration: moon, clouds and stars hanging over the hills'),
        ],
      },
    ],
  },
  {
    id: 'resqmesh',
    navLabel: 'ResQMesh',
    title: 'ResQMesh',
    subtitle: 'Emergency help during disasters',
    description:
      'A disaster response platform built by Quantum Coders, a team of five. It brings live earthquake and wildfire events, a disaster map, step-by-step survival guides and SOS tools together, and is designed to keep helping when the internet fails. My part was research and analysis.',
    stack: ['Next.js', 'TypeScript', 'Node.js', 'Python', 'MapLibre'],
    /** The team leader's repository; the fork on my account is a copy of it. */
    links: [{ label: 'Team GitHub', url: 'https://github.com/Quantum-Tharun/ResQmesh-AI' }],
    cover: shot('mesh-cover', 'ResQMesh step-by-step survival guide for earthquakes', 1.11),
    blocks: [
      { kind: 'video', item: shot('mesh-home', 'ResQMesh live disaster map with active events and an AI advisor') },
      {
        kind: 'grid',
        columns: 3,
        items: [
          shot('mesh-alerts', 'Active alerts list with live earthquake warnings'),
          shot('mesh-guide', 'Survival guide checklist'),
          shot('mesh-survival', 'Survival mode with large SOS and shelter buttons'),
        ],
      },
      { kind: 'wide', items: [shot('mesh-global', 'Global reliance dashboard showing linked impacts of an event')] },
    ],
  },
];

/** 12 cards, 30 degrees apart. The wheel doubles as the hero navigation. */
export const wheel: WheelCard[] = [
  {
    target: 'about',
    label: 'Me',
    variant: 'portrait',
    tone: 'mid',
    media: { src: '/media/me-card.webp', ratio: 289 / 410 },
  },
  { target: 'carreros', label: 'CarrerOS', variant: 'poster', tone: 'light', media: shot('career-card', '', 289 / 410) },
  { target: 'seyon', label: 'SEYON', variant: 'orbit', tone: 'black', media: shot('seyon-card', '', 289 / 410) },
  { target: 'kids-studio', label: 'Kids Studio', variant: 'orbit', tone: 'black', media: shot('kids-card', '', 289 / 410) },
  { target: 'resqmesh', label: 'ResQMesh', variant: 'frame', tone: 'dark', media: shot('mesh-card', '', 289 / 410) },
  {
    target: 'skills',
    label: 'Skills',
    variant: 'poster',
    tone: 'mid',
    text: {
      title: 'Skills',
      groups: [
        { heading: 'Programming', lines: ['Python, JavaScript', 'TypeScript, SQL'] },
        { heading: 'Frontend', lines: ['React, Next.js', 'Tailwind CSS'] },
        { heading: 'Backend', lines: ['FastAPI, Node.js'] },
        { heading: 'Databases', lines: ['PostgreSQL', 'Supabase'] },
      ],
    },
  },
  {
    target: 'education',
    label: 'Education',
    variant: 'orbit',
    tone: 'dark',
    text: {
      title: 'Education',
      groups: [
        {
          heading: 'College',
          lines: ['Sri Shakthi Institute of Engineering and Technology', 'B.Tech AI & Data Science'],
        },
        { heading: 'School', lines: ['Mother Theresa Matric', 'Hr.Sec School, Kayathar'] },
      ],
    },
  },
  {
    target: 'certificates',
    label: 'Certificates',
    variant: 'frame',
    tone: 'light',
    text: {
      title: 'Certificates',
      groups: [
        { heading: 'NoviTech R&D', lines: ['Full Stack Development', 'SQL Hiring Secrets'] },
        { heading: 'Anthropic', lines: ['Introduction to MCP'] },
        { heading: 'ISRO and Hack2skill', lines: ['Hackathon 2026', '(participation)'] },
        { lines: ['and 2 workshops'] },
      ],
    },
  },
  { target: 'carreros', label: 'CarrerOS', variant: 'poster', tone: 'black', media: shot('career-card-2', '', 289 / 410) },
  { target: 'seyon', label: 'SEYON', variant: 'frame', tone: 'mid', media: shot('seyon-card-2', '', 289 / 410) },
  { target: 'resqmesh', label: 'ResQMesh', variant: 'poster', tone: 'light', media: shot('mesh-card-2', '', 289 / 410) },
  {
    target: 'contact',
    label: 'Contact',
    variant: 'mark',
    tone: 'red',
    text: {
      title: 'Contact',
      groups: [
        { heading: 'Email', lines: [contact.email] },
        { heading: 'Phone', lines: [contact.phone] },
        { heading: 'GitHub', lines: ['Uoikkattan'] },
        { heading: 'LinkedIn', lines: ['uoikkattan'] },
      ],
    },
  },
];
