"""Regenerate the two light, text-selectable PDFs: python scripts/build-resumes.py.
Requires reportlab. Source facts follow docs/brief.md; no deferred social links.
"""
from pathlib import Path
import subprocess
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'resume'
OUT.mkdir(parents=True, exist_ok=True)
# Use installed fonts when available, or PDF's built-in Helvetica elsewhere.
try:
    for name, query in [('Body', 'sans'), ('Bold', 'sans:style=Bold')]:
        path = subprocess.check_output(['fc-match', '-f', '%{file}', query], text=True)
        pdfmetrics.registerFont(TTFont(name, path))
    BODY, BOLD = 'Body', 'Bold'
except (FileNotFoundError, subprocess.CalledProcessError):
    BODY, BOLD = 'Helvetica', 'Helvetica-Bold'

CONTENT = {
'en': {
 'file': 'Francisco-Bottazzini-Resume-EN.pdf',
 'title': 'Software Engineering Student · Backend Development & Infrastructure',
 'profile_title': 'PROFILE',
 'profile': 'Software Engineering student at UADE (Jan 2022 – Dec 2027 expected; 36/49 courses completed, 74%). Combines plant IT and infrastructure support for ~200 users at IFF (ServiceNow, server racks, network switches) with backend APIs, containerized databases, and a self-hosted Debian/FreeBSD Docker homelab.',
 'experience_title': 'PROFESSIONAL EXPERIENCE',
 'role': 'Digital Technology Support Intern - Plant Team',
 'dates': 'March 2026 - Present',
 'experience': [
  'Provide technical support and hardware/software diagnostics for ~200 plant users, tracking and resolving incidents in ServiceNow.',
  'Install, configure, and maintain enterprise operating systems and plant workstations.',
  'Manage and maintain server racks and network switches alongside IT equipment lifecycle and inventory tracking.',
  'Maintain operational reporting, asset records, and technical tracking using Excel and OneDrive Lists.',
 ],
 'projects_title': 'SELECTED PROJECTS',
 'projects': [
  ('Self-Hosted Multi-Node Homelab', '2026 – Ongoing', None, 'Debian · FreeBSD · Docker Compose · PostgreSQL · Caddy · Pi-hole · WireGuard · Tailscale · OpenZFS', 'Solo headless Debian 13 server running ~20 Docker services (Forgejo, Vaultwarden, Nextcloud, Immich w/ PostgreSQL & Valkey, Uptime Kuma) behind Pi-hole + Unbound DNS, Caddy TLS, and WireGuard/Tailscale VPN; expanding to FreeBSD 15.1 OpenZFS NAS.'),
  ('windowcmd', '2026', 'https://github.com/ConfusedRebel/Ressist', 'C · GTK4 · Wayland · Hyprland · systemd', 'Native C command palette daemon for Hyprland (GTK4, gtk4-layer-shell, systemd user service) that captures the active window before focus shift, with fuzzy search, app-aware persistent history, custom commands, and C/shell test suites.'),
  ('Arch Settings', '2026', 'https://github.com/ConfusedRebel/CustomArch', 'Rust · GTK4 · Arch Linux · Hyprland · Lua · Tree-sitter', 'Read-only Rust, GTK4, and Libadwaita configuration inspector and JSON CLI for Arch Linux/Hyprland, separating a headless core crate with offline Tree-sitter Lua static parsing, strict safety boundaries, and Arch PKGBUILD packaging.'),
  ('Numerical Modeling & Simulation Lab', '2026', 'https://github.com/ConfusedRebel/laboratorio_modelado_simulacion', 'Python · Streamlit · NumPy · SymPy · Pandas · Plotly · Pytest', 'Solo numerical methods app focused on calculation accuracy and real-world usability, with modular architecture, safe non-eval() SymPy parsing, interactive Plotly charts, and 11 pytest suites in GitHub Actions CI.'),
  ('App Statistics', '2026', 'https://github.com/ConfusedRebel/App-Statistics', 'Python · NumPy · SciPy · Textual · REST APIs', 'Solo applied statistics tool translating estimation, confidence intervals, and hypothesis testing into practical workflows, pairing a Textual TUI with a bounded local HTTP JSON API and unittest coverage.'),
  ('App Claw', '2025', 'https://github.com/ConfusedRebel/torneos-app', 'TypeScript · React Native · Supabase', 'Solo mobile app for padel and tennis tournaments focused on user personalization, authentication, validated forms, and player/team/match management directly against Supabase.'),
  ('CultureClub', '2024–2025', 'https://github.com/ConfusedRebel/CultureClub', 'Java · Spring Boot · MySQL · REST APIs · Postman', 'Team university backend project implementing a layered Spring Boot REST API over a relational MySQL schema with JPA, PlantUML class diagram, and Postman test collection.'),
 ],
 'skills_title': 'TECHNICAL SKILLS',
 'skills': [
  ('Languages & frameworks', 'Java, Spring Boot, Python, C, Rust, JavaScript, TypeScript, React, React Native'),
  ('Databases & data', 'SQL, PostgreSQL, MySQL, MongoDB, Redis, NumPy, Pandas'),
  ('Systems, infrastructure & tools', 'Linux, Debian, Arch Linux, Windows, FreeBSD, BSD Jails, Docker, systemd, Virtualization, NAS, ServiceNow, Network Switches, Git, GitHub, Postman, REST APIs'),
  ('Networking, security & engineering', 'System architecture, networking fundamentals, information security fundamentals, software engineering & UML, data structures & algorithms, software testing'),
 ],
 'education_title': 'EDUCATION', 'degree': 'Software Engineering', 'edu_dates': 'Jan 2022 - Dec 2027 (Expected)',
 'education': 'Universidad Argentina de la Empresa (UADE) · 36/49 courses completed (74%).',
 'languages_title': 'LANGUAGES', 'languages': 'Spanish - Native   |   English - Fluent (Full Professional Proficiency)',
},
'es': {
 'file': 'Francisco-Bottazzini-CV-ES.pdf',
 'title': 'Estudiante de Ingeniería Informática · Desarrollo Backend e Infraestructura',
 'profile_title': 'PERFIL',
 'profile': 'Estudiante de Ingeniería Informática en UADE (ene 2022 – dic 2027 estimado; 36/49 materias aprobadas, 74%). Combina soporte IT e infraestructura para ~200 usuarios en planta en IFF (ServiceNow, racks de servidores, switches de red) con APIs backend, bases de datos en contenedores y un homelab self-hosted en Debian/FreeBSD con Docker.',
 'experience_title': 'EXPERIENCIA PROFESIONAL',
 'role': 'Pasante de Soporte de Tecnología Digital - Equipo de Planta',
 'dates': 'Marzo 2026 - Actualidad',
 'experience': [
  'Soporte técnico y diagnóstico de hardware y software para ~200 usuarios de planta, gestionando incidentes en ServiceNow.',
  'Instalación, configuración y mantenimiento de sistemas operativos empresariales y puestos de trabajo en planta.',
  'Gestión y mantenimiento de racks de servidores y switches de red junto con ciclo de vida e inventario de equipamiento IT.',
  'Mantenimiento de reportes operativos, registros de activos y seguimiento técnico con Excel y OneDrive Lists.',
 ],
 'projects_title': 'PROYECTOS DESTACADOS',
 'projects': [
  ('Homelab Multinodo Self-Hosted', '2026 – En curso', None, 'Debian · FreeBSD · Docker Compose · PostgreSQL · Caddy · Pi-hole · WireGuard · Tailscale · OpenZFS', 'Servidor individual Debian 13 headless con ~20 servicios Docker (Forgejo, Vaultwarden, Nextcloud, Immich con PostgreSQL y Valkey, Uptime Kuma), DNS Pi-hole + Unbound, TLS con Caddy y VPN WireGuard/Tailscale; en expansión a NAS FreeBSD 15.1 OpenZFS.'),
  ('windowcmd', '2026', 'https://github.com/ConfusedRebel/Ressist', 'C · GTK4 · Wayland · Hyprland · systemd', 'Daemon nativo en C de paleta de comandos para Hyprland (GTK4, gtk4-layer-shell, servicio systemd) que captura la ventana activa antes del cambio de foco, con búsqueda difusa, historial por app, comandos propios y pruebas en C y shell.'),
  ('Arch Settings', '2026', 'https://github.com/ConfusedRebel/CustomArch', 'Rust · GTK4 · Arch Linux · Hyprland · Lua · Tree-sitter', 'Inspector de configuración de solo lectura y CLI JSON en Rust, GTK4 y Libadwaita para Arch Linux/Hyprland, con crate core headless, análisis estático offline de Lua con Tree-sitter, límites de seguridad y empaquetado PKGBUILD.'),
  ('Laboratorio de Modelado y Simulación', '2026', 'https://github.com/ConfusedRebel/laboratorio_modelado_simulacion', 'Python · Streamlit · NumPy · SymPy · Pandas · Plotly · Pytest', 'Aplicación individual de métodos numéricos enfocada en precisión de cálculo y usabilidad real, con arquitectura modular, análisis seguro con SymPy sin eval(), gráficos Plotly y 11 módulos pytest en CI.'),
  ('App Statistics', '2026', 'https://github.com/ConfusedRebel/App-Statistics', 'Python · NumPy · SciPy · Textual · API REST', 'Aplicación individual de estadística aplicada para estimación, intervalos de confianza y pruebas de hipótesis, combinando interfaz Textual y API HTTP JSON local acotada con pruebas unittest.'),
  ('App Claw', '2025', 'https://github.com/ConfusedRebel/torneos-app', 'TypeScript · React Native · Supabase', 'Aplicación móvil individual para torneos de pádel y tenis enfocada en personalización de usuarios, autenticación, validación de formularios y gestión de partidos con Supabase.'),
  ('CultureClub', '2024–2025', 'https://github.com/ConfusedRebel/CultureClub', 'Java · Spring Boot · MySQL · API REST · Postman', 'Proyecto universitario grupal de backend que implementa una API REST en capas con Spring Boot sobre MySQL con JPA, diagrama de clases PlantUML y colección Postman.'),
 ],
 'skills_title': 'HABILIDADES TÉCNICAS',
 'skills': [
  ('Lenguajes y frameworks', 'Java, Spring Boot, Python, C, Rust, JavaScript, TypeScript, React, React Native'),
  ('Bases de datos y datos', 'SQL, PostgreSQL, MySQL, MongoDB, Redis, NumPy, Pandas'),
  ('Sistemas, infraestructura y herramientas', 'Linux, Debian, Arch Linux, Windows, FreeBSD, BSD Jails, Docker, systemd, Virtualización, NAS, ServiceNow, Switches de red, Git, GitHub, Postman, API REST'),
  ('Redes, seguridad e ingeniería', 'Arquitectura de sistemas, fundamentos de redes, fundamentos de seguridad informática, ingeniería de software y UML, estructuras de datos y algoritmos, pruebas de software'),
 ],
 'education_title': 'EDUCACIÓN', 'degree': 'Ingeniería Informática', 'edu_dates': 'Ene 2022 - Dic 2027 (Estimado)',
 'education': 'Universidad Argentina de la Empresa (UADE) · 36/49 materias aprobadas (74%).',
 'languages_title': 'IDIOMAS', 'languages': 'Español - Nativo   |   Inglés - Fluido (Competencia profesional completa)',
}}

INK = colors.HexColor('#253c34')
MUTED = colors.HexColor('#526158')
ACCENT = colors.HexColor('#35634e')
WIDTH, HEIGHT = A4
LEFT = 42
TEXT_WIDTH = WIDTH - LEFT * 2

for lang, data in CONTENT.items():
    c = canvas.Canvas(str(OUT / data['file']), pagesize=A4)
    c.setTitle(f"Francisco Bottazzini - {'Résumé' if lang == 'en' else 'Currículum'}")
    c.setAuthor('Francisco Bottazzini')
    c.setSubject(data['title'])
    c.setCreator('Francisco Bottazzini Portfolio')
    c.setFillColor(colors.white)
    c.rect(0, 0, WIDTH, HEIGHT, fill=1, stroke=0)
    y = HEIGHT - 30
    def text(value, size=8.6, font=BODY, color=INK, leading=11.8, after=4):
        global y
        style = ParagraphStyle('body', fontName=font, fontSize=size, leading=leading, textColor=color)
        p = Paragraph(value, style)
        _, height = p.wrap(TEXT_WIDTH, HEIGHT)
        p.drawOn(c, LEFT, y-height)
        y -= height + after
    def heading(value):
        global y
        y -= 3.5
        text(value, 7.8, BOLD, ACCENT, 10.2, 4)
        c.setStrokeColor(colors.HexColor('#d8dfd8'))
        c.setLineWidth(.5)
        c.line(LEFT, y+2.5, WIDTH-LEFT, y+2.5)
        y -= 3.5
    text('Francisco Bottazzini', 21, BOLD, leading=24, after=2.5)
    text(data['title'], 9.6, color=ACCENT, leading=12.5, after=4)
    text('Buenos Aires, Argentina · <link href="mailto:franbottazzini@hotmail.com">franbottazzini@hotmail.com</link> · <link href="https://confusedrebel.github.io/">confusedrebel.github.io</link> · <link href="https://github.com/ConfusedRebel">github.com/ConfusedRebel</link> · <link href="https://www.linkedin.com/in/franbottazzini">linkedin.com/in/franbottazzini</link>', 7.6, color=MUTED, leading=10.5, after=1.5)
    heading(data['profile_title'])
    text(data['profile'], 8.3, leading=11.3, after=2)
    heading(data['experience_title'])
    text(data['role'], 8.9, BOLD, leading=11.5, after=1)
    text('International Flavors & Fragrances (IFF) · ' + data['dates'], 7.7, color=MUTED, leading=10.2, after=2.5)
    for bullet in data['experience']:
        text('• ' + bullet, 8.0, leading=10.8, after=1.2)
    heading(data['projects_title'])
    for title, year, url, stack, description in data['projects']:
        title_markup = f'<link href="{url}">{title}</link>' if url else title
        text(f'{title_markup} · {year}', 8.6, BOLD, leading=11.2, after=0.8)
        text(stack, 7.3, color=ACCENT, leading=9.6, after=1.5)
        text(description, 7.9, leading=10.5, after=3.8)
    heading(data['skills_title'])
    for label, value in data['skills']:
        text(f'<font name="{BOLD}">{label}:</font> {value}', 8.0, leading=10.8, after=1.5)
    heading(data['education_title'])
    text(data['degree'] + ' · ' + data['edu_dates'], 8.6, BOLD, leading=11.4, after=1.5)
    text(data['education'], 8.0, leading=10.8, after=1)
    heading(data['languages_title'])
    text(data['languages'], 8.0, leading=10.8, after=0)
    if y < 28:
        raise ValueError(f'{lang} content extends below the page margin: y={y}')
    c.save()
    print(f'{data["file"]}: one page, remaining bottom margin {y:.1f} pt')
