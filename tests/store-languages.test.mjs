import test from 'node:test';
import assert from 'node:assert/strict';
import { appLanguages, chosenLanguages, languageCycle, nextLanguage } from '../site/scripts/store/screens/languages.mjs';

const table = {
  order: ['en', 'ja', 'de'],
  markers: {
    en: [['Drawing workspace'], ['Gallery']],
    ja: [['描画用ワークスペース'], ['ギャラリー']],
    de: [['Zeichenbereich'], ['Gallery']],
  },
};

test('the committed language table starts with English and names markers for every language', async () => {
  const languages = await appLanguages();
  assert.equal(languages.order[0], 'en');
  assert.match(languages.appCommit, /^[a-f0-9]{40}$/);
  assert.deepEqual(Object.keys(languages.markers).sort(), [...languages.order].sort());
  for (const tag of languages.order) assert.ok(languages.markers[tag].every(labels => labels.length && labels.every(Boolean)), tag);
});

test('chosen languages accept all or a list of the app languages', () => {
  assert.deepEqual(chosenLanguages(table, 'all'), ['en', 'ja', 'de']);
  assert.deepEqual(chosenLanguages(table, ' de , ja'), ['de', 'ja']);
  assert.throws(() => chosenLanguages(table, 'ja,xx'), /no xx/);
});

test('the cycle steps through every language once and ends back in English', () => {
  const steps = languageCycle(table, 'tablet-paint', ['en', 'ja', 'de']);
  assert.equal(steps.filter(step => step === nextLanguage).length, 3);
  assert.deepEqual(steps.filter(step => step.shot).map(step => step.shot), ['tablet-paint.ja', 'tablet-paint.de']);
  assert.deepEqual(steps.filter(step => step.wait).map(step => step.wait), [
    '^描画用ワークスペース$|^ギャラリー$',
    '^Zeichenbereich$|^Gallery$',
    '^Drawing workspace$',
  ]);
});

test('the cycle shoots only the wanted languages but still visits the rest', () => {
  const steps = languageCycle(table, 'tablet-zen', ['de']);
  assert.equal(steps.filter(step => step === nextLanguage).length, 3);
  assert.deepEqual(steps.filter(step => step.shot).map(step => step.shot), ['tablet-zen.de']);
});

test('a language whose markers match the one before it is refused', () => {
  const same = { order: ['en', 'en-GB'], markers: { en: [['Gallery']], 'en-GB': [['Gallery']] } };
  assert.throws(() => languageCycle(same, 'tablet-paint', ['en-GB']), /No marker label changes from en to en-GB/);
});
