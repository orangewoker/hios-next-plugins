import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRESETS,
  SUBJECT_MODES,
  compileRelightPrompt,
  createDefaultState,
  describeDirection,
  kelvinToRgb,
  normalizeState,
} from './compiler.js';

test('default state compiles English physical prompt with strict de-lighting & anti-fake-GI clauses', () => {
  const state = createDefaultState();
  assert.equal(state.lang, 'en');
  assert.equal(state.subject, 'portrait');
  const out = compileRelightPrompt(state);
  assert.match(out.text, /strip and completely neutralize all existing lighting/i);
  assert.match(out.text, /fake uniform global illumination/i);
  assert.match(out.text, /front-left/i);
  assert.match(out.text, /Rembrandt/i);
  assert.match(out.text, /Contact Ambient Occlusion/i);
  assert.match(out.text, /inverse-square/i);
  assert.match(out.text, /subsurface scattering/i);
  assert.match(out.text, /catchlights/i);
  assert.doesNotMatch(out.text, /Image 2/);
});

test('Chinese toggle produces structured physical optics prompt', () => {
  const state = { ...createDefaultState(), lang: 'zh' };
  const out = compileRelightPrompt(state);
  assert.match(out.text, /彻底清除原图中所有既有的平光、虚假均匀全局光/);
  assert.match(out.text, /左前方/);
  assert.match(out.text, /伦勃朗/);
  assert.match(out.text, /漫反射/);
  assert.match(out.text, /Contact AO/);
});

test('all 11 presets compile cleanly across all 3 subjects in both EN and ZH', () => {
  for (const preset of PRESETS) {
    for (const subject of SUBJECT_MODES) {
      for (const lang of ['en', 'zh']) {
        const out = compileRelightPrompt({
          ...createDefaultState(),
          subject: subject.id,
          presetId: preset.id,
          ambient: preset.ambient,
          lights: preset.lights,
          lang,
        });
        assert.ok(out.text.length > 260, `Prompt too short for ${preset.id}/${subject.id}/${lang}`);
      }
    }
  }
});

test('subject-specific PBR optics differ across portrait, product, and interior', () => {
  const p = compileRelightPrompt({ ...createDefaultState(), subject: 'portrait' }).text;
  const prod = compileRelightPrompt({ ...createDefaultState(), subject: 'product' }).text;
  const inter = compileRelightPrompt({ ...createDefaultState(), subject: 'interior' }).text;
  assert.match(p, /subsurface scattering|catchlights/i);
  assert.match(prod, /Fresnel reflections|tabletop/i);
  assert.match(inter, /radiosity bounce|architectural/i);
});

test('multi-light key + fill computes contrast ratio and forbids shadow washout', () => {
  const softbox = PRESETS.find(p => p.id === 'softbox');
  const out = compileRelightPrompt({
    ...createDefaultState(),
    ambient: softbox.ambient,
    lights: softbox.lights,
    lang: 'en',
  });
  assert.match(out.text, /controlled directional fill light/i);
  assert.match(out.text, /without cancelling the primary key shadows/i);
  assert.match(out.text, /contrast ratio/i);
});

test('bindClayRef appends Image 1 / Image 2 binding instructions cleanly', () => {
  const en = compileRelightPrompt({ ...createDefaultState(), bindClayRef: true, lang: 'en' }).text;
  const zh = compileRelightPrompt({ ...createDefaultState(), bindClayRef: true, lang: 'zh' }).text;
  assert.match(en, /Image 1.*Image 2.*clay/is);
  assert.match(en, /never copy the clay mannequin/i);
  assert.match(zh, /图 1.*图 2.*绝不复制光头白模/s);
});

test('azimuth convention matches reference screenshot (-50° = front-left, +50° = front-right, 180° = backlight)', () => {
  assert.equal(describeDirection(-50, 35).uiZh, '左前方偏上');
  assert.equal(describeDirection(-50, 35).clockLabel, '7:30');
  assert.equal(describeDirection(50, 35).uiZh, '右前方偏上');
  assert.equal(describeDirection(50, 35).clockLabel, '4:30');
  assert.equal(describeDirection(-90, 0).clockLabel, '9:00');
  assert.equal(describeDirection(90, 0).clockLabel, '3:00');
  assert.equal(describeDirection(0, 0).clockLabel, '6:00');
  assert.equal(describeDirection(180, 20).clockLabel, '12:00');
  assert.equal(describeDirection(0, 80).uiZh, '正上方顶光');
  assert.match(describeDirection(180, 20).horizEn, /behind the subject/i);
});

test('kelvinToRgb returns warm amber at 2800K and cool blue at 8500K', () => {
  const warm = kelvinToRgb(2800);
  const cool = kelvinToRgb(8500);
  assert.ok(warm.r > warm.b + 100);
  assert.ok(cool.b > cool.r + 20);
});

test('normalizeState clamps out-of-range inputs safely', () => {
  const s = normalizeState({
    subject: 'invalid',
    ambient: 999,
    lights: [{ azimuth: 540, elevation: 150, softness: -10, intensity: 999, kelvin: 1000 }],
  });
  assert.equal(s.subject, 'portrait');
  assert.equal(s.ambient, 60);
  assert.equal(s.lights[0].azimuth, 180);
  assert.equal(s.lights[0].elevation, 90);
  assert.equal(s.lights[0].softness, 0);
  assert.equal(s.lights[0].intensity, 160);
  assert.equal(s.lights[0].kelvin, 2500);
});
