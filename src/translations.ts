import { profile, projects, skills, experience, education, sections, type ProjectArchitecture, type ProjectId } from './data.ts';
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

const en = {
  profile, projects, skills, experience, education, sections,
  ui: {
    skip: 'Skip to content', back: 'CR — Back to introduction', primaryNavigation: 'Primary navigation', mobileNavigation: 'Mobile navigation', sectionNavigation: 'Section progress navigation', language: 'Website language',
    dark: 'Dark mode', light: 'Light mode', switchDark: 'Switch to dark mode', switchLight: 'Switch to light mode',
    eyebrow: 'BACKEND · INFRASTRUCTURE · SYSTEMS', greeting: 'Francisco Bottazzini', based: 'Based in', explore: 'Explore My Projects', contact: 'Get in Touch', contactHeading: 'Contact',
    about: 'About', work: 'Projects', workDescription: 'A selection of projects spanning self-hosted infrastructure, backend APIs, automated testing, and system architecture.',
    skills: 'Skills', skillsDescription: 'Technologies, operating systems, and infrastructure tools applied across self-hosted systems, academic engineering, and plant IT work.',
    journey: 'Experience', journeyDescription: 'Plant IT, ServiceNow support, and server rack operations combined with software engineering coursework and hands-on backend development.', current: 'CURRENT',
    contactTitle: 'Thank', contactTogether: 'you.', contactDescription: "I'm open to Infrastructure / Platform Engineering, Full-Stack, and Data Science roles where I can contribute, learn, and build reliable systems.", invite: 'Feel free to reach out.',
    resume: 'Résumé', resumeEnLabel: 'Download Resume (EN)', resumeEsLabel: 'Descargar CV (ES)', built: 'Built with React & TypeScript.',
    close: 'Close', closeProject: 'Close project details', details: 'View details', code: 'View Code', demo: 'Live Demo', architectureTitle: 'How the pieces connect',
    downloadEn: 'Download résumé in English (PDF)', downloadEs: 'Download résumé in Spanish (PDF)',
    copyEmail: 'Copy email', copied: 'Copied', emailCopiedAnnouncement: 'Email address copied to clipboard.', watchDemo: 'Video demo', architecturePreview: 'System architecture',
    featured: 'Featured', openMenu: 'Open navigation menu', closeMenu: 'Close navigation menu',
    profileSnapshot: 'At a glance', currentRoleLabel: 'Current role', educationLabel: 'Education',
    strengthsTitle: 'Core strengths', languagesTitle: 'Languages',
    filterMain: 'Main', filterSystemTools: 'System Tools', filterFullstack: 'Full-Stack', filterData: 'Data & Python', filterAll: 'All',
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
  skills: skills.map((s, i) => ({ ...s,
    title: ['Lenguajes y frameworks', 'Bases de datos y datos', 'Sistemas, infraestructura y herramientas', 'Redes, seguridad e ingeniería'][i],
    items: i === 3
      ? ['Arquitectura de sistemas', 'Fundamentos de redes', 'Fundamentos de seguridad informática', 'Ingeniería de software y UML', 'Estructuras de datos y algoritmos', 'Análisis de datos', 'Pruebas de software']
      : i === 2
        ? s.items.map(item => (item === 'Virtualization' ? 'Virtualización' : item === 'Network Switches' ? 'Switches de red' : item))
        : s.items,
  })),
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
  sections: sections.map((s, i) => ({ ...s, label: ['Introducción', 'Sobre mí', 'Proyectos', 'Tecnologías', 'Experiencia', 'Contacto'][i] })),
  ui: {
    skip: 'Saltar al contenido', back: 'CR — Volver al inicio', primaryNavigation: 'Navegación principal', mobileNavigation: 'Navegación móvil', sectionNavigation: 'Progreso por secciones', language: 'Idioma del sitio',
    dark: 'Modo oscuro', light: 'Modo claro', switchDark: 'Cambiar a modo oscuro', switchLight: 'Cambiar a modo claro',
    eyebrow: 'BACKEND · INFRAESTRUCTURA · SISTEMAS', greeting: 'Francisco Bottazzini', based: 'Desde', explore: 'Ver mis proyectos', contact: 'Contactame', contactHeading: 'Contacto',
    about: 'Sobre mí', work: 'Proyectos', workDescription: 'Una selección de proyectos que abarcan infraestructura self-hosted, APIs backend, pruebas automatizadas y arquitectura de sistemas.',
    skills: 'Tecnologías', skillsDescription: 'Tecnologías, sistemas operativos y herramientas de infraestructura aplicadas en sistemas self-hosted, formación académica y soporte IT en planta.',
    journey: 'Experiencia', journeyDescription: 'Operación IT en planta, soporte con ServiceNow y mantenimiento de racks combinados con formación en ingeniería informática y desarrollo backend.', current: 'ACTUAL',
    contactTitle: 'Muchas', contactTogether: 'gracias.', contactDescription: 'Estoy abierto a oportunidades en Ingeniería de Infraestructura / Plataformas, desarrollo Full-Stack y Ciencia de Datos donde pueda aportar, aprender y construir sistemas confiables.', invite: 'No dudes en escribirme.',
    resume: 'Currículum', resumeEnLabel: 'Download Resume (EN)', resumeEsLabel: 'Descargar CV (ES)', built: 'Desarrollado con React y TypeScript.',
    close: 'Cerrar', closeProject: 'Cerrar detalles del proyecto', details: 'Ver detalles', code: 'Ver código', demo: 'Ver demo', architectureTitle: 'Cómo se conectan las partes',
    downloadEn: 'Descargar currículum en inglés (PDF)', downloadEs: 'Descargar currículum en español (PDF)',
    copyEmail: 'Copiar correo', copied: 'Copiado', emailCopiedAnnouncement: 'Dirección de correo copiada al portapapeles.', watchDemo: 'Demo en video', architecturePreview: 'Arquitectura del sistema',
    featured: 'Destacado', openMenu: 'Abrir menú de navegación', closeMenu: 'Cerrar menú de navegación',
    profileSnapshot: 'En resumen', currentRoleLabel: 'Rol actual', educationLabel: 'Formación',
    strengthsTitle: 'Fortalezas clave', languagesTitle: 'Idiomas',
    filterMain: 'Principales', filterSystemTools: 'Sistemas', filterFullstack: 'Full-Stack', filterData: 'Datos y Python', filterAll: 'Todos',
    projectFilterLabel: 'Explorar proyectos por categoría',
    resumePanelTitle: 'Currículums y perfiles', resumePanelSubtitle: 'Descargá el PDF o conectá directamente.',
  },
  summaries: projects.map(project => esSummariesById[project.id]),
  summariesById: esSummariesById,
};
export const translations = { en, es };
