import assert from 'node:assert/strict';
import test from 'node:test';

import { lookupProject, type JournalProject } from './journal-types.ts';
import { parseMarkdown, safeHref } from './markdown.ts';
import { parseRoute } from './routes.ts';

test('routes map the build journal paths', () => {
  assert.deepEqual(parseRoute('/'), { name: 'home' });
  assert.deepEqual(parseRoute('/projects'), { name: 'journal' });
  assert.deepEqual(parseRoute('/projects/'), { name: 'journal' });
  assert.deepEqual(parseRoute('/projects/example-wip-build'), {
    name: 'project',
    slug: 'example-wip-build',
  });
  assert.deepEqual(parseRoute('/about'), { name: 'home' });
});

test('markdown keeps tables, lists, and safe links', () => {
  const blocks = parseMarkdown(
    [
      '# Title',
      '',
      'A **bold** note.',
      '',
      '- one',
      '- two',
      '',
      '| Part | Qty |',
      '| --- | --- |',
      '| IMU | TBD (unverified) |',
      '',
      '[site](https://ashmartian.com)',
    ].join('\n')
  );
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.deepEqual(blocks[2], { type: 'list', items: ['one', 'two'] });
  assert.equal(blocks[3].type, 'table');
  if (blocks[3].type === 'table') {
    assert.deepEqual(blocks[3].headers, ['Part', 'Qty']);
    assert.deepEqual(blocks[3].rows, [['IMU', 'TBD (unverified)']]);
  }
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('https://ashmartian.com'), 'https://ashmartian.com');
});

test('lines that start with a hash still finish parsing', () => {
  const blocks = parseMarkdown(['#### Deep heading', '#nospace', 'after'].join('\n'));
  assert.deepEqual(
    blocks.map((block) => block.type),
    ['heading', 'paragraph', 'paragraph']
  );
  assert.equal(blocks[1].type === 'paragraph' && blocks[1].text, '#nospace');
  assert.equal(blocks[2].type === 'paragraph' && blocks[2].text, 'after');
});

test('project lookup ignores inherited object names', () => {
  const projects = {
    'example-wip-build': { slug: 'example-wip-build', tags: ['example'] },
  } as unknown as Record<string, JournalProject>;
  assert.equal(lookupProject(projects, 'example-wip-build')?.slug, 'example-wip-build');
  assert.equal(lookupProject(projects, 'constructor'), undefined);
  assert.equal(lookupProject(projects, '__proto__'), undefined);
  assert.equal(lookupProject(projects, 'toString'), undefined);
});
