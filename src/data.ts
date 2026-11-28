export const profile = {
  name: 'Francisco Bottazzini',
  title: 'Software Engineering Student · Backend Development & Infrastructure',
  email: 'franbottazzini@hotmail.com',
  location: 'Buenos Aires, Argentina',
  introduction: 'I build practical backend software and manage resilient infrastructure, combining software engineering with hands-on Linux/BSD systems, Docker, and enterprise IT operations. Open to Infrastructure / Platform Engineering, Full-Stack, and Data Science roles.',
  github: 'https://github.com/ConfusedRebel',
  linkedin: 'https://www.linkedin.com/in/franbottazzini',
  about: [
    "I'm a Software Engineering student in my last year.",
    'My experience combines plant IT and infrastructure support with backend APIs, containerized databases, and software tools.',
    'Outside work, I build and run my own self-hosted Linux and FreeBSD homelab to experiment with containers, networking, and storage.',
    'Across every project and operational task, I prioritize clarity, reliability, and sound networking and security fundamentals to build maintainable, verifiable systems.',
  ],
  strengths: ['Analytical Thinking', 'Problem-Solving', 'Adaptability', 'Collaboration'],
  languages: [{ name: 'Spanish', level: 'Native' }, { name: 'English', level: 'Fluent (Full Professional Proficiency)' }],
};
export const sections = [
  { id: 'home', label: 'Introduction', region: 'Misiones' },
  { id: 'about', label: 'About', region: 'Esteros del Iberá' },
  { id: 'projects', label: 'Projects', region: 'Punta Pirámide' },
  { id: 'skills', label: 'Skills', region: 'Mendoza' },
  { id: 'experience', label: 'Experience', region: 'La Pampa' },
  { id: 'contact', label: 'Contact', region: 'El Chaltén' },
];
export const skills = [
  { title: 'Languages & Frameworks', items: ['Java', 'Spring Boot', 'Python', 'JavaScript', 'TypeScript', 'React', 'React Native'] },
  { title: 'Databases & Data', items: ['SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'NumPy', 'Pandas'] },
  { title: 'Systems, Infrastructure & Tools', items: ['Linux', 'Debian', 'Windows', 'FreeBSD', 'BSD Jails', 'Docker', 'Virtualization', 'NAS', 'ServiceNow', 'Network Switches', 'Git', 'GitHub', 'Postman', 'REST APIs'] },
  { title: 'Networking, Security & Engineering', items: ['System Architecture', 'Networking Fundamentals', 'Information Security Fundamentals', 'Software Engineering & UML', 'Data Structures & Algorithms', 'Data Analysis', 'Software Testing'] },
];
export const experience = {
  role: 'Digital Technology Support Intern — Plant Team',
  company: 'International Flavors & Fragrances (IFF)',
  dates: 'March 2026 — Present',
  details: [
    'Provide technical support and hardware/software diagnostics for ~200 plant users, tracking and resolving incidents through ServiceNow.',
    'Install, configure, and maintain enterprise operating systems and plant workstations.',
    'Manage and maintain server racks and network switches alongside IT equipment lifecycle and inventory tracking.',
    'Maintain operational reporting, asset records, and technical tracking using Excel and OneDrive Lists.',
  ],
};
export const education = {
  degree: 'Software Engineering', school: 'Universidad Argentina de la Empresa (UADE)',
  dates: 'Jan 2022 — Dec 2027 (Expected)', status: '36/49 courses completed (74%).',
  completedCourses: 36, totalCourses: 49, completionPercent: 74,
  description: 'Focus on software development, system architecture, operating systems, algorithms, networking, and information security foundations.',
};
export type ProjectMedia =
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'video'; src: string; poster: string; alt: string };
export type ProjectArchitecture = {
  nodes: { layer: string; title: string; detail: string }[];
  connections: string[];
  note: string;
};
export type ProjectId =
  | 'homelab'
  | 'numerical-modeling-simulation-lab'
  | 'app-statistics'
  | 'app-claw'
  | 'cultureclub';
export type Project = { id: ProjectId; title: string; year: string; category: string; technologies: string[]; description: string; detail: string; highlights: string[]; code?: string; demo?: string; media?: ProjectMedia; architecture?: ProjectArchitecture };
export const projects: Project[] = [
  {
    id: 'homelab',
    title: 'Self-Hosted Multi-Node Homelab',
    year: '2026 — Ongoing',
    category: 'INFRASTRUCTURE & SYSTEMS',
    technologies: ['Debian', 'FreeBSD', 'Docker', 'PostgreSQL', 'Caddy', 'Pi-hole', 'WireGuard', 'Tailscale', 'OpenZFS'],
    description: 'A solo self-hosted infrastructure running ~20 containerized services on a headless Debian 13 server, designed for privacy, reliability, and multi-node expansion.',
    detail: 'Runs Docker Compose stacks with persistent bind mounts for Forgejo, Vaultwarden, Nextcloud, Immich (PostgreSQL with vector extensions and Valkey/Redis), Homepage, and Uptime Kuma, fronted by Pi-hole + Unbound recursive DNS, Caddy local HTTPS/TLS, and WireGuard/Tailscale VPN access without exposing public ports. Actively expanding with a dedicated FreeBSD 15.1 OpenZFS NAS node (LZ4 compression, snapshots, NFSv4/SMB) and a planned high-availability network/monitoring node.',
    highlights: [
      'Solo headless Debian 13 server running ~20 Docker Compose services',
      'Pi-hole + Unbound recursive DNS & Caddy automatic internal HTTPS/TLS',
      'Zero-exposed-port remote access via WireGuard & Tailscale (CGNAT traversal)',
      'Expanding to FreeBSD 15.1 OpenZFS NAS (NFSv4/SMB) & cross-node backups',
    ],
    architecture: {
      nodes: [
        { layer: 'Access & Edge', title: 'WireGuard, Tailscale & Caddy', detail: 'Zero-port VPN, Pi-hole/Unbound DNS & local TLS' },
        { layer: 'App Node (Active)', title: 'Debian 13 · Docker Compose', detail: '~20 containers: Immich, Forgejo, Vaultwarden, Nextcloud, Uptime Kuma' },
        { layer: 'Storage Node (Expanding)', title: 'FreeBSD 15.1 · OpenZFS', detail: 'Dedicated ZFS NAS pool (LZ4, snapshots) over NFSv4 & SMB' },
      ],
      connections: ['Encrypted VPN & HTTPS routing', 'NFSv4 mounts & nightly backups'],
      note: 'Node 2 (Debian 13) runs all active containerized services; Node 1 (FreeBSD 15.1 OpenZFS NAS) and a planned Node 3 (dedicated DNS/VPN/monitoring) complete the 3-node architecture.',
    },
  },
  { id: 'numerical-modeling-simulation-lab', code: 'https://github.com/ConfusedRebel/laboratorio_modelado_simulacion', title: 'Numerical Modeling & Simulation Lab', year: '2026', category: 'NUMERICAL COMPUTING', technologies: ['Python', 'Streamlit', 'NumPy', 'SymPy', 'Pandas', 'Plotly', 'Pytest'], description: 'A solo educational application for exploring numerical methods, including root finding, interpolation, differentiation, and integration.', detail: 'Focused on calculation accuracy and a readable interface usable in real-world scenarios, built with a modular core/methods architecture, safe SymPy expression parsing without eval(), interactive Plotly charts, 11 pytest test modules, and GitHub Actions CI.', highlights: ['Solo project focused on numerical accuracy & usability', 'Modular architecture & safe SymPy parsing without eval()', '11 pytest modules & GitHub Actions CI', 'Interactive Plotly visualizations'], media: { kind: 'video', src: 'projects/numerical-modeling-simulation-lab/workflow.mp4', poster: 'projects/numerical-modeling-simulation-lab/poster.webp', alt: 'Newton–Raphson example: input, computed root, and successive tangent views' } },
  { id: 'app-statistics', code: 'https://github.com/ConfusedRebel/App-Statistics', title: 'App Statistics', year: '2026', category: 'STATISTICAL ANALYSIS', technologies: ['Python', 'NumPy', 'SciPy', 'Textual', 'REST APIs'], description: 'A solo applied statistics application covering estimation, confidence intervals, sample-size calculations, and hypothesis testing.', detail: 'Designed to translate core statistical concepts into practical day-to-day workflows, pairing a Textual terminal interface with a local stdlib HTTP JSON API bound to 127.0.0.1 with request payload bounds and unittest API/async TUI coverage.', highlights: ['Solo project translating core statistics into practical workflows', 'Textual terminal user interface', 'Bounded local HTTP JSON API (127.0.0.1)', 'unittest API & async TUI coverage'], media: { kind: 'video', src: 'projects/app-statistics/workflow.mp4', poster: 'projects/app-statistics/poster.webp', alt: 'App Statistics recalculating a confidence interval in its terminal interface' } },
  { id: 'app-claw', code: 'https://github.com/ConfusedRebel/torneos-app', title: 'App Claw', year: '2025', category: 'MOBILE DEVELOPMENT', technologies: ['TypeScript', 'React Native', 'Supabase'], description: 'A solo TypeScript and React Native mobile application for organizing padel and tennis tournaments.', detail: 'Built with a focus on user personalization alongside authentication flows, validated forms, player and team management, and match tracking directly against Supabase.', highlights: ['Solo TypeScript & React Native app', 'User personalization & tournament workflows', 'Authentication & form validation', 'Direct Supabase & PostgreSQL integration'], architecture: { nodes: [
    { layer: 'Frontend', title: 'Expo / React Native', detail: 'Screens and tournament providers' },
    { layer: 'Backend service', title: 'Supabase', detail: 'Authentication and table API' },
    { layer: 'Database', title: 'PostgreSQL', detail: 'Tournaments, teams, and matches' },
  ], connections: ['Supabase client requests', 'Reads and writes'], note: 'The mobile app calls Supabase directly; the linked source has no separate application server.' } },
  { id: 'cultureclub', code: 'https://github.com/ConfusedRebel/CultureClub', title: 'CultureClub', year: '2024–2025', category: 'UNIVERSITY PROJECT', technologies: ['Java', 'Spring Boot', 'MySQL', 'REST APIs', 'Postman'], description: 'A team university backend project implementing a layered REST API and relational database schema.', detail: 'My first backend engineering project, built with Java 17 and Spring Boot over a MySQL cclub schema, accompanied by a PlantUML class diagram and Postman API test collection.', highlights: ['Team university project (first backend API)', 'Layered Spring Boot REST API', 'MySQL relational schema (JPA)', 'Postman collection & PlantUML diagram'], architecture: { nodes: [
    { layer: 'Client', title: 'Frontend', detail: 'Source not in linked repository' },
    { layer: 'Backend', title: 'Spring Boot REST API', detail: 'Controllers → services → JPA' },
    { layer: 'Database', title: 'MySQL', detail: 'cclub schema' },
  ], connections: ['HTTP requests and responses', 'JPA queries'], note: 'The linked repository verifies the backend API and MySQL database schema; the frontend source is not included.' } },
];
export const resumes = [
  { language: 'English', lang: 'en', path: 'resume/Francisco-Bottazzini-Resume-EN.pdf' },
  { language: 'Español', lang: 'es', path: 'resume/Francisco-Bottazzini-CV-ES.pdf' },
];
