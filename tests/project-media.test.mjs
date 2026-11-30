import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/data.ts';
import { translations } from '../src/translations.ts';

test('featured project media references shipped, verified assets in both languages', () => {
  const byId = Object.fromEntries(projects.map(project => [project.id, project]));
  assert.equal(byId.homelab.media, undefined);
  assert.equal(byId.windowcmd.media, undefined);
  assert.equal(byId['arch-settings'].media, undefined);
  assert.equal(byId['numerical-modeling-simulation-lab'].media?.kind, 'video');
  assert.equal(byId['app-statistics'].media?.kind, 'video');
  assert.equal(byId['app-claw'].media, undefined);
  assert.equal(byId.cultureclub.media, undefined);
  for (const copy of Object.values(translations)) {
    for (const project of copy.projects) {
      if (!project.media) continue;
      assert.ok(project.media.alt.trim());
      for (const path of [project.media.src, project.media.kind === 'video' ? project.media.poster : undefined]) {
        if (!path) continue;
        assert.match(path, /^projects\/[^/]+\/[^/]+$/);
        assert.ok(existsSync(fileURLToPath(new URL(`../public/${path}`, import.meta.url))), path);
      }
    }
  }
});

test('architecture diagrams describe the homelab, systems, and data-backed projects in both languages', () => {
  for (const copy of Object.values(translations)) {
    const byId = Object.fromEntries(copy.projects.map(project => [project.id, project]));
    assert.equal(byId['numerical-modeling-simulation-lab'].architecture, undefined);
    assert.equal(byId['app-statistics'].architecture, undefined);
    for (const project of [byId.homelab, byId.windowcmd, byId['arch-settings'], byId['app-claw'], byId.cultureclub]) {
      assert.equal(project.architecture?.nodes.length, 3);
      assert.equal(project.architecture?.connections.length, 2);
      assert.ok(project.architecture?.nodes.every(node => node.layer && node.title && node.detail));
      assert.ok(project.architecture?.note);
    }
    assert.match(byId.homelab.architecture.nodes[1].title, /Debian 13/i);
    assert.match(byId.homelab.architecture.nodes[2].title, /OpenZFS/i);
    assert.match(byId.windowcmd.architecture.nodes[1].title, /GTK4/i);
    assert.match(byId.windowcmd.architecture.nodes[2].title, /Hyprland/i);
    assert.match(byId['arch-settings'].architecture.nodes[1].title, /Rust/i);
    assert.match(byId['arch-settings'].architecture.nodes[2].title, /Arch Linux/i);
    assert.match(byId['app-claw'].architecture.nodes[1].title, /Supabase/i);
    assert.match(byId.cultureclub.architecture.nodes[1].title, /Spring Boot/i);
    assert.match(byId.cultureclub.architecture.nodes[2].title, /MySQL/i);
  }
});
