import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translations } from '../src/translations.ts';
import {
  buildSkillGraphLayout,
  countSkillLeaves,
  filterSkillTree,
  filterTechnicalFoundations,
  flattenSkillLeaves,
  normalizeSkillQuery,
  otherProjectsForSelection,
  projectNodesInGraph,
  projectsForTechnology,
} from '../src/skillTree.ts';

test('skillTree and technicalFoundations cover every skill in EN and ES without duplicates', () => {
  for (const [lang, copy] of Object.entries(translations)) {
    assert.equal(copy.skillTree.length, 5, `${lang} expected 5 main tech groups`);
    assert.equal(copy.technicalFoundations.length, 7, `${lang} expected 7 technical foundations`);
    const flatSkills = copy.skills.flatMap(group => group.items);
    const treeSkills = copy.skillTree.flatMap(branch =>
      branch.groups.flatMap(group => flattenSkillLeaves(group.items).map(item => item.name)),
    );
    const foundationSkills = copy.technicalFoundations.map(item => item.name);
    const combined = [...treeSkills, ...foundationSkills];
    assert.equal(combined.length, flatSkills.length, `${lang} total count mismatch`);
    assert.equal(
      countSkillLeaves(copy.skillTree) + copy.technicalFoundations.length,
      flatSkills.length,
      `${lang} countSkillLeaves mismatch`,
    );
    assert.equal(new Set(combined).size, combined.length, `${lang} duplicate leaf`);
    assert.deepEqual([...combined].sort(), [...flatSkills].sort(), `${lang} skill set mismatch`);
    for (const name of combined) {
      assert.ok(copy.skillDescriptions[name]?.trim(), `${lang} missing hover description for ${name}`);
    }
  }
});

test('buildSkillGraphLayout places nested children cleanly under their parent technologies', () => {
  const layout = buildSkillGraphLayout(translations.en.skillTree);
  assert.equal(layout.branches.length, 5);
  assert.equal(layout.leaves.length, 33);

  const byName = new Map(layout.leaves.map(node => [node.name, node]));
  assert.equal(byName.get('Debian')?.parentName, 'Linux');
  assert.equal(byName.get('Arch Linux')?.parentName, 'Linux');
  assert.equal(byName.get('PostgreSQL')?.parentName, 'SQL');
  assert.equal(byName.get('MySQL')?.parentName, 'SQL');
  assert.equal(byName.get('MongoDB')?.parentName, 'NoSQL');
  assert.equal(byName.get('Redis')?.parentName, 'NoSQL');
  assert.equal(byName.get('Spring Boot')?.parentName, 'Java');
  assert.equal(byName.get('NumPy')?.parentName, 'Python');
  assert.equal(byName.get('Pandas')?.parentName, 'Python');
  assert.equal(byName.get('React')?.parentName, 'JavaScript');
  assert.equal(byName.get('React Native')?.parentName, 'TypeScript');

  const innerRing = layout.leaves.filter(node => Math.hypot(node.x - layout.cx, node.y - layout.cy) < 320);
  const outerRing = layout.leaves.filter(node => Math.hypot(node.x - layout.cx, node.y - layout.cy) >= 320);
  assert.equal(innerRing.length, 7);
  assert.equal(outerRing.length, 26);

  for (let i = 0; i < innerRing.length; i++) {
    const a = innerRing[i];
    const b = innerRing[(i + 1) % innerRing.length];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    assert.ok(dist >= 55, `Adjacent inner-ring nodes ${a.name} and ${b.name} too close (${dist.toFixed(1)}px)`);
  }
  for (let i = 0; i < outerRing.length; i++) {
    const a = outerRing[i];
    const b = outerRing[(i + 1) % outerRing.length];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    assert.ok(dist >= 55, `Adjacent outer-ring nodes ${a.name} and ${b.name} too close (${dist.toFixed(1)}px)`);
  }
});

test('filterTechnicalFoundations filters concepts by role and query', () => {
  const dataFoundations = filterTechnicalFoundations(translations.en.technicalFoundations, 'data', '');
  assert.ok(dataFoundations.some(item => item.name === 'Data Analysis'));
  assert.ok(!dataFoundations.some(item => item.name === 'Networking Fundamentals'));

  const umlSearch = filterTechnicalFoundations(translations.es.technicalFoundations, 'all', 'uml');
  assert.deepEqual(
    umlSearch.map(item => item.name),
    ['Ingeniería de software y UML'],
  );
});

test('filterSkillTree filters by role and accent-insensitive search query', () => {
  const enTree = translations.en.skillTree;
  const esTree = translations.es.skillTree;

  assert.equal(normalizeSkillQuery('  Virtualización '), 'virtualizacion');

  const dataOnly = filterSkillTree(enTree, 'data', '');
  const dataNames = dataOnly.flatMap(b => b.groups.flatMap(g => flattenSkillLeaves(g.items).map(i => i.name)));
  assert.ok(dataNames.includes('Python'));
  assert.ok(dataNames.includes('NumPy'));
  assert.ok(dataNames.includes('Pandas'));
  assert.ok(!dataNames.includes('React Native'));

  const sqlSearch = filterSkillTree(enTree, 'all', 'sql');
  const sqlNames = sqlSearch.flatMap(b => b.groups.flatMap(g => flattenSkillLeaves(g.items).map(i => i.name)));
  assert.ok(sqlNames.includes('SQL'));
  assert.ok(sqlNames.includes('PostgreSQL'));
  assert.ok(sqlNames.includes('MySQL'));
  assert.ok(sqlNames.includes('NoSQL'));

  const accentSearch = filterSkillTree(esTree, 'all', 'virtualizacion');
  const accentNames = accentSearch.flatMap(b => b.groups.flatMap(g => flattenSkillLeaves(g.items).map(i => i.name)));
  assert.deepEqual(accentNames, ['Virtualización']);

  const groupSearch = filterSkillTree(esTree, 'all', 'contenedores');
  const groupNames = groupSearch.flatMap(b => b.groups.flatMap(g => flattenSkillLeaves(g.items).map(i => i.name)));
  assert.ok(groupNames.includes('Docker'));
  assert.ok(groupNames.includes('BSD Jails'));

  assert.deepEqual(filterSkillTree(enTree, 'systems', 'react native'), []);
});

test('projectsForTechnology, projectNodesInGraph, and otherProjectsForSelection resolve project webs', () => {
  const { projects, skillTree } = translations.en;
  const layout = buildSkillGraphLayout(skillTree);

  assert.deepEqual(
    projectsForTechnology('Docker', projects).map(p => p.id),
    ['homelab'],
  );
  assert.deepEqual(
    projectsForTechnology('Python', projects).map(p => p.id),
    ['numerical-modeling-simulation-lab', 'app-statistics'],
  );
  assert.deepEqual(projectsForTechnology('ServiceNow', projects), []);

  const cultureClub = projects.find(p => p.id === 'cultureclub');
  assert.ok(cultureClub);
  const ccNodes = projectNodesInGraph(cultureClub.technologies, layout.leaves);
  assert.deepEqual(
    ccNodes.map(n => n.name).sort(),
    ['Java', 'MySQL', 'Postman', 'REST APIs', 'Spring Boot'],
  );

  const othersForPython = otherProjectsForSelection('numerical-modeling-simulation-lab', projects, 'Python');
  assert.equal(othersForPython.length, projects.length - 1);
  assert.equal(othersForPython[0].project.id, 'app-statistics');
  assert.equal(othersForPython[0].sharesSelectedTech, true);
});
