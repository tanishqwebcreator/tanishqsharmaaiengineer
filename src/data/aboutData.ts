export interface CopyEntry {
  body: string;
  secondary?: string;
}

export interface RoadEntry {
  badge: string;
  kind: string;
  title: string;
  where: string;
}

export interface SwitchPanelData {
  heading: string;
  body: string;
  tags?: string;
}

export interface SkillCategoryEntry {
  id: string;
  title: string;
  summary: string;
  domain: string;
}

export interface ProjectEntry {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  category: string;
  url: string;
  summary: string;
  stack: string[];
  image: string;
  imageAlt: string;
}

export interface GoalEntry {
  title: string;
  body: string;
}

export interface HobbyEntry {
  art: 'sport' | 'photo' | 'web';
  title: string;
  body: string;
}

export const ABOUT_DATA = {
  contact: {
    name: 'Tanishq Sharma',
    role: 'AI Engineer, Developer, Technology Creator & Entrepreneur',
    email: 'tanishq.webcreator@gmail.com',
  },

  copy: {
    home: {
      body:
        'I am Tanishq Sharma, an AI engineer and technology creator passionate about building innovative digital experiences and intelligent products. From websites, full-stack applications, and AI-powered systems to open-world games and interactive 3D environments, I turn complex ideas into working technology.',
      secondary:
        "I don't just want to use technology. I want to understand it, experiment with it, and build something meaningful with it.",
    } satisfies CopyEntry,
  },

  road: [
    {
      badge: 'Products',
      kind: 'Creation',
      title: 'Building Independent Digital Products',
      where: 'Transforming ambitious concepts from architecture to functional launch',
    },
    {
      badge: 'AI & ML',
      kind: 'Engineering',
      title: 'Artificial Intelligence & Agentic Systems',
      where: 'Exploring machine learning, intelligent tools, and automation workflows',
    },
    {
      badge: 'Web & App',
      kind: 'Development',
      title: 'Websites & Full-Stack Applications',
      where: 'Crafting responsive frontends, reliable backends, and custom software',
    },
    {
      badge: '3D & Games',
      kind: 'Simulation',
      title: 'Interactive Games & 3D Environments',
      where: 'Designing vehicle physics, 3D modeling, and immersive digital worlds',
    },
    {
      badge: 'Ventures',
      kind: 'Founder',
      title: 'Entrepreneurship & Technology Ventures',
      where: 'Driving product vision behind Nexora Studios, Velora, and AI ventures',
    },
    {
      badge: 'Hardware',
      kind: 'Systems',
      title: 'Robotics & Embedded Systems',
      where: 'Experimenting where software intelligence meets physical electronics',
    },
  ] satisfies RoadEntry[],

  switchPanels: {
    it: {
      heading: 'Build the intelligence.',
      body: 'Architecting AI systems, agentic applications, Python automation, and robotics — engineering the logic that makes complex products work.',
      tags: 'Artificial Intelligence · Agentic AI · Python · Backend · Embedded Systems',
    },
    cmd: {
      heading: 'Shape the experience.',
      body: 'Translating technology into living digital ventures — interactive websites, UI/UX craft, 3D worlds, games, and product strategy.',
      tags: 'Web & App Development · 3D & Games · UI/UX Design · Ventures',
    },
  } satisfies Record<'it' | 'cmd', SwitchPanelData>,

  skillCategories: [
    {
      id: 'ai-ml',
      title: 'Artificial Intelligence & Machine Learning',
      summary: 'Designing intelligent pipelines, model workflows, and data-driven capabilities.',
      domain: 'Intelligence',
    },
    {
      id: 'agentic-ai',
      title: 'Agentic AI & AI-powered Applications',
      summary: 'Building autonomous tools, smart assistants, and reasoning-driven product features.',
      domain: 'Intelligence',
    },
    {
      id: 'web-dev',
      title: 'Website Development',
      summary: 'Crafting fast, responsive, modern web platforms tailored to real user needs.',
      domain: 'Web & Apps',
    },
    {
      id: 'fullstack',
      title: 'Frontend & Backend Development',
      summary: 'Connecting expressive user interfaces with clean APIs, logic, and data flows.',
      domain: 'Web & Apps',
    },
    {
      id: 'app-dev',
      title: 'Application Development',
      summary: 'Turning product ideas into cohesive interactive web and software applications.',
      domain: 'Web & Apps',
    },
    {
      id: 'game-dev',
      title: 'Game Development',
      summary: 'Building playable mechanics, real-time physics systems, and open-world experiences.',
      domain: 'Interactive 3D',
    },
    {
      id: '3d-exp',
      title: '3D Modeling & Interactive Experiences',
      summary: 'Creating spatial scenes, interactive 3D canvases, and immersive visual storytelling.',
      domain: 'Interactive 3D',
    },
    {
      id: 'python',
      title: 'Python Programming',
      summary: 'Developing AI prototypes, automation tooling, and backend logic in Python.',
      domain: 'Engineering',
    },
    {
      id: 'robotics',
      title: 'Robotics & Embedded Systems',
      summary: 'Bridging code, sensors, and physical hardware through hands-on experimentation.',
      domain: 'Engineering',
    },
    {
      id: 'ui-ux',
      title: 'UI/UX Design',
      summary: 'Structuring intuitive user journeys, clear visual hierarchy, and tactile interfaces.',
      domain: 'Design',
    },
    {
      id: 'creative-tech',
      title: 'Creative Technology & Product Development',
      summary: 'Combining experimentation, technical execution, and entrepreneurship to ship new ventures.',
      domain: 'Venture',
    },
  ] satisfies SkillCategoryEntry[],

  projects: [
    {
      id: 'velora',
      num: '01',
      title: 'VELORA',
      subtitle: 'Open-World Driving Simulator · Browser Edition',
      category: '3D Game & Simulation',
      url: 'https://velora-horizon-tanishq.tanishqoptif.chatgpt.site',
      summary:
        'An open-world driving simulator ("The road is yours. No finish line. No wrong turns.") featuring interactive 3D city driving across Central Avenue and garage exploration.',
      stack: ['3D Environment', 'Driving Physics', 'Open World', 'Nexora Studios'],
      image: '/assets/img/work/work-1-velora.png',
      imageAlt: 'Live capture of VELORA open-world car driving simulator showing the emerald sports coupe on Central Avenue',
    },
    {
      id: 'mulesend',
      num: '02',
      title: 'MuleSend',
      subtitle: 'Messaging Web Application & Dark-Emerald Inbox',
      category: 'Communication App',
      url: 'https://mulesend-messenger.tanishqoptif.chatgpt.site/',
      summary:
        'A focused messaging web application pairing a minimalist emerald paper-plane visual identity with inbox authentication and direct messaging workflows.',
      stack: ['Messaging App', 'Authentication', 'UI Architecture', 'Full-Stack Web'],
      image: '/assets/img/work/work-2-mulesend.png',
      imageAlt: 'Live capture of MuleSend Messenger sign-in screen with origami paper plane illustration',
    },
    {
      id: 'predicttrade',
      num: '03',
      title: 'PredictTrade',
      subtitle: 'AI Startup & Market Funding Intelligence',
      category: 'AI & Financial Intelligence',
      url: 'https://predicttrade.ai.studio',
      summary:
        'An AI-powered venture intelligence platform benchmarking pre-seed, seed, and Series A funding readiness across market, team, and traction using hybrid financial models.',
      stack: ['AI Financial Evaluation', 'Venture Analytics', 'Market Intelligence', 'React'],
      image: '/assets/img/work/work-3-predicttrade.png',
      imageAlt: 'Live capture of PredictTrade AI funding intelligence dashboard with 72% sample pre-seed readiness card',
    },
    {
      id: 'iis-institute',
      num: '04',
      title: 'IIS Institute',
      subtitle: 'CBSE Solutions, Spoken English & Translation Games',
      category: 'EdTech Platform',
      url: 'https://iisinstitute1.lovable.app',
      summary:
        'A bilingual learning platform bringing editable CBSE chapter solutions for classes 6th to 12th, Hindi + English spoken English modules, and vocabulary games together.',
      stack: ['EdTech Platform', 'Bilingual Learning', 'Interactive Games', 'UI/UX Design'],
      image: '/assets/img/work/work-4-iisinstitute.png',
      imageAlt: 'Live capture of IIS Institute educational platform featuring Academic, English Speaking Course, and Games modules',
    },
    {
      id: 'iis-connect',
      num: '05',
      title: 'IIS Connect',
      subtitle: 'Parent–Teacher & Student Academic Portal',
      category: 'EdTech & School Portal',
      url: 'https://iisconnect.lovable.app',
      summary:
        'A Parent–Teacher Connect portal connecting families and faculty around attendance records, subject-wise marks, homework updates, and fee tracking.',
      stack: ['Parent Portal', 'Staff Dashboard', 'Mobile-First Web', 'Role Access'],
      image: '/assets/img/work/work-5-iisconnect.png',
      imageAlt: 'Live capture of IIS Institute Parent-Teacher Connect portal hero with parent, student, and teacher logins',
    },
    {
      id: 'screw-service-master',
      num: '06',
      title: 'Screw Service Master',
      subtitle: 'Follow-ups, GPS Attendance & GST Quotations',
      category: 'Business Management',
      url: 'https://ssm1.lovable.app',
      summary:
        'An industrial business management platform unifying enquiry follow-ups, office-fenced GPS selfie attendance, GST-ready PDF quotations, and customer payment ledgers.',
      stack: ['CRM & Follow-Ups', 'GPS Attendance', 'GST PDF Quotes', 'Payment Ledger'],
      image: '/assets/img/work/work-6-ssm1.png',
      imageAlt: 'Live capture of Screw Service Master dark navy business management hero and module cards',
    },
    {
      id: 'coreteam',
      num: '07',
      title: 'Aerobots CoreTeam',
      subtitle: 'AI Executive Team & Command Platform',
      category: 'Agentic AI Platform',
      url: 'https://coreteam.ai.studio/',
      summary:
        'An autonomous corporate command center uniting an AI executive team, Founder Approval decision gates, live inter-team activity monitoring, risk tracking, and verified research.',
      stack: ['Agentic AI', 'Approval Engine', 'Live Activity Matrix', 'Verified Research'],
      image: '/assets/img/work/work-7-coreteam.png',
      imageAlt: 'Live capture of Aerobots Innovation & Co. AI Command Platform workspace',
    },
    {
      id: 'nexora-studios',
      num: '08',
      title: 'Nexora Studios',
      subtitle: 'Web Design, E-Commerce, Apps & 3D Experiences',
      category: 'Digital Venture',
      url: 'https://nexorastudios.ai.studio',
      summary:
        'A creative technology and web development studio delivering custom full-stack websites, conversion-focused e-commerce storefronts, bespoke software, and 3D digital experiences.',
      stack: ['Website Design', 'E-Commerce', 'Custom Software', '3D WebGL'],
      image: '/assets/img/work/work-8-nexora.png',
      imageAlt: 'Live capture of Nexora Studios dark editorial digital craft showcase',
    },
  ] satisfies ProjectEntry[],

  goals: [
    {
      title: 'Think Beyond Limitations',
      body: 'Treat every hard problem as an open engineering challenge — never settling for default templates when a deeper solution can be built.',
    },
    {
      title: 'Build Instead of Just Imagining',
      body: 'Bridge curiosity and execution by shipping real websites, AI systems, interactive 3D scenes, and working prototypes.',
    },
    {
      title: 'Combine Creativity With Engineering',
      body: 'Learn through hands-on experimentation across software, AI, design, and hardware to create products that feel both intelligent and human.',
    },
  ] satisfies GoalEntry[],

  hobbies: [
    {
      art: 'sport',
      title: 'Precision & Timing',
      body: 'Engineering real-time interactions, responsive physics, and fluid motion where code reacts at the speed of curiosity.',
    },
    {
      art: 'photo',
      title: '3D Product Showcase',
      body: 'Cycle live screenshots from VELORA, MuleSend, PredictTrade, IIS Institute, Aerobots CoreTeam, and Nexora Studios inside the interactive 3D Sony camera.',
    },
    {
      art: 'web',
      title: 'Code, AI & Hardware',
      body: 'Building full-stack web apps, Python AI pipelines, and robotics experiments that connect intelligent software with the physical world.',
    },
  ] satisfies HobbyEntry[],

  photos: [
    '/assets/img/work/work-1-velora.png',
    '/assets/img/work/work-2-mulesend.png',
    '/assets/img/work/work-3-predicttrade.png',
    '/assets/img/work/work-4-iisinstitute.png',
    '/assets/img/work/work-5-iisconnect.png',
    '/assets/img/work/work-6-ssm1.png',
    '/assets/img/work/work-7-coreteam.png',
    '/assets/img/work/work-8-nexora.png',
  ],
};
