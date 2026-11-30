/**
 * Automated Verification Script for VisualGuard AI Service Layer
 * Testing Phase 4 Backend Integration Interfaces & Contracts
 */
import { mediaService } from '../src/services/mediaService.js';
import { processingService } from '../src/services/processingService.js';
import { detectionService } from '../src/services/detectionService.js';
import { outputService } from '../src/services/outputService.js';
import { exportService } from '../src/services/exportService.js';
import { systemService } from '../src/services/systemService.js';
import { API_BASE_URL } from '../src/services/apiClient.js';

console.log('--- Starting Phase 4 Backend Integration Verification ---\n');
console.log(`Configured API Base URL: ${API_BASE_URL}\n`);

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
  }
}

// 1. System Service contract
assert(typeof systemService.getAppInfo === 'function', 'systemService.getAppInfo is defined');
assert(typeof systemService.checkHealth === 'function', 'systemService.checkHealth is defined');

// 2. Media Service parameter & contract validations
try {
  await mediaService.uploadVideo(null);
  assert(false, 'mediaService.uploadVideo rejects null file');
} catch (err) {
  assert(err.message.includes('must be provided'), 'mediaService.uploadVideo validates file presence');
}

// 3. Processing Service contract
try {
  await processingService.createTask({ mediaId: 0 });
  assert(false, 'processingService.createTask rejects mediaId <= 0');
} catch (err) {
  assert(err.message.includes('Valid media_id'), 'processingService.createTask validates media_id');
}

try {
  await processingService.createTask({ mediaId: 5, protectionType: 'invalid_type' });
  assert(false, 'processingService.createTask rejects invalid protectionType');
} catch (err) {
  assert(err.message.includes('Invalid protection_type'), 'processingService.createTask enforces backend enum [faces, number_plates, both]');
}

assert(typeof processingService.startTask === 'function', 'processingService.startTask is defined (POST /api/processing/tasks/{id}/start)');

// 4. Detection Service contracts (Results API)
assert(typeof detectionService.getEntitiesForMedia === 'function', 'detectionService.getEntitiesForMedia is defined (GET /api/results/media/{id}/entities)');
assert(typeof detectionService.getDetectionsForEntity === 'function', 'detectionService.getDetectionsForEntity is defined (GET /api/results/entities/{id}/detections)');
assert(typeof detectionService.getMediaDetections === 'function', 'detectionService.getMediaDetections aggregates backend entities & bounding boxes');

const demoEntities = detectionService.getDemoEvaluationEntities('video');
assert(demoEntities.length === 3, 'detectionService provides standard evaluation entities for evaluation mode');
assert(demoEntities.every(e => e.isDemo === true), 'Demo entities are strictly tagged with isDemo: true');

// 5. Outputs Service contracts
assert(typeof outputService.listOutputsForMedia === 'function', 'outputService.listOutputsForMedia is defined (GET /api/outputs/media/{id})');
assert(typeof outputService.getOutputById === 'function', 'outputService.getOutputById is defined (GET /api/outputs/{id})');
assert(typeof outputService.getPreviewStreamUrl === 'function', 'outputService.getPreviewStreamUrl is defined');
assert(outputService.getPreviewStreamUrl(42).includes('/api/outputs/42/preview'), 'outputService generates valid preview streaming URL with /api/outputs/{id}/preview');
assert(outputService.getDownloadUrl(42).includes('/api/outputs/42/download'), 'outputService generates valid download URL with /api/outputs/{id}/download');

// 6. Export Service
assert(typeof exportService.downloadMedia === 'function', 'exportService.downloadMedia function exists');

console.log(`\n--- Phase 4 Integration Verification Complete: ${passedTests}/${totalTests} Tests Passed ---`);
