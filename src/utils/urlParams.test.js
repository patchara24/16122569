import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_KM_STATE } from '../data/seedData.js';
import { DRIVE_FOLDERS_CONFIG } from './driveAlbums.js';
import {
  buildAppUrl,
  normalizeDriveTabParam,
  normalizeSectionParam,
  parseAppParams,
  parseBooleanParam,
  resolveFolderParam,
} from './urlParams.js';

test('parseBooleanParam parses standard embed flags safely', () => {
  assert.equal(parseBooleanParam('1'), true);
  assert.equal(parseBooleanParam('true'), true);
  assert.equal(parseBooleanParam('YES'), true);
  assert.equal(parseBooleanParam('0'), false);
  assert.equal(parseBooleanParam('false'), false);
  assert.equal(parseBooleanParam(''), false);
});

test('parseAppParams resolves topic, page, hash fallback, embed blocking, and drive params', () => {
  const topics = INITIAL_KM_STATE.topics;
  const folders = DRIVE_FOLDERS_CONFIG.folders;

  const byTopic = parseAppParams({
    search: '?topic=d1-lesson-plan&embed=1&folder=1',
    topics,
    folders,
  });
  assert.equal(byTopic.activeSection, 'topic-view');
  assert.equal(byTopic.activeTopicId, 'd1-lesson-plan');
  assert.equal(byTopic.embedMode, true);
  assert.equal(byTopic.folderIndex, 1);

  const byPage = parseAppParams({
    search: '?page=drive-docs-images&tab=part2&q=PA',
    topics,
    folders,
  });
  assert.equal(byPage.activeSection, 'drive-docs-images');
  assert.equal(byPage.driveTab, 'part2');
  assert.equal(byPage.searchQuery, 'PA');
  assert.equal(byPage.embedMode, false);

  const blockedAdminInEmbed = parseAppParams({
    search: '?page=workspace-sync&embed=1',
    topics,
    folders,
  });
  assert.equal(blockedAdminInEmbed.embedMode, true);
  assert.equal(blockedAdminInEmbed.activeSection, 'home');

  const hashFallback = parseAppParams({
    hash: '#profile-schedule',
    topics,
    folders,
  });
  assert.equal(hashFallback.activeSection, 'home-schedule');

  const topicHashFallback = parseAppParams({
    hash: '#topic=d1-lesson-plan',
    topics,
    folders,
  });
  assert.equal(topicHashFallback.activeSection, 'topic-view');
  assert.equal(topicHashFallback.activeTopicId, 'd1-lesson-plan');
});

test('parseAppParams validates api/scriptUrl strictly as HTTPS Apps Script URL', () => {
  const invalidHttp = parseAppParams({
    search: '?api=http://script.google.com/macros/s/abc/exec',
  });
  assert.equal(invalidHttp.apiUrl, '');
  assert.ok(invalidHttp.apiError);

  const validApi = parseAppParams({
    search: '?api=https://script.google.com/macros/s/AKfycb123/exec',
  });
  assert.equal(validApi.apiUrl, 'https://script.google.com/macros/s/AKfycb123/exec');
  assert.equal(validApi.apiError, '');

  const gasParamsBridge = parseAppParams({
    search: '',
    gasParams: { page: 'dashboard2', embed: '1' },
  });
  assert.equal(gasParamsBridge.activeSection, 'dashboard');
  assert.equal(gasParamsBridge.embedMode, true);
});

test('buildAppUrl constructs clean Google Sites embed URLs and omits blocked admin sections', () => {
  const topicUrl = buildAppUrl({
    baseUrl: 'https://km.example.com/',
    topic: 'syllabus-s22107-s23105',
    embed: true,
  });
  assert.equal(topicUrl, 'https://km.example.com/?topic=syllabus-s22107-s23105&embed=1');

  const driveTab2Url = buildAppUrl({
    baseUrl: 'https://km.example.com/',
    page: 'drive-docs-images',
    tab: 'part2',
    embed: true,
  });
  assert.equal(driveTab2Url, 'https://km.example.com/?page=drive-docs-images&tab=part2&embed=1');

  const adminBlocked = buildAppUrl({
    baseUrl: 'https://km.example.com/',
    page: 'google-sites',
    embed: true,
  });
  assert.equal(adminBlocked, 'https://km.example.com/?embed=1');

  assert.equal(normalizeSectionParam('profile-schedule', false), 'home-schedule');
  assert.equal(normalizeDriveTabParam('photos'), 'part2');
});

test('resolveFolderParam handles folder indices, Drive folder IDs, and invalid values safely', () => {
  const folders = DRIVE_FOLDERS_CONFIG.folders;
  const byIdx = resolveFolderParam('0', folders);
  assert.equal(byIdx.folderIndex, 0);
  assert.equal(byIdx.folderId, folders[0].docFolderId);

  const byDriveId = resolveFolderParam(folders[1].imgFolderId, folders);
  assert.equal(byDriveId.folderIndex, 1);
  assert.equal(byDriveId.folderId, folders[1].imgFolderId);

  const byUnknownDriveId = resolveFolderParam('1AbCdEfGhIjKlMnOpQrStUvWxYz', folders);
  assert.equal(byUnknownDriveId.folderIndex, null);
  assert.equal(byUnknownDriveId.folderId, '1AbCdEfGhIjKlMnOpQrStUvWxYz');

  const outOfRange = resolveFolderParam('999', folders);
  assert.deepEqual(outOfRange, { folderIndex: null, folderId: '' });

  const invalid = resolveFolderParam('bad!', folders);
  assert.deepEqual(invalid, { folderIndex: null, folderId: '' });

  const devApi = parseAppParams({
    search: '?api=https://script.google.com/macros/s/AKfycbTest123/dev&folder=' + encodeURIComponent(folders[0].docFolderId),
    folders,
  });
  assert.equal(devApi.apiUrl, 'https://script.google.com/macros/s/AKfycbTest123/dev');
  assert.equal(devApi.folderIndex, 0);
  assert.equal(devApi.folderId, folders[0].docFolderId);
});
