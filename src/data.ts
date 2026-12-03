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
  { id: 'skills', label: 'Skills', region: 'Mendoza' },
  { id: 'projects', label: 'Projects', region: 'Punta Pirámide' },
  { id: 'experience', label: 'Experience', region: 'La Pampa' },
  { id: 'contact', label: 'Contact', region: 'El Chaltén' },
];
export const skills = [
  { title: 'Languages & Frameworks', items: ['C', 'Rust', 'Java', 'Spring Boot', 'Python', 'NumPy', 'Pandas', 'JavaScript', 'React', 'TypeScript', 'React Native'] },
  { title: 'Databases & Cache', items: ['SQL', 'PostgreSQL', 'MySQL', 'NoSQL', 'MongoDB', 'Redis'] },
  { title: 'Operating Systems', items: ['Linux', 'Debian', 'Arch Linux', 'FreeBSD', 'Windows'] },
  { title: 'Containers & Runtime', items: ['Docker', 'BSD Jails', 'systemd', 'Virtualization'] },
  { title: 'Dev, API & IT Tooling', items: ['Git', 'GitHub', 'Postman', 'REST APIs', 'NAS', 'Network Switches', 'ServiceNow'] },
  { title: 'Technical Foundations', items: ['System Architecture', 'Software Engineering & UML', 'Data Structures & Algorithms', 'Networking Fundamentals', 'Information Security Fundamentals', 'Data Analysis', 'Software Testing'] },
];
export type SkillRole = 'all' | 'systems' | 'backend' | 'fullstack' | 'data';
export type SkillRoleTag = Exclude<SkillRole, 'all'>;
export type SkillLeaf = {
  name: string;
  roles: SkillRoleTag[];
  isConcept?: boolean;
  children?: SkillLeaf[];
};
export type SkillSubBranch = {
  id: string;
  label: string;
  items: SkillLeaf[];
};
export type SkillTreeBranch = {
  id: 'languages' | 'databases' | 'os' | 'containers' | 'tooling';
  title: string;
  icon: string;
  accent: 'primary' | 'tertiary';
  groups: SkillSubBranch[];
};
export const skillTree: SkillTreeBranch[] = [
  {
    id: 'languages',
    title: 'Languages & Frameworks',
    icon: 'code',
    accent: 'primary',
    groups: [
      {
        id: 'systems-lang',
        label: 'Systems & Low-Level',
        items: [
          { name: 'C', roles: ['systems'] },
          { name: 'Rust', roles: ['systems', 'backend'] },
        ],
      },
      {
        id: 'backend-lang',
        label: 'Backend & Data',
        items: [
          {
            name: 'Java',
            roles: ['backend', 'fullstack'],
            children: [
              { name: 'Spring Boot', roles: ['backend', 'fullstack'] },
            ],
          },
          {
            name: 'Python',
            roles: ['data', 'backend', 'systems'],
            children: [
              { name: 'NumPy', roles: ['data'] },
              { name: 'Pandas', roles: ['data'] },
            ],
          },
        ],
      },
      {
        id: 'web-lang',
        label: 'Web & Mobile',
        items: [
          {
            name: 'JavaScript',
            roles: ['fullstack'],
            children: [
              { name: 'React', roles: ['fullstack'] },
            ],
          },
          {
            name: 'TypeScript',
            roles: ['fullstack', 'backend'],
            children: [
              { name: 'React Native', roles: ['fullstack'] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'databases',
    title: 'Databases & Cache',
    icon: 'database',
    accent: 'tertiary',
    groups: [
      {
        id: 'relational',
        label: 'SQL',
        items: [
          {
            name: 'SQL',
            roles: ['backend', 'fullstack', 'data'],
            children: [
              { name: 'PostgreSQL', roles: ['backend', 'fullstack', 'systems', 'data'] },
              { name: 'MySQL', roles: ['backend', 'fullstack'] },
            ],
          },
        ],
      },
      {
        id: 'nosql-cache',
        label: 'NoSQL',
        items: [
          {
            name: 'NoSQL',
            roles: ['backend', 'fullstack', 'systems'],
            children: [
              { name: 'MongoDB', roles: ['backend', 'fullstack'] },
              { name: 'Redis', roles: ['backend', 'systems'] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'os',
    title: 'Operating Systems',
    icon: 'terminal',
    accent: 'primary',
    groups: [
      {
        id: 'os',
        label: 'Operating Systems',
        items: [
          {
            name: 'Linux',
            roles: ['systems', 'backend'],
            children: [
              { name: 'Debian', roles: ['systems', 'backend'] },
              { name: 'Arch Linux', roles: ['systems'] },
            ],
          },
          { name: 'FreeBSD', roles: ['systems'] },
          { name: 'Windows', roles: ['systems'] },
        ],
      },
    ],
  },
  {
    id: 'containers',
    title: 'Containers & Runtime',
    icon: 'dns',
    accent: 'tertiary',
    groups: [
      {
        id: 'containers',
        label: 'Containers & Runtime',
        items: [
          { name: 'Docker', roles: ['systems', 'backend', 'fullstack'] },
          { name: 'BSD Jails', roles: ['systems'] },
          { name: 'systemd', roles: ['systems'] },
          { name: 'Virtualization', roles: ['systems'] },
        ],
      },
    ],
  },
  {
    id: 'tooling',
    title: 'Dev, API & IT Tooling',
    icon: 'build',
    accent: 'primary',
    groups: [
      {
        id: 'workflow',
        label: 'Workflow & API Tooling',
        items: [
          { name: 'Git', roles: ['systems', 'backend', 'fullstack', 'data'] },
          { name: 'GitHub', roles: ['systems', 'backend', 'fullstack', 'data'] },
          { name: 'Postman', roles: ['backend', 'fullstack'] },
          { name: 'REST APIs', roles: ['backend', 'fullstack', 'data'] },
        ],
      },
      {
        id: 'infra-ops',
        label: 'Storage, Networking & IT Ops',
        items: [
          { name: 'NAS', roles: ['systems'] },
          { name: 'Network Switches', roles: ['systems'] },
          { name: 'ServiceNow', roles: ['systems'] },
        ],
      },
    ],
  },
];
export const portfolioTechnologies = ['TypeScript', 'React', 'JavaScript', 'Python', 'Git', 'GitHub'] as const;
export const technicalFoundations: SkillLeaf[] = [
  { name: 'System Architecture', roles: ['systems', 'backend', 'fullstack'], isConcept: true },
  { name: 'Software Engineering & UML', roles: ['backend', 'fullstack'], isConcept: true },
  { name: 'Data Structures & Algorithms', roles: ['backend', 'fullstack', 'data', 'systems'], isConcept: true },
  { name: 'Networking Fundamentals', roles: ['systems', 'backend'], isConcept: true },
  { name: 'Information Security Fundamentals', roles: ['systems', 'backend'], isConcept: true },
  { name: 'Data Analysis', roles: ['data'], isConcept: true },
  { name: 'Software Testing', roles: ['backend', 'fullstack', 'systems', 'data'], isConcept: true },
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
  | 'windowcmd'
  | 'arch-settings'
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
    detail: 'Runs Docker Compose stacks with persistent bind mounts for Forgejo, Vaultwarden, Nextcloud, Immich (PostgreSQL with vector extensions and Valkey/Redis), Homepage, and Uptime Kuma, fronted by Pi-hole + Unbound recursive DNS, Caddy local HTTPS/TLS, and WireGuard/Tailscale VPN access with zero exposed ports. To avoid a single-host bottleneck and simplify backups, compute stays on Debian 13 while storage moves to a dedicated FreeBSD 15.1 OpenZFS NAS (LZ4 compression, ZFS snapshots, NFSv4/SMB) for copy-on-write rollbacks and straightforward host rebuilds, with a third dedicated DNS/VPN/monitoring node planned.',
    highlights: [
      'Solo headless Debian 13 compute node running ~20 Docker Compose services',
      'Separating compute from storage via a FreeBSD 15.1 OpenZFS NAS (LZ4, snapshots, NFSv4/SMB) for clean rollbacks and rebuilds',
      'Pi-hole + Unbound recursive DNS & Caddy automatic internal HTTPS/TLS',
      'Zero-exposed-port remote access via WireGuard & Tailscale (CGNAT traversal)',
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
  {
    id: 'windowcmd',
    code: 'https://github.com/ConfusedRebel/Ressist',
    title: 'windowcmd',
    year: '2026',
    category: 'LINUX SYSTEMS & DESKTOP',
    technologies: ['C', 'GTK4', 'Wayland', 'Hyprland', 'systemd'],
    description: 'A lightweight native C command palette daemon for Hyprland, built with GTK4 and Wayland layer-shell.',
    detail: 'Stays resident in the background via a systemd user service and captures the active Hyprland window before opening, so window actions reliably target the original window after the palette takes keyboard focus. Pairs instant fuzzy search and application-aware persistent history with cached PATH suggestions, custom shell commands, Hyprland Lua dispatcher IPC, and C/shell test suites.',
    highlights: [
      'Native C daemon with GTK4 & gtk4-layer-shell Wayland UI',
      'Captures active Hyprland window before focus shift and auto-closes if it disappears',
      'Fuzzy search, cached PATH lookup, custom commands & app-aware persistent history',
      'systemd user service, Makefile install/update workflow & C/shell test suites',
    ],
    architecture: {
      nodes: [
        { layer: 'Control & IPC', title: 'windowcmd CLI & hyprctl', detail: 'Captures focused window metadata before toggling the palette' },
        { layer: 'Resident Daemon', title: 'C · GTK4 & Layer-Shell', detail: 'Fuzzy ranking, PATH cache, custom commands & persistent history' },
        { layer: 'Compositor Target', title: 'Hyprland Lua Dispatcher', detail: 'Executes window, workspace, and monitor actions against target address' },
      ],
      connections: ['Control command & active window JSON', 'Targeted Hyprland IPC dispatch'],
      note: 'Runs as a persistent background process or systemd user service; all window actions target the window captured before the palette opened.',
    },
  },
  {
    id: 'arch-settings',
    code: 'https://github.com/ConfusedRebel/CustomArch',
    title: 'Arch Settings',
    year: '2026',
    category: 'LINUX SYSTEMS & STATIC ANALYSIS',
    technologies: ['Rust', 'GTK4', 'Arch Linux', 'Hyprland', 'Lua', 'Tree-sitter'],
    description: 'A native Rust, GTK4, and Libadwaita read-only configuration inspector and diagnostic CLI for Arch Linux and Hyprland.',
    detail: 'Separates a headless Rust core crate (XDG discovery, Arch package/process probes, Hyprland IPC checks, and Tree-sitter Lua static parsing) from the GTK4/Libadwaita desktop UI so core tests run without a display. Designed with strict safety boundaries: runs offline, never evaluates Lua or modifies config files, rejects symlinked XDG roots, and ships with a deterministic Arch PKGBUILD recipe.',
    highlights: [
      'Separated Rust core crate & GTK4/Libadwaita desktop app with JSON diagnostic CLI',
      'Offline static Lua parsing with Tree-sitter (zero script execution or config writes)',
      'Bounded XDG config discovery, Arch package/process probes & Hyprland IPC inspection',
      'Reproducible --locked Cargo builds, fixture smoke tests & Arch PKGBUILD packaging',
    ],
    architecture: {
      nodes: [
        { layer: 'Desktop & CLI', title: 'GTK4 / Libadwaita & CLI', detail: 'Adaptive read-only UI, async refresh, and JSON inspection output' },
        { layer: 'Headless Core', title: 'Rust Core Crate', detail: 'Bounded XDG discovery, Tree-sitter Lua parser, and UID-scoped probes' },
        { layer: 'Host Environment', title: 'Arch Linux & Hyprland', detail: 'Config trees (Hyprland, Waybar, SwayNC), pacman metadata, and IPC' },
      ],
      connections: ['Worker-to-main-thread snapshots', 'Read-only offline inspection'],
      note: 'Currently read-only by design: never executes Lua, runs privileged operations, or writes to user configuration files.',
    },
  },
  { id: 'numerical-modeling-simulation-lab', code: 'https://github.com/ConfusedRebel/laboratorio_modelado_simulacion', title: 'Numerical Modeling & Simulation Lab', year: '2026', category: 'NUMERICAL COMPUTING', technologies: ['Python', 'Streamlit', 'NumPy', 'SymPy', 'Pandas', 'Plotly', 'Pytest'], description: 'A solo educational application for exploring numerical methods, including root finding, interpolation, differentiation, and integration.', detail: 'Focused on calculation accuracy and a readable interface usable in real-world scenarios, built with a modular core/methods architecture, safe SymPy expression parsing without eval(), interactive Plotly charts, 11 pytest test modules, and GitHub Actions CI.', highlights: ['Solo project focused on numerical accuracy & usability', 'Modular architecture & safe SymPy parsing without eval()', '11 pytest modules & GitHub Actions CI', 'Interactive Plotly visualizations'], media: { kind: 'video', src: 'projects/numerical-modeling-simulation-lab/workflow.mp4', poster: 'projects/numerical-modeling-simulation-lab/poster.webp', alt: 'Numerical Modeling & Simulation Lab overview: root finding, method comparison charts, Monte Carlo simulation, ODEs, and exercise console' } },
  { id: 'app-statistics', code: 'https://github.com/ConfusedRebel/App-Statistics', title: 'App Statistics', year: '2026', category: 'STATISTICAL ANALYSIS', technologies: ['Python', 'NumPy', 'SciPy', 'Textual', 'REST APIs'], description: 'A solo applied statistics application covering estimation, confidence intervals, sample-size calculations, and hypothesis testing.', detail: 'Designed to translate core statistical concepts into practical day-to-day workflows, pairing a Textual terminal interface with a local stdlib HTTP JSON API bound to 127.0.0.1 with request payload bounds and unittest API/async TUI coverage.', highlights: ['Solo project translating core statistics into practical workflows', 'Textual terminal user interface', 'Bounded local HTTP JSON API (127.0.0.1)', 'unittest API & async TUI coverage'], media: { kind: 'video', src: 'projects/app-statistics/workflow.mp4', poster: 'projects/app-statistics/poster.webp', alt: 'App Statistics Textual terminal interface demo: confidence intervals, sample-size calculation, critical limits, and distribution plots' } },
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
