import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { translations, resolveLanguage } from '../src/translations.ts';
import { techIcons } from '../src/components/tech-icons.ts';

const genericIcons = new Set([
  'SQL',
  'NoSQL',
  'REST APIs',
  'Windows',
  'BSD',
  'BSD Jails',
  'Virtualization',
  'Virtualización',
  'NAS',
  'OpenZFS',
  'ServiceNow',
  'Network Switches',
  'Switches de red',
  'systemd',
  'Tree-sitter',
]);

test('both languages cover the same interface and portfolio content', () => {
  assert.deepEqual(Object.keys(translations.en.ui).sort(), Object.keys(translations.es.ui).sort());
  assert.equal(resolveLanguage('es'), 'es');
  assert.equal(resolveLanguage(null), 'en');
  assert.equal(resolveLanguage('invalid'), 'en');
  assert.equal(resolveLanguage(null, 'es-AR'), 'es');
  assert.equal(resolveLanguage('en', 'es-AR'), 'en');
  assert.equal(resolveLanguage(null, 'en-US'), 'en');
  assert.deepEqual(
    translations.en.projects.map(p => p.id),
    translations.es.projects.map(p => p.id),
  );
  assert.equal(new Set(translations.en.projects.map(p => p.id)).size, translations.en.projects.length);
  assert.equal(translations.en.education.completionPercent, 74);
  assert.equal(translations.es.education.completionPercent, 74);
  assert.equal(translations.en.skills.length, 6);
  assert.equal(translations.es.skills.length, 6);
  for (let i = 0; i < 6; i++) {
    assert.equal(translations.en.skills[i].items.length, translations.es.skills[i].items.length);
  }
  for (const copy of Object.values(translations)) {
    assert.equal(copy.projects.length, 7);
    assert.equal(copy.summaries.length, 7);
    assert.deepEqual(copy.sections.map(s => s.id), ['home', 'about', 'projects', 'skills', 'experience', 'contact']);
    assert.ok(Object.values(copy.ui).every(value => value.trim()));
    for (const summary of copy.summaries) assert.equal(summary.match(/[.!?](?:\s|$)/g)?.length, 2, summary);
  }
  assert.equal(translations.es.ui.about, 'Sobre mí');
});

test('every named technology has an icon or a deliberate generic symbol', () => {
  for (const copy of Object.values(translations)) {
    const technologies = new Set([...copy.skills.slice(0, 5).flatMap(s => s.items), ...copy.projects.flatMap(p => p.technologies)]);
    for (const name of technologies) assert.ok(techIcons[name] || genericIcons.has(name), name);
  }
});

test('positioning, IFF experience, UADE progress, skills, and project accuracy hold in EN and ES', () => {
  for (const [lang, copy] of Object.entries(translations)) {
    assert.match(copy.profile.title, /backend/i, lang);
    assert.match(copy.profile.title, /infrastructure|infraestructura/i, lang);
    assert.match(copy.experience.details.join(' '), /~200/, lang);
    assert.match(copy.experience.details.join(' '), /ServiceNow/, lang);
    assert.match(copy.experience.details.join(' '), /server rack|racks? de servidores/i, lang);
    assert.match(copy.experience.details.join(' '), /enterprise operating systems|sistemas operativos empresariales/i, lang);
    assert.match(copy.education.status, /36\/49.*74%/, lang);
    const allSkills = copy.skills.flatMap(group => group.items);
    for (const required of ['TypeScript', 'Linux', 'Debian', 'Windows', 'FreeBSD', 'Docker', 'BSD Jails', 'NAS', 'ServiceNow', 'PostgreSQL']) {
      assert.ok(allSkills.includes(required), `${lang} missing ${required}`);
    }
    assert.ok(allSkills.includes(lang === 'en' ? 'Virtualization' : 'Virtualización'), lang);
    assert.match(allSkills.join(' '), /networking|redes/i, lang);
    assert.match(allSkills.join(' '), /security|seguridad/i, lang);
    assert.match(allSkills.join(' '), /UML/, lang);

    assert.ok(!copy.projects.some(p => /plataforma de eventos/i.test(p.title)), lang);
    assert.match(copy.projects[0].title, /homelab/i, lang);
    const windowcmd = copy.projects.find(p => p.id === 'windowcmd');
    assert.equal(windowcmd?.title, 'windowcmd');
    assert.equal(windowcmd?.code, 'https://github.com/ConfusedRebel/Ressist');
    const archSettings = copy.projects.find(p => p.id === 'arch-settings');
    assert.equal(archSettings?.title, 'Arch Settings');
    assert.equal(archSettings?.code, 'https://github.com/ConfusedRebel/CustomArch');
    const cultureClubIndex = copy.projects.findIndex(p => p.id === 'cultureclub');
    const cultureClub = copy.projects[cultureClubIndex];
    assert.equal(cultureClub.title, 'CultureClub');
    assert.ok(!cultureClub.technologies.includes('JavaScript'), `${lang} CultureClub must not tag JavaScript`);
    const cultureClubText = [cultureClub.description, cultureClub.detail, ...cultureClub.highlights, copy.summaries[cultureClubIndex]].join(' ');
    assert.doesNotMatch(cultureClubText, /javascript/i, lang);
  }
});

test('exclusions, contact identity, PDF resumes, quick wins, and CR corner mark are preserved', () => {
  assert.equal(translations.en.profile.linkedin, 'https://www.linkedin.com/in/franbottazzini');
  assert.equal(translations.en.profile.email, 'franbottazzini@hotmail.com');

  const root = fileURLToPath(new URL('..', import.meta.url));
  const filesToScan = [
    `${root}index.html`,
    ...readdirSync(`${root}src`).filter(f => /\.(ts|tsx|css)$/.test(f)).map(f => `${root}src/${f}`),
    ...readdirSync(`${root}src/components`).filter(f => /\.(ts|tsx)$/.test(f)).map(f => `${root}src/components/${f}`),
    ...readdirSync(`${root}src/hooks`).filter(f => /\.(ts|tsx)$/.test(f)).map(f => `${root}src/hooks/${f}`),
  ];
  for (const file of filesToScan) {
    const content = readFileSync(file, 'utf8');
    assert.doesNotMatch(content, /Pita Paradise|Ferias Entre Vecinos/i, file);
    assert.doesNotMatch(content, /\+54\s*9|\b11[-\s]?\d{4}[-\s]?\d{4}\b|\bB1642\b|\b1642\b/i, file);
  }

  const enPdf = readFileSync(`${root}public/resume/Francisco-Bottazzini-Resume-EN.pdf`);
  const esPdf = readFileSync(`${root}public/resume/Francisco-Bottazzini-CV-ES.pdf`);
  assert.ok(enPdf.subarray(0, 5).toString('ascii') === '%PDF-', 'EN resume is a valid PDF');
  assert.ok(esPdf.subarray(0, 5).toString('ascii') === '%PDF-', 'ES resume is a valid PDF');
  const resumeScript = readFileSync(`${root}scripts/build-resumes.py`, 'utf8');
  assert.match(resumeScript, /Backend Development & Infrastructure/);
  assert.match(resumeScript, /Desarrollo Backend e Infraestructura/);
  assert.match(resumeScript, /BSD Jails/);
  assert.match(resumeScript, /ServiceNow/);
  assert.match(resumeScript, /36\/49/);

  const appTsx = readFileSync(`${root}src/App.tsx`, 'utf8');
  const siteHeaderTsx = readFileSync(`${root}src/components/SiteHeader.tsx`, 'utf8');
  const projectCardTsx = readFileSync(`${root}src/components/ProjectCard.tsx`, 'utf8');
  const stylesCss = readFileSync(`${root}src/styles.css`, 'utf8');
  assert.match(siteHeaderTsx, /className="corner-mark"[\s\S]*?href="#home"/);
  assert.match(siteHeaderTsx, /id="cr-stripes"/);
  assert.match(projectCardTsx, /className="project-close"/);
  assert.match(appTsx, /activeResume\.path/);
  assert.match(stylesCss, /\.corner-mark\s*\{/);
});
