import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VISIBLE_PROJECTS,
  resolveTheme,
  externalLinks,
  isCompactProjectTab,
  selectProjectsForTab,
} from '../src/preferences.ts';
test('theme respects a saved choice and falls back to the system', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme(null, true), 'dark');
  assert.equal(resolveTheme('invalid', false), 'light');
});
test('unavailable and unsafe links never become actions', () => {
  assert.deepEqual(externalLinks({ code: '', demo: undefined }), []);
  assert.deepEqual(externalLinks({ code: 'javascript:alert(1)', demo: '#' }), []);
  assert.deepEqual(externalLinks({ code: 'https://example.com/repo' }), [{ label: 'View Code', href: 'https://example.com/repo' }]);
});
test('project tabs show top 3 in Main, grouped categories, and compact All', () => {
  const items = [
    { id: 'homelab' },
    { id: 'windowcmd' },
    { id: 'arch-settings' },
    { id: 'numerical-modeling-simulation-lab' },
    { id: 'app-statistics' },
    { id: 'app-claw' },
    { id: 'cultureclub' },
  ];
  const tabById = {
    homelab: undefined,
    windowcmd: 'system-tools',
    'arch-settings': 'system-tools',
    'numerical-modeling-simulation-lab': 'data',
    'app-statistics': 'data',
    'app-claw': 'fullstack',
    cultureclub: 'fullstack',
  };
  assert.equal(DEFAULT_VISIBLE_PROJECTS, 3);
  assert.deepEqual(selectProjectsForTab(items, 'main', tabById).map(p => p.id), ['homelab', 'windowcmd', 'arch-settings']);
  assert.deepEqual(selectProjectsForTab(items, 'system-tools', tabById).map(p => p.id), ['windowcmd', 'arch-settings']);
  assert.deepEqual(selectProjectsForTab(items, 'fullstack', tabById).map(p => p.id), ['app-claw', 'cultureclub']);
  assert.deepEqual(selectProjectsForTab(items, 'data', tabById).map(p => p.id), ['numerical-modeling-simulation-lab', 'app-statistics']);
  assert.deepEqual(selectProjectsForTab(items, 'all', tabById).map(p => p.id), items.map(p => p.id));
  assert.equal(isCompactProjectTab('all'), true);
  assert.equal(isCompactProjectTab('main'), false);
  assert.equal(isCompactProjectTab('system-tools'), false);
});
