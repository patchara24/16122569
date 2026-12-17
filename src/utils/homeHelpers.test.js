import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import {
  buildBriefScheduleRows,
  buildHomeKmCatalogEntries,
  collectHomeActivityPhotos,
  getScheduleSlot,
  HOME_KM_PILLAR_TABS,
  SCHEDULE_DAYS,
  SCHEDULE_PERIODS,
} from './homeHelpers.js';

test('buildBriefScheduleRows pivots teaching slots across Monday to Friday with subject, class, and room', () => {
  const rows = buildBriefScheduleRows(INITIAL_KM_STATE.schedule, 9);
  assert.ok(rows.length > 0 && rows.length <= 9);
  assert.ok('จันทร์' in rows[0].days);
  assert.ok('ศุกร์' in rows[0].days);
  const mondayP1 = rows.find((r) => r.period === 1)?.days['จันทร์'];
  assert.ok(mondayP1);
  assert.equal(mondayP1.subjectCode, 'ส23105');
  assert.equal(mondayP1.classroom, 'ม.3/9');
  assert.equal(mondayP1.room, '233');
});

test('SCHEDULE_DAYS and SCHEDULE_PERIODS cover all 5 weekdays and periods 0-8 matching getScheduleSlot', () => {
  assert.equal(SCHEDULE_DAYS.length, 5);
  assert.equal(SCHEDULE_PERIODS.length, 9);
  const tuesP0 = getScheduleSlot(INITIAL_KM_STATE.schedule, 'อังคาร', 0);
  assert.equal(tuesP0?.subjectCode, 'ส20232');
  const wedP8 = getScheduleSlot(INITIAL_KM_STATE.schedule, 'พุธ', 8);
  assert.equal(wedP8?.subjectCode, 'ลูกเสือ ม.2');
});

test('collectHomeActivityPhotos returns deduplicated image attachments up to maxItems', () => {
  const photos = collectHomeActivityPhotos(INITIAL_KM_STATE.topics, 4);
  assert.ok(photos.length <= 4);
  const uniqueUrls = new Set(photos.map((p) => p.url));
  assert.equal(uniqueUrls.size, photos.length);
  for (const photo of photos) {
    assert.ok(photo.topicId.length > 0);
  }
});

test('buildHomeKmCatalogEntries filters across articles, innovations, evaluation, and search text', () => {
  assert.equal(HOME_KM_PILLAR_TABS.length, 4);
  const all = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'all', '');
  assert.equal(all.length, 12);
  assert.ok(all.every((item) => item.evidenceCount > 0));

  const articles = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'articles', '');
  const innovations = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'innovations', '');
  const evaluation = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'evaluation', '');
  assert.equal(articles.length, 4);
  assert.equal(innovations.length, 4);
  assert.equal(evaluation.length, 4);

  const jigsawHits = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'all', 'Jigsaw');
  assert.equal(jigsawHits.length, 1);
  assert.equal(jigsawHits[0].topicId, 'd1-media');

  const paHits = buildHomeKmCatalogEntries(INITIAL_KM_STATE.topics, 'evaluation', '29/30');
  assert.equal(paHits.length, 1);
  assert.equal(paHits[0].topicId, 'd1-supervision');
});

