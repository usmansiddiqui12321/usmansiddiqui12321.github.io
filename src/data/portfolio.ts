export interface StoreLink {
  label: 'App Store' | 'Play Store';
  url: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  role: string;
  stack: string[];
  accent: string;
  summary: string;
  highlights: string[];
  pipelineSteps: string[];
  links: StoreLink[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface ExpertiseCluster {
  id: string;
  label: string;
  title: string;
  description: string;
  technologies: string[];
}

export const PROFILE = {
  monumentLeft: 'M. USMAN',
  monumentRight: 'SIDDIQUI',
  shortName: 'M. Usman Siddiqui',
  name: 'Muhammad Usman Siddiqui',
  role: 'Software Engineer Level 2 — AI & Mobile',
  heroHeadline: 'Engineering AI systems and cross-platform mobile products.',
  heroSubheadline:
    'Shipping production Flutter & SwiftUI applications across iOS and Android while building Retrieval-Augmented Generation (RAG) and Agentic AI workflows.',
  location: 'Karachi, Pakistan',
  email: 'usmansiddiqui12321@gmail.com',
  phone: '0304 0052404',
  linkedin: 'https://www.linkedin.com/in/muhammad-usman-siddiqui-0300d',
  github: 'https://github.com/usmansiddiqui12321',
  cvPdf: './M-Usman-siddiqui-cv.pdf',
  cvFileName: 'M-Usman-siddiqui-cv.pdf',
  summary:
    'Software Engineer Level 2 with 3+ years of production experience shipping end-to-end mobile applications (10+ live apps across iOS and Android) and transitioning into Generative AI and Agentic AI engineering. Combines strong product engineering in Flutter, Dart, RESTful APIs, Firebase, and real-time sockets with hands-on skills in Python, LangChain, Retrieval-Augmented Generation (RAG), LLM tool calling, and conversational memory systems.',
};

export const ABOUT_METRICS = [
  { value: '3+ Yrs', label: 'Production Experience' },
  { value: '10+ Apps', label: 'Live on Stores' },
  { value: 'Level 2', label: 'SE at Jumppace' },
  { value: '3.01', label: 'BSCS GPA (UBIT)' },
];

export const EXPERTISE_CLUSTERS: ExpertiseCluster[] = [
  {
    id: 'ai',
    label: 'GEN AI & AGENTIC',
    title: 'Generative AI & Agentic Systems',
    description:
      'From Retrieval-Augmented Generation (RAG) pipelines to LLM tool calling and stateful conversational memory — building intelligent Python & LangChain workflows grounded in real data.',
    technologies: [
      'Python',
      'LangChain',
      'RAG',
      'LLM Tool Calling',
      'Conversational Memory',
      'Prompt Engineering',
      'Vector Embeddings',
    ],
  },
  {
    id: 'mobile',
    label: 'MOBILE & FRONTEND',
    title: 'Cross-Platform Mobile',
    description:
      'Architecting modular, production-grade iOS and Android applications in Flutter, Dart, and SwiftUI using Clean Architecture, MVVM, GetX, Bloc/Cubit, Provider, and Riverpod.',
    technologies: [
      'Flutter',
      'Dart',
      'SwiftUI',
      'GetX',
      'Bloc / Cubit',
      'Riverpod',
      'Clean Architecture',
      'MVVM',
    ],
  },
  {
    id: 'backend',
    label: 'BACKEND & REALTIME',
    title: 'Realtime, Maps & Cloud',
    description:
      'Powering low-latency live tracking, chat, auth, and payments across distributed mobile clients with Firebase, RESTful APIs, Socket.IO, Mapbox, Google Maps, Stripe, and PayPal.',
    technologies: [
      'Firebase Auth',
      'Cloud Firestore',
      'Cloud Messaging',
      'Socket.IO',
      'RESTful APIs',
      'Mapbox',
      'Google Maps API',
      'Stripe & PayPal',
    ],
  },
  {
    id: 'aidev',
    label: 'AI-ASSISTED DEV',
    title: 'AI-Assisted Engineering',
    description:
      'Integrating Claude, Cursor, and GitHub Copilot directly into production engineering loops for rapid prototyping, automated code review, debugging, and large-scale refactoring.',
    technologies: [
      'Claude',
      'Cursor',
      'GitHub Copilot',
      'Rapid Prototyping',
      'Automated Code Review',
      'Refactoring',
    ],
  },
  {
    id: 'tooling',
    label: 'TOOLING & DELIVERY',
    title: 'Tooling & Release CI/CD',
    description:
      'Shipping reliable builds in Agile/Scrum sprints with structured Git workflows, Postman API verification, unit testing, CI/CD pipelines, and App Store & Google Play deployment.',
    technologies: [
      'Git & GitHub',
      'Postman',
      'CI/CD Pipelines',
      'Unit Testing',
      'Agile / Scrum',
      'App Store Deployment',
      'Play Store Deployment',
    ],
  },
];

export const FLOATING_SKILLS = [
  'Python',
  'LangChain',
  'RAG',
  'Tool Calling',
  'Flutter',
  'Dart',
  'SwiftUI',
  'Socket.IO',
  'Firebase',
  'Mapbox',
  'Bloc / GetX',
  'Claude & Cursor',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'highland-care',
    title: 'Highland Care',
    category: 'Marketplace / Home Services',
    role: 'Flutter Engineer',
    stack: ['Flutter', 'Firebase', 'REST API', 'Clean Architecture'],
    accent: '#ffc98a',
    summary:
      'Mobile platform for home and family services with provider booking, payments, live tracking, and in-app messaging.',
    highlights: [
      'Implemented API integrations, authentication, booking workflows, and real-time service updates.',
      'Built responsive and reusable Flutter UI components with scalable state management.',
    ],
    pipelineSteps: ['Auth & Roles', 'Booking API', 'Live Tracking', 'In-App Chat', 'Payments'],
    links: [
      {
        label: 'App Store',
        url: 'https://apps.apple.com/us/app/the-highland-care/id6787209176',
      },
    ],
  },
  {
    id: 'resq',
    title: 'ResQ',
    category: 'On-Demand / Roadside & Marine',
    role: 'Mobile Engineer',
    stack: ['Flutter', 'Mapbox', 'Socket.IO', 'REST API'],
    accent: '#ffc98a',
    summary:
      'All-in-one roadside and marine assistance platform supporting towing, mobile mechanics, marine rescue, vehicle inspections, and an auto parts marketplace.',
    highlights: [
      'Implemented Mapbox-based real-time tracking, socket-driven status updates, and secure payment workflows.',
    ],
    pipelineSteps: ['SOS Dispatch', 'Mapbox Live GPS', 'Socket.IO Sync', 'Parts Market', 'Checkout'],
    links: [
      {
        label: 'Play Store',
        url: 'https://play.google.com/store/apps/details?id=com.theresqapp.app&hl=en',
      },
    ],
  },
  {
    id: 'caribo-bahamas',
    title: 'Caribo Bahamas',
    category: 'Marketplace / Car & Boat Rentals',
    role: 'Software Engineer',
    stack: ['Flutter', 'Firebase', 'Google Maps API', 'Socket.IO'],
    accent: '#587bff',
    summary:
      'Car and boat rental marketplace connecting customers with local providers, featuring booking workflows, vendor dashboards, Google Maps tracking, and Socket.IO messaging.',
    highlights: [
      'Shipped across both Google Play and Apple App Store with real-time map tracking and vendor chat.',
    ],
    pipelineSteps: ['Fleet Search', 'Booking Engine', 'Google Maps', 'Vendor Portal', 'Socket Chat'],
    links: [
      {
        label: 'Play Store',
        url: 'https://play.google.com/store/apps/details?id=com.caribobahamas.app&hl=en',
      },
      {
        label: 'App Store',
        url: 'https://apps.apple.com/pk/app/caribo-bahamas/id6742114934',
      },
    ],
  },
  {
    id: 'active-sos',
    title: 'Active SOS',
    category: 'Safety / Emergency Response iOS',
    role: 'iOS Engineer',
    stack: ['SwiftUI', 'MVVM', 'Firebase', 'Combine'],
    accent: '#ffc98a',
    summary:
      'Emergency-response iOS application focused on real-time safety alerts using SwiftUI, MVVM, Firebase, and reactive Combine workflows.',
    highlights: [
      'Built reactive alert pipelines and native SwiftUI views following MVVM separation.',
    ],
    pipelineSteps: ['SOS Trigger', 'Combine Stream', 'Firebase Sync', 'Push Alerts', 'Live Status'],
    links: [
      {
        label: 'App Store',
        url: 'https://apps.apple.com/us/app/active-sos/id6480014748',
      },
    ],
  },
  {
    id: 'onq-hospitality',
    title: 'ONQ Hospitality',
    category: 'Hospitality / Events & Ticketing',
    role: 'Flutter Engineer',
    stack: ['Flutter', 'Firebase', 'REST API'],
    accent: '#587bff',
    summary:
      'Hospitality platform for discovering venues, booking events, purchasing tickets, and managing reservations with reusable Flutter components.',
    highlights: [
      'Delivered end-to-end reservation and ticketing flows on iOS.',
    ],
    pipelineSteps: ['Venue Discovery', 'Event Catalog', 'Ticketing', 'Reservations', 'User Pass'],
    links: [
      {
        label: 'App Store',
        url: 'https://apps.apple.com/us/app/onq-hospitality/id6795501008',
      },
    ],
  },
  {
    id: 'pley',
    title: 'Pley',
    category: 'Social / Hospitality Networking',
    role: 'Software Engineer',
    stack: ['Flutter', 'Firebase', 'REST API'],
    accent: '#ffc98a',
    summary:
      'Hospitality networking platform for restaurants, hotels, cafés, and industry professionals with business listings, ratings, and cross-platform performance optimizations.',
    highlights: [
      'Maintained pixel-accurate UI and cross-platform performance across iOS and Android.',
    ],
    pipelineSteps: ['Profiles', 'Listings Feed', 'Ratings Engine', 'Messaging', 'Store Releases'],
    links: [
      {
        label: 'Play Store',
        url: 'https://play.google.com/store/apps/details?id=com.pleyapp.app&hl=en',
      },
      {
        label: 'App Store',
        url: 'https://apps.apple.com/pk/app/the-pley-app/id6720760504',
      },
    ],
  },
  {
    id: 'grid-iron-stats',
    title: 'Grid Iron Stats',
    category: 'SportsTech / Live Coaching Analytics',
    role: 'Flutter Engineer',
    stack: ['Flutter', 'Socket.IO', 'REST API'],
    accent: '#587bff',
    summary:
      'Football coaching and statistics platform with socket-based live game tracking, team management, player profiles, and role-based flows.',
    highlights: [
      'Engineered low-latency Socket.IO live game state synchronization and role-based dashboards.',
    ],
    pipelineSteps: ['Live Match', 'Socket.IO Feed', 'Player Stats', 'Team Roster', 'Role Views'],
    links: [
      {
        label: 'Play Store',
        url: 'https://play.google.com/store/apps/details?id=com.gridironstats.app&hl=en',
      },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Software Engineer Level 2',
    company: 'Jumppace',
    location: 'Karachi, Pakistan',
    period: '2025 – Present',
    bullets: [
      'Lead end-to-end architecture and delivery of cross-platform applications using Flutter and Dart, shipping production releases to the App Store and Google Play.',
      'Architect and integrate RESTful APIs, Firebase services, and low-latency real-time features (Socket.IO) suitable for streaming and event-driven client workflows.',
      'Implement GetX and Bloc state management within Clean Architecture, improving modularity and maintainability across multi-app codebases.',
      'Adopt AI-assisted development workflows (Claude, Cursor) for rapid prototyping, automated code review, and debugging, accelerating feature turnaround time.',
      'Collaborate with UI/UX designers and backend engineers in Agile sprints to deliver Pley, Caribo Bahamas, Grid Iron Stats, Active SOS, Road Run Down, and Better Boat.',
    ],
  },
  {
    role: 'Software Engineer Level 1',
    company: 'Jumppace',
    location: 'Karachi, Pakistan',
    period: '2024 – 2025',
    bullets: [
      'Developed core application features and reusable UI components in Flutter, reducing duplicate code across modules.',
      'Handled API integrations and Firebase setup (Auth, Firestore, Notifications) for multiple production modules.',
      'Improved app stability and performance by identifying and fixing critical bugs ahead of release cycles.',
      'Contributed to projects such as Pley and Caribo Bahamas, delivering clean, pixel-accurate UI implementations.',
    ],
  },
  {
    role: 'Associate Software Engineer',
    company: 'Jumppace',
    location: 'Karachi, Pakistan',
    period: 'Oct 2023 – Jan 2024',
    bullets: [
      'Built Flutter UI screens and implemented business logic for live production features.',
      'Worked closely with senior developers to learn scalable app architecture, Git workflows, and team development practices.',
      'Contributed to debugging, unit testing, and feature enhancements across active projects.',
    ],
  },
  {
    role: 'Flutter Intern',
    company: 'AI Tech Logistics',
    location: 'Karachi, Pakistan',
    period: 'Apr 2023 – Jul 2023',
    bullets: [
      'Maintained and improved UI/UX of an existing Flutter application.',
      'Focused on responsive layout adjustments and refactoring legacy widgets for maintainability.',
      'Gained hands-on experience with Git, Dart, and mobile design systems.',
    ],
  },
];

export const SKILLS = [
  {
    category: 'Generative AI & Agentic Systems',
    items: [
      'Python',
      'LangChain',
      'Retrieval-Augmented Generation (RAG)',
      'LLM Tool Calling',
      'Conversational Memory',
      'Prompt Engineering',
      'Vector Embeddings',
    ],
  },
  {
    category: 'AI-Assisted Engineering',
    items: ['Claude', 'Cursor', 'GitHub Copilot', 'Rapid Prototyping', 'Automated Code Review', 'Refactoring'],
  },
  {
    category: 'Mobile & Frontend',
    items: ['Flutter', 'Dart', 'SwiftUI', 'GetX', 'Bloc / Cubit', 'Provider', 'Riverpod', 'Clean Architecture', 'MVVM'],
  },
  {
    category: 'Backend, Realtime & Cloud',
    items: [
      'Firebase (Auth, Firestore, Cloud Messaging)',
      'RESTful APIs',
      'Socket.IO',
      'Google Maps API',
      'Mapbox',
      'Stripe',
      'PayPal',
    ],
  },
  {
    category: 'Tooling & Practices',
    items: ['Git & GitHub', 'Postman', 'CI/CD Pipelines', 'Unit Testing', 'Agile / Scrum', 'App Store & Play Store Deployment'],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Science in Computer Science (BSCS)',
  school: 'University of Karachi, UBIT',
  gpa: '3.01',
};
