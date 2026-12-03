import { profile, projects, skills, skillTree, technicalFoundations, experience, education, sections, type ProjectArchitecture, type ProjectId, type SkillLeaf, type SkillTreeBranch } from './data.ts';
export type Language = 'en' | 'es';
export function resolveLanguage(value: string | null, browserLanguage?: string | null): Language {
  if (value === 'es' || value === 'en') return value;
  if (value === null && browserLanguage?.toLowerCase().startsWith('es')) return 'es';
  return 'en';
}

type SpanishProjectOverride = {
  title: string;
  year?: string;
  category: string;
  description: string;
  detail: string;
  highlights: string[];
  mediaAlt?: string;
  architecture?: ProjectArchitecture;
};

const esProjectOverrides: Record<ProjectId, SpanishProjectOverride> = {
  homelab: {
    title: 'Homelab Multinodo Self-Hosted',
    year: '2026 — En curso',
    category: 'INFRAESTRUCTURA Y SISTEMAS',
    description: 'Infraestructura personal self-hosted con ~20 servicios en contenedores sobre un servidor Debian 13 headless, diseñada para privacidad, confiabilidad y expansión multinodo.',
    detail: 'Ejecuta stacks de Docker Compose con volúmenes persistentes para Forgejo, Vaultwarden, Nextcloud, Immich (PostgreSQL con extensiones vectoriales y Valkey/Redis), Homepage y Uptime Kuma, detrás de DNS recursivo Pi-hole + Unbound, HTTPS/TLS local con Caddy y acceso VPN por WireGuard/Tailscale sin puertos públicos expuestos. Para evitar un punto único de falla y simplificar backups, separa el cómputo en Debian 13 del almacenamiento en un NAS dedicado FreeBSD 15.1 con OpenZFS (compresión LZ4, snapshots ZFS, NFSv4/SMB), facilitando rollbacks y reconstrucciones del host, con un tercer nodo dedicado para DNS/VPN/monitoreo planificado.',
    highlights: [
      'Nodo de cómputo Debian 13 headless con ~20 servicios Docker Compose',
      'Separación de cómputo y almacenamiento con NAS FreeBSD 15.1 OpenZFS (LZ4, snapshots, NFSv4/SMB) para rollbacks y reconstrucciones simples',
      'DNS recursivo Pi-hole + Unbound y HTTPS/TLS interno con Caddy',
      'Acceso remoto sin puertos expuestos vía WireGuard y Tailscale (CGNAT)',
    ],
    architecture: {
      nodes: [
        { layer: 'Acceso y borde', title: 'WireGuard, Tailscale y Caddy', detail: 'VPN sin puertos expuestos, DNS Pi-hole/Unbound y TLS local' },
        { layer: 'Nodo de apps (Activo)', title: 'Debian 13 · Docker Compose', detail: '~20 contenedores: Immich, Forgejo, Vaultwarden, Nextcloud, Uptime Kuma' },
        { layer: 'Nodo de almacenamiento (En expansión)', title: 'FreeBSD 15.1 · OpenZFS', detail: 'Pool NAS ZFS dedicado (LZ4, snapshots) vía NFSv4 y SMB' },
      ],
      connections: ['VPN cifrada y enrutamiento HTTPS', 'Montajes NFSv4 y backups nocturnos'],
      note: 'El Nodo 2 (Debian 13) ejecuta todos los servicios activos en contenedores; el Nodo 1 (NAS FreeBSD 15.1 con OpenZFS) y un Nodo 3 planificado (DNS/VPN/monitoreo dedicado) completan la arquitectura de 3 nodos.',
    },
  },
  windowcmd: {
    title: 'windowcmd',
    category: 'SISTEMAS LINUX Y ESCRITORIO',
    description: 'Paleta de comandos nativa en C para Hyprland, construida con GTK4 y Wayland layer-shell.',
    detail: 'Permanece residente en segundo plano mediante un servicio de usuario systemd y captura la ventana activa de Hyprland antes de abrirse, asegurando que cada acción apunte a la ventana original aun cuando la paleta toma el foco del teclado. Combina búsqueda difusa instantánea e historial persistente sensible a la aplicación con sugerencias cacheadas del PATH, comandos personalizados, IPC con el dispatcher Lua de Hyprland y pruebas en C y shell.',
    highlights: [
      'Daemon nativo en C con interfaz GTK4 y gtk4-layer-shell sobre Wayland',
      'Captura la ventana activa de Hyprland antes del cambio de foco y se cierra si desaparece',
      'Búsqueda difusa, caché de PATH, comandos personalizados e historial persistente',
      'Servicio de usuario systemd, Makefile de instalación y suites de prueba en C y shell',
    ],
    architecture: {
      nodes: [
        { layer: 'Control e IPC', title: 'CLI windowcmd y hyprctl', detail: 'Captura metadatos de la ventana enfocada antes de abrir la paleta' },
        { layer: 'Daemon residente', title: 'C · GTK4 y Layer-Shell', detail: 'Ranking difuso, caché de PATH, comandos propios e historial persistente' },
        { layer: 'Compositor', title: 'Dispatcher Lua de Hyprland', detail: 'Ejecuta acciones de ventana, escritorio y monitor sobre la dirección capturada' },
      ],
      connections: ['Comando de control y JSON de ventana activa', 'Despacho IPC dirigido a Hyprland'],
      note: 'Se ejecuta como proceso residente o servicio de usuario systemd; todas las acciones de ventana actúan sobre la ventana capturada antes de mostrar la paleta.',
    },
  },
  'arch-settings': {
    title: 'Arch Settings',
    category: 'SISTEMAS LINUX Y ANÁLISIS ESTÁTICO',
    description: 'Inspector de configuración de solo lectura y CLI de diagnóstico en Rust, GTK4 y Libadwaita para Arch Linux y Hyprland.',
    detail: 'Separa un crate core headless en Rust (descubrimiento XDG, sondas de paquetes/procesos de Arch, consultas IPC de Hyprland y análisis estático de Lua con Tree-sitter) de la interfaz GTK4/Libadwaita para ejecutar pruebas sin entorno gráfico. Diseñado con límites de seguridad estrictos: funciona offline, no evalúa código Lua ni escribe archivos de configuración, rechaza raíces XDG con enlaces simbólicos e incluye empaquetado PKGBUILD para Arch.',
    highlights: [
      'Crate core en Rust separado de la app GTK4/Libadwaita y CLI JSON de diagnóstico',
      'Análisis estático offline de Lua con Tree-sitter (sin ejecución ni escrituras)',
      'Descubrimiento XDG acotado, sondas de paquetes/procesos Arch e inspección IPC',
      'Compilación reproducible --locked, pruebas con fixtures y receta PKGBUILD',
    ],
    architecture: {
      nodes: [
        { layer: 'Escritorio y CLI', title: 'GTK4 / Libadwaita y CLI', detail: 'Interfaz adaptable de solo lectura, recarga asíncrona y salida JSON' },
        { layer: 'Núcleo headless', title: 'Crate Core en Rust', detail: 'Descubrimiento XDG acotado, parser Lua Tree-sitter y sondas por UID' },
        { layer: 'Sistema anfitrión', title: 'Arch Linux y Hyprland', detail: 'Árboles de configuración (Hyprland, Waybar, SwayNC), pacman e IPC' },
      ],
      connections: ['Snapshots desde hilo worker a UI', 'Inspección offline de solo lectura'],
      note: 'Actualmente de solo lectura por diseño: nunca ejecuta Lua, realiza operaciones privilegiadas ni modifica archivos de configuración.',
    },
  },
  'numerical-modeling-simulation-lab': {
    title: 'Laboratorio de Modelado y Simulación',
    category: 'CÁLCULO NUMÉRICO',
    description: 'Aplicación educativa individual para explorar métodos numéricos: búsqueda de raíces, interpolación, derivación e integración.',
    detail: 'Enfocada en la precisión de cálculo y en una interfaz clara y usable en escenarios reales, construida con arquitectura modular, análisis seguro de expresiones con SymPy sin eval(), gráficos interactivos en Plotly, 11 módulos pytest y CI con GitHub Actions.',
    highlights: [
      'Proyecto individual enfocado en precisión numérica y usabilidad',
      'Arquitectura modular y análisis seguro con SymPy sin eval()',
      '11 módulos pytest y CI en GitHub Actions',
      'Visualizaciones interactivas con Plotly',
    ],
    mediaAlt: 'Recorrido del Laboratorio de Modelado y Simulación: búsqueda de raíces, gráficos de comparación, simulación Monte Carlo, EDO y consola de ejercicios',
  },
  'app-statistics': {
    title: 'App Statistics',
    category: 'ANÁLISIS ESTADÍSTICO',
    description: 'Aplicación individual de estadística aplicada para estimación, intervalos de confianza, cálculo del tamaño de muestra y pruebas de hipótesis.',
    detail: 'Diseñada para trasladar conceptos estadísticos clave a flujos de uso práctico, combinando una interfaz de terminal Textual con una API HTTP JSON local en Python acotada en 127.0.0.1 y pruebas unittest de API y TUI asíncrona.',
    highlights: [
      'Proyecto individual orientado a flujos estadísticos prácticos',
      'Interfaz de terminal Textual',
      'API HTTP JSON local acotada (127.0.0.1)',
      'Pruebas unittest de API y TUI asíncrona',
    ],
    mediaAlt: 'Demo de App Statistics en interfaz de terminal Textual: intervalos de confianza, tamaño de muestra, límites críticos y gráficos de distribución',
  },
  'app-claw': {
    title: 'App Claw',
    category: 'DESARROLLO MÓVIL',
    description: 'Aplicación móvil individual en TypeScript y React Native para organizar torneos de pádel y tenis.',
    detail: 'Desarrollada con foco en la personalización para usuarios, junto con flujos de autenticación, formularios validados, gestión de jugadores y equipos y seguimiento de partidos directamente contra Supabase.',
    highlights: [
      'App individual en TypeScript y React Native',
      'Personalización para usuarios y gestión de torneos',
      'Autenticación y validación de formularios',
      'Integración directa con Supabase y PostgreSQL',
    ],
    architecture: {
      nodes: [
        { layer: 'Frontend', title: 'Expo / React Native', detail: 'Pantallas y proveedores de torneos' },
        { layer: 'Servicio backend', title: 'Supabase', detail: 'Autenticación y API de tablas' },
        { layer: 'Base de datos', title: 'PostgreSQL', detail: 'Torneos, equipos y partidos' },
      ],
      connections: ['Solicitudes del cliente Supabase', 'Lecturas y escrituras'],
      note: 'La aplicación móvil llama directamente a Supabase; el código enlazado no incluye un servidor de aplicación separado.',
    },
  },
  cultureclub: {
    title: 'CultureClub',
    category: 'PROYECTO UNIVERSITARIO',
    description: 'Proyecto universitario grupal de backend que implementa una API REST en capas y un esquema relacional.',
    detail: 'Mi primer proyecto de ingeniería backend, desarrollado en equipo con Java 17 y Spring Boot sobre el esquema cclub de MySQL, acompañado por un diagrama de clases PlantUML y colección de pruebas en Postman.',
    highlights: [
      'Proyecto universitario grupal (primer backend API)',
      'API REST en capas con Spring Boot',
      'Esquema relacional MySQL (JPA)',
      'Colección Postman y diagrama PlantUML',
    ],
    architecture: {
      nodes: [
        { layer: 'Cliente', title: 'Frontend', detail: 'Código no incluido en el repositorio enlazado' },
        { layer: 'Backend', title: 'API REST de Spring Boot', detail: 'Controladores → servicios → JPA' },
        { layer: 'Base de datos', title: 'MySQL', detail: 'Esquema cclub' },
      ],
      connections: ['Solicitudes y respuestas HTTP', 'Consultas JPA'],
      note: 'El repositorio enlazado verifica la API backend y el esquema de base de datos MySQL; el código del frontend no está incluido.',
    },
  },
};

const enSummariesById: Record<ProjectId, string> = {
  homelab: 'A solo Debian 13 compute node running ~20 Docker Compose services behind local recursive DNS, Caddy TLS, and zero-port WireGuard/Tailscale VPN. Separates app workloads from a dedicated FreeBSD 15.1 OpenZFS NAS for snapshot-backed backups and clean host rebuilds.',
  windowcmd: 'A lightweight native C command palette daemon for Hyprland built with GTK4, Wayland layer-shell, and a systemd user service. Captures the focused window before opening and combines fuzzy search, app-aware history, custom commands, and C/shell test suites.',
  'arch-settings': 'A native Rust, GTK4, and Libadwaita read-only configuration inspector and diagnostic CLI for Arch Linux and Hyprland. Parses Lua declarations offline with Tree-sitter inside a headless core crate with strict safety boundaries and Arch PKGBUILD packaging.',
  'numerical-modeling-simulation-lab': 'A solo interactive application for numerical methods built for calculation accuracy and practical usability. Features modular architecture, safe SymPy expression parsing without eval(), and GitHub Actions CI.',
  'app-statistics': 'A solo applied statistics tool translating core estimation, confidence interval, and hypothesis-testing workflows into everyday use. Pairs a Textual terminal interface with a bounded local HTTP JSON API backed by unittest suites.',
  'app-claw': 'A solo TypeScript and React Native mobile app for organizing padel and tennis tournaments with user personalization. Manages players, teams, and matches directly through Supabase.',
  cultureclub: 'A team university backend project implementing a Spring Boot REST API and MySQL database schema. Includes JPA persistence, a PlantUML diagram, and a Postman test collection.',
};

const esSummariesById: Record<ProjectId, string> = {
  homelab: 'Nodo de cómputo Debian 13 con ~20 servicios en Docker Compose detrás de DNS recursivo local, TLS con Caddy y VPN WireGuard/Tailscale sin puertos expuestos. Separa las cargas de aplicación de un NAS dedicado FreeBSD 15.1 con OpenZFS para snapshots, backups y reconstrucciones limpias.',
  windowcmd: 'Paleta de comandos nativa en C para Hyprland construida con GTK4, Wayland layer-shell y un servicio de usuario systemd. Captura la ventana enfocada antes de abrirse y combina búsqueda difusa, historial por aplicación, comandos personalizados y pruebas en C y shell.',
  'arch-settings': 'Inspector de configuración de solo lectura y CLI de diagnóstico en Rust, GTK4 y Libadwaita para Arch Linux y Hyprland. Analiza declaraciones Lua offline con Tree-sitter en un crate core headless con límites de seguridad estrictos y empaquetado PKGBUILD.',
  'numerical-modeling-simulation-lab': 'Aplicación individual interactiva de métodos numéricos enfocada en precisión de cálculo y usabilidad real. Incluye arquitectura modular, análisis seguro con SymPy sin eval() y CI en GitHub Actions.',
  'app-statistics': 'Herramienta individual de estadística aplicada que traduce estimación, intervalos de confianza y pruebas de hipótesis a flujos prácticos. Combina una interfaz de terminal Textual con una API HTTP JSON local acotada y probada con unittest.',
  'app-claw': 'Aplicación móvil individual en TypeScript y React Native para organizar torneos de pádel y tenis con personalización para usuarios. Gestiona jugadores, equipos y partidos directamente con Supabase.',
  cultureclub: 'Proyecto universitario grupal de backend que implementa una API REST en Spring Boot y un esquema relacional en MySQL. Incluye persistencia JPA, diagrama PlantUML y colección de pruebas en Postman.',
};

const esSkillBranchTitles: Record<SkillTreeBranch['id'], string> = {
  languages: 'Lenguajes y frameworks',
  databases: 'Bases de datos y caché',
  os: 'Sistemas operativos',
  containers: 'Contenedores y runtime',
  tooling: 'Herramientas y operación',
};

const esSkillGroupLabels: Record<string, string> = {
  'systems-lang': 'Sistemas y bajo nivel',
  'backend-lang': 'Backend y datos',
  'web-lang': 'Web y móvil',
  relational: 'SQL',
  'nosql-cache': 'NoSQL',
  os: 'Sistemas operativos',
  containers: 'Contenedores y runtime',
  workflow: 'Flujo de trabajo y APIs',
  'infra-ops': 'Almacenamiento, redes y operación IT',
};

const esSkillItemNames: Record<string, string> = {
  Virtualization: 'Virtualización',
  'Network Switches': 'Switches de red',
  'System Architecture': 'Arquitectura de sistemas',
  'Networking Fundamentals': 'Fundamentos de redes',
  'Information Security Fundamentals': 'Fundamentos de seguridad informática',
  'Software Engineering & UML': 'Ingeniería de software y UML',
  'Data Structures & Algorithms': 'Estructuras de datos y algoritmos',
  'Data Analysis': 'Análisis de datos',
  'Software Testing': 'Pruebas de software',
};

function translateSkillLeaf(item: SkillLeaf): SkillLeaf {
  return {
    ...item,
    name: esSkillItemNames[item.name] ?? item.name,
    children: item.children?.map(translateSkillLeaf),
  };
}

const esSkillTree: SkillTreeBranch[] = skillTree.map(branch => ({
  ...branch,
  title: esSkillBranchTitles[branch.id],
  groups: branch.groups.map(group => ({
    ...group,
    label: esSkillGroupLabels[group.id] ?? group.label,
    items: group.items.map(translateSkillLeaf),
  })),
}));

const enSkillDescriptions: Record<string, string> = {
  C: 'Low-level systems programming for native Linux daemons and performance-critical utilities.',
  Rust: 'Memory-safe systems programming for offline CLI diagnostics and desktop tools.',
  Java: 'Object-oriented backend development for layered REST services and enterprise coursework.',
  Python: 'Automation, numerical computing, applied statistics, and backend scripting.',
  SQL: 'Relational schema design, joins, indexing, and analytical querying.',
  NoSQL: 'Non-relational document and in-memory key-value data stores.',
  JavaScript: 'Interactive web scripting and client-side application logic.',
  TypeScript: 'Strongly typed web and mobile application development.',
  'Spring Boot': 'Java backend framework for layered REST APIs and JPA data persistence.',
  React: 'Component-driven UI development for responsive web applications.',
  'React Native': 'Cross-platform mobile development with TypeScript and Expo.',
  NumPy: 'Fast vectorized numerical arrays and mathematical computation in Python.',
  Pandas: 'Tabular data wrangling, cleaning, and exploratory analysis.',
  PostgreSQL: 'Primary relational database for containerized services and Supabase backends.',
  MySQL: 'Relational database engine for structured backend schemas and JPA persistence.',
  MongoDB: 'Document-oriented NoSQL storage for flexible JSON data models.',
  Redis: 'In-memory key-value store for caching and low-latency service coordination.',
  Linux: 'Daily driver and server OS for development, scripting, and self-hosted workloads.',
  Debian: 'Stable headless Linux server foundation for multi-container homelab services.',
  'Arch Linux': 'Rolling-release Linux desktop environment with Hyprland and custom PKGBUILDs.',
  FreeBSD: 'UNIX operating system for OpenZFS storage and isolated Jails infrastructure.',
  Windows: 'Enterprise workstation deployment, diagnostics, and plant IT support.',
  Docker: 'Containerized service stacks with Docker Compose and persistent volumes.',
  'BSD Jails': 'Lightweight OS-level service isolation on FreeBSD hosts.',
  systemd: 'Linux service supervision, user daemons, and boot-time unit management.',
  Virtualization: 'Hypervisors and isolated VMs for testing network and server topologies.',
  Git: 'Distributed version control, branching workflows, and history auditing.',
  GitHub: 'Repository hosting, pull requests, and GitHub Actions CI pipelines.',
  Postman: 'REST endpoint inspection, automated collections, and API verification.',
  'REST APIs': 'HTTP resource modeling, JSON contracts, and status-code semantics.',
  NAS: 'Network-attached storage with ZFS snapshots, NFSv4, and SMB file sharing.',
  'Network Switches': 'Physical rack patching, VLAN-aware switching, and plant network upkeep.',
  ServiceNow: 'Enterprise IT incident tracking, hardware diagnostics, and asset workflows.',
  'System Architecture': 'Designing decoupled, maintainable multi-node and layered software systems.',
  'Software Engineering & UML': 'Requirements analysis, class/sequence modeling, and clean software design.',
  'Data Structures & Algorithms': 'Complexity analysis and foundational structures for reliable problem solving.',
  'Networking Fundamentals': 'TCP/IP, DNS, TLS, VPN tunneling, and routing basics across LAN/WAN.',
  'Information Security Fundamentals': 'Least privilege, attack-surface reduction, TLS, and safe-by-default design.',
  'Data Analysis': 'Statistical inference, modeling, and visual exploration of quantitative datasets.',
  'Software Testing': 'Automated unit, API, and integration test suites for verifiable behavior.',
};

const esSkillDescriptions: Record<string, string> = {
  C: 'Programación de sistemas de bajo nivel para daemons nativos en Linux y utilidades rápidas.',
  Rust: 'Programación de sistemas con seguridad de memoria para CLI de diagnóstico y apps de escritorio.',
  Java: 'Desarrollo backend orientado a objetos para APIs REST en capas y proyectos académicos.',
  Python: 'Automatización, cálculo numérico, estadística aplicada y scripting backend.',
  SQL: 'Diseño de esquemas relacionales, consultas analíticas e indexación.',
  NoSQL: 'Bases de datos no relacionales orientadas a documentos y clave-valor en memoria.',
  JavaScript: 'Programación web interactiva y lógica del lado del cliente.',
  TypeScript: 'Desarrollo web y móvil con tipado estático estricto.',
  'Spring Boot': 'Framework backend en Java para APIs REST en capas y persistencia JPA.',
  React: 'Desarrollo de interfaces web basadas en componentes reutilizables.',
  'React Native': 'Desarrollo móvil multiplataforma con TypeScript y Expo.',
  NumPy: 'Cálculo numérico vectorizado y álgebra lineal eficiente en Python.',
  Pandas: 'Manipulación, limpieza y análisis exploratorio de datos tabulares.',
  PostgreSQL: 'Base de datos relacional principal para servicios en contenedores y backends Supabase.',
  MySQL: 'Motor relacional para esquemas estructurados y persistencia JPA.',
  MongoDB: 'Base de datos NoSQL orientada a documentos para modelos de datos flexibles.',
  Redis: 'Almacenamiento en memoria clave-valor para caché y coordinación de baja latencia.',
  Linux: 'Sistema operativo principal para desarrollo, servidores y cargas self-hosted.',
  Debian: 'Base estable para servidor Linux headless con servicios en contenedores.',
  'Arch Linux': 'Entorno Linux rolling-release con Hyprland y empaquetado PKGBUILD.',
  FreeBSD: 'Sistema operativo UNIX para almacenamiento OpenZFS y aislamiento con Jails.',
  Windows: 'Despliegue, diagnóstico y soporte IT de estaciones de trabajo empresariales.',
  Docker: 'Contenedores y stacks con Docker Compose y volúmenes persistentes.',
  'BSD Jails': 'Aislamiento liviano de servicios a nivel de sistema operativo en FreeBSD.',
  systemd: 'Supervisión de servicios Linux, daemons de usuario y unidades del sistema.',
  Virtualización: 'Hipervisores y máquinas virtuales para probar topologías de red y servidores.',
  Git: 'Control de versiones distribuido, ramas y auditoría de historial.',
  GitHub: 'Alojamiento de repositorios, pull requests y pipelines CI con GitHub Actions.',
  Postman: 'Inspección de endpoints REST, colecciones y verificación de APIs.',
  'REST APIs': 'Diseño de recursos HTTP, contratos JSON y semántica de códigos de estado.',
  NAS: 'Almacenamiento en red con snapshots ZFS y recursos compartidos NFSv4/SMB.',
  'Switches de red': 'Cableado en racks, conmutación y mantenimiento de red en planta.',
  ServiceNow: 'Gestión de incidentes IT empresariales, diagnósticos y seguimiento de activos.',
  'Arquitectura de sistemas': 'Diseño de sistemas multinodo y en capas mantenibles y confiables.',
  'Ingeniería de software y UML': 'Análisis de requerimientos, modelado UML y diseño limpio de software.',
  'Estructuras de datos y algoritmos': 'Análisis de complejidad y estructuras fundamentales para resolver problemas.',
  'Fundamentos de redes': 'TCP/IP, DNS, TLS, túneles VPN y enrutamiento en redes locales y remotas.',
  'Fundamentos de seguridad informática': 'Mínimo privilegio, reducción de superficie de ataque, TLS y diseño seguro.',
  'Análisis de datos': 'Inferencia estadística, modelado y exploración visual de datos cuantitativos.',
  'Pruebas de software': 'Suites automatizadas de pruebas unitarias, de API e integración.',
};

const esTechnicalFoundations: SkillLeaf[] = technicalFoundations.map(item => ({
  ...item,
  name: esSkillItemNames[item.name] ?? item.name,
}));

const en = {
  profile, projects, skills, skillTree, technicalFoundations, skillDescriptions: enSkillDescriptions, experience, education, sections,
  ui: {
    skip: 'Skip to content', back: 'CR — Back to introduction', primaryNavigation: 'Primary navigation', mobileNavigation: 'Mobile navigation', sectionNavigation: 'Section progress navigation', language: 'Website language',
    dark: 'Dark mode', light: 'Light mode', switchDark: 'Switch to dark mode', switchLight: 'Switch to light mode',
    eyebrow: 'BACKEND · INFRASTRUCTURE · SYSTEMS', greeting: 'Francisco Bottazzini', based: 'Based in', explore: 'Explore My Projects', contact: 'Get in Touch', contactHeading: 'Contact',
    about: 'About', work: 'Projects', workDescription: 'A selection of projects spanning self-hosted infrastructure, backend APIs, automated testing, and system architecture.',
    skills: 'Skills', skillsDescription: 'Technologies, operating systems, and infrastructure tools applied across self-hosted systems, academic engineering, and plant IT work.',
    skillsSearchPlaceholder: 'Search technologies, tools, or branches (e.g. Docker, Rust, SQL)...',
    skillsSearchLabel: 'Filter technologies',
    skillsClearSearch: 'Clear search',
    skillsRoleFilterLabel: 'Filter technologies by focus area',
    skillsRoleAll: 'All',
    skillsRoleSystems: 'Systems & Infra',
    skillsRoleBackend: 'Backend',
    skillsRoleFullstack: 'Full-Stack',
    skillsRoleData: 'Data',
    skillsResetFilters: 'Reset filters',
    skillsEmptyTitle: 'No matching technologies',
    skillsEmptyBody: 'Try a different keyword or switch back to All.',
    skillsUsedIn: 'Used in projects',
    skillsClearSelection: 'Close selection',
    skillsExpandBranch: 'Expand branch',
    skillsCollapseBranch: 'Collapse branch',
    skillsProjectHint: 'Hover any node for details. Click a marked node to trace its project and connected technologies.',
    skillsGraphCenterLabel: 'This Portfolio',
    skillsGraphLabel: 'Interactive radial map of technologies and projects',
    skillsSelectedProject: 'Highlighted project',
    skillsOtherProjects: 'Other projects',
    skillsViewProject: 'Open project',
    skillsClickToTrace: 'Click to trace project',
    skillsAlsoUses: 'also uses',
    skillsFoundationsTitle: 'Technical Foundations',
    skillsFoundationsSubtitle: 'Core computer science, networking, and engineering principles applied across projects.',
    journey: 'Experience', journeyDescription: 'Plant IT, ServiceNow support, and server rack operations combined with software engineering coursework and hands-on backend development.', current: 'CURRENT',
    contactTitle: 'Thank', contactTogether: 'you.', contactDescription: "I'm open to Infrastructure / Platform Engineering, Full-Stack, and Data Science roles where I can contribute, learn, and build reliable systems.", invite: 'Feel free to reach out.',
    resume: 'Résumé', resumeEnLabel: 'Download Resume (EN)', resumeEsLabel: 'Descargar CV (ES)', built: 'Built with React & TypeScript.',
    close: 'Close', closeProject: 'Close project details', details: 'View details', code: 'View Code', demo: 'Live Demo', architectureTitle: 'How the pieces connect',
    downloadEn: 'Download résumé in English (PDF)', downloadEs: 'Download résumé in Spanish (PDF)',
    copyEmail: 'Copy email', copied: 'Copied', emailCopiedAnnouncement: 'Email address copied to clipboard.', watchDemo: 'Video demo', architecturePreview: 'System architecture',
    featured: 'Featured', openMenu: 'Open navigation menu', closeMenu: 'Close navigation menu',
    profileSnapshot: 'At a glance', currentRoleLabel: 'Current role', educationLabel: 'Education',
    strengthsTitle: 'Core strengths', languagesTitle: 'Languages',
    filterMain: 'Main', filterSystemTools: 'System Tools', filterFullstack: 'Full-Stack', filterData: 'Data Analysis', filterAll: 'All',
    projectFilterLabel: 'Browse projects by category',
    resumePanelTitle: 'Résumés & Profiles', resumePanelSubtitle: 'Download a PDF version or connect directly.',
  },
  summaries: projects.map(project => enSummariesById[project.id]),
  summariesById: enSummariesById,
};

const es: typeof en = {
  profile: { ...profile,
    title: 'Estudiante de Ingeniería Informática · Desarrollo Backend e Infraestructura',
    introduction: 'Desarrollo software backend práctico y administro infraestructura confiable, combinando ingeniería informática con sistemas Linux/BSD, Docker y operación IT empresarial. Abierto a roles de Ingeniería de Infraestructura / Plataformas, Full-Stack y Ciencia de Datos.',
    about: [
      'Soy estudiante de Ingeniería Informática, cursando mi último año.',
      'Mi experiencia combina el soporte IT e infraestructura en planta con APIs backend, bases de datos en contenedores y herramientas de software.',
      'Fuera del trabajo diseño y administro mi propio homelab con Linux y FreeBSD para experimentar con contenedores, redes y almacenamiento.',
      'En cada proyecto y tarea operativa priorizo la claridad, la confiabilidad y sólidos fundamentos de redes y seguridad para construir sistemas mantenibles y verificables.',
    ],
    strengths: ['Pensamiento analítico', 'Resolución de problemas', 'Adaptabilidad', 'Colaboración'],
    languages: [{ name: 'Español', level: 'Nativo' }, { name: 'Inglés', level: 'Fluido (Competencia profesional completa)' }],
  },
  projects: projects.map(project => {
    const override = esProjectOverrides[project.id];
    return {
      ...project,
      title: override.title,
      year: override.year ?? project.year,
      category: override.category,
      description: override.description,
      detail: override.detail,
      highlights: override.highlights,
      media: project.media ? { ...project.media, alt: override.mediaAlt ?? project.media.alt } : undefined,
      architecture: override.architecture ?? project.architecture,
    };
  }),
  skills: skills.map((s, i) => ({
    ...s,
    title: [
      'Lenguajes y frameworks',
      'Bases de datos y caché',
      'Sistemas operativos',
      'Contenedores y runtime',
      'Herramientas y operación',
      'Conocimientos técnicos',
    ][i],
    items: s.items.map(item => esSkillItemNames[item] ?? item),
  })),
  skillTree: esSkillTree,
  technicalFoundations: esTechnicalFoundations,
  skillDescriptions: esSkillDescriptions,
  experience: { ...experience,
    role: 'Pasante de Soporte de Tecnología Digital — Equipo de Planta', dates: 'Marzo de 2026 — Actualidad',
    details: [
      'Soporte técnico y diagnóstico de hardware y software para ~200 usuarios de planta, registrando y resolviendo incidentes mediante ServiceNow.',
      'Instalación, configuración y mantenimiento de sistemas operativos empresariales y puestos de trabajo en planta.',
      'Gestión y mantenimiento de racks de servidores y switches de red junto con el ciclo de vida y control de inventario de equipamiento IT.',
      'Mantenimiento de reportes operativos, registros de activos y seguimiento técnico con Excel y OneDrive Lists.',
    ],
  },
  education: { ...education, degree: 'Ingeniería Informática', dates: 'Ene 2022 — Dic 2027 (estimado)', status: '36/49 materias aprobadas (74%).', description: 'Formación en desarrollo de software, arquitectura de sistemas, sistemas operativos, algoritmos, redes y fundamentos de seguridad informática.' },
  sections: sections.map((s, i) => ({ ...s, label: ['Introducción', 'Sobre mí', 'Tecnologías', 'Proyectos', 'Experiencia', 'Contacto'][i] })),
  ui: {
    skip: 'Saltar al contenido', back: 'CR — Volver al inicio', primaryNavigation: 'Navegación principal', mobileNavigation: 'Navegación móvil', sectionNavigation: 'Progreso por secciones', language: 'Idioma del sitio',
    dark: 'Modo oscuro', light: 'Modo claro', switchDark: 'Cambiar a modo oscuro', switchLight: 'Cambiar a modo claro',
    eyebrow: 'BACKEND · INFRAESTRUCTURA · SISTEMAS', greeting: 'Francisco Bottazzini', based: 'Desde', explore: 'Ver mis proyectos', contact: 'Contactame', contactHeading: 'Contacto',
    about: 'Sobre mí', work: 'Proyectos', workDescription: 'Una selección de proyectos que abarcan infraestructura self-hosted, APIs backend, pruebas automatizadas y arquitectura de sistemas.',
    skills: 'Tecnologías', skillsDescription: 'Tecnologías, sistemas operativos y herramientas de infraestructura aplicadas en sistemas self-hosted, formación académica y soporte IT en planta.',
    skillsSearchPlaceholder: 'Buscar tecnologías, herramientas o ramas (ej. Docker, Rust, SQL)...',
    skillsSearchLabel: 'Filtrar tecnologías',
    skillsClearSearch: 'Limpiar búsqueda',
    skillsRoleFilterLabel: 'Filtrar tecnologías por área de enfoque',
    skillsRoleAll: 'Todas',
    skillsRoleSystems: 'Sistemas e Infra',
    skillsRoleBackend: 'Backend',
    skillsRoleFullstack: 'Full-Stack',
    skillsRoleData: 'Datos',
    skillsResetFilters: 'Restablecer filtros',
    skillsEmptyTitle: 'Sin tecnologías coincidentes',
    skillsEmptyBody: 'Probá otra palabra clave o volvé a la vista Todas.',
    skillsUsedIn: 'Usado en proyectos',
    skillsClearSelection: 'Cerrar selección',
    skillsExpandBranch: 'Expandir rama',
    skillsCollapseBranch: 'Contraer rama',
    skillsProjectHint: 'Pasá el cursor por un nodo para ver su descripción. Tocá un nodo marcado para trazar su proyecto y tecnologías conectadas.',
    skillsGraphCenterLabel: 'Este portfolio',
    skillsGraphLabel: 'Mapa radial interactivo de tecnologías y proyectos',
    skillsSelectedProject: 'Proyecto destacado',
    skillsOtherProjects: 'Otros proyectos',
    skillsViewProject: 'Abrir proyecto',
    skillsClickToTrace: 'Tocá para ver el proyecto',
    skillsAlsoUses: 'también usa',
    skillsFoundationsTitle: 'Conocimientos técnicos',
    skillsFoundationsSubtitle: 'Fundamentos de ingeniería informática, redes y seguridad aplicados en proyectos y operación.',
    journey: 'Experiencia', journeyDescription: 'Operación IT en planta, soporte con ServiceNow y mantenimiento de racks combinados con formación en ingeniería informática y desarrollo backend.', current: 'ACTUAL',
    contactTitle: 'Muchas', contactTogether: 'gracias.', contactDescription: 'Estoy abierto a oportunidades en Ingeniería de Infraestructura / Plataformas, desarrollo Full-Stack y Ciencia de Datos donde pueda aportar, aprender y construir sistemas confiables.', invite: 'No dudes en escribirme.',
    resume: 'Currículum', resumeEnLabel: 'Download Resume (EN)', resumeEsLabel: 'Descargar CV (ES)', built: 'Desarrollado con React y TypeScript.',
    close: 'Cerrar', closeProject: 'Cerrar detalles del proyecto', details: 'Ver detalles', code: 'Ver código', demo: 'Ver demo', architectureTitle: 'Cómo se conectan las partes',
    downloadEn: 'Descargar currículum en inglés (PDF)', downloadEs: 'Descargar currículum en español (PDF)',
    copyEmail: 'Copiar correo', copied: 'Copiado', emailCopiedAnnouncement: 'Dirección de correo copiada al portapapeles.', watchDemo: 'Demo en video', architecturePreview: 'Arquitectura del sistema',
    featured: 'Destacado', openMenu: 'Abrir menú de navegación', closeMenu: 'Cerrar menú de navegación',
    profileSnapshot: 'En resumen', currentRoleLabel: 'Rol actual', educationLabel: 'Formación',
    strengthsTitle: 'Fortalezas clave', languagesTitle: 'Idiomas',
    filterMain: 'Principales', filterSystemTools: 'Sistemas', filterFullstack: 'Full-Stack', filterData: 'Análisis de datos', filterAll: 'Todos',
    projectFilterLabel: 'Explorar proyectos por categoría',
    resumePanelTitle: 'Currículums y perfiles', resumePanelSubtitle: 'Descargá el PDF o conectá directamente.',
  },
  summaries: projects.map(project => esSummariesById[project.id]),
  summariesById: esSummariesById,
};
export const translations = { en, es };
