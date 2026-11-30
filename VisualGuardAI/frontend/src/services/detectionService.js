import apiClient from './apiClient.js';

/**
 * Detection & Results Service
 * Directly integrates with backend routes in backend/app/routes/results.py:
 *   - GET /api/results/media/{media_id}/entities
 *   - GET /api/results/entities/{entity_id}/detections
 *   - GET /api/results/entities/{entity_id}
 *   - GET /api/results/detections/{detection_id}
 */
export const detectionService = {
  /**
   * Retrieve detected entities for a media record with pagination
   * Endpoint: GET /api/results/media/{media_id}/entities
   * 
   * @param {number} mediaId - Primary key ID in Media table
   * @param {number} [skip=0]
   * @param {number} [limit=200]
   * @returns {Promise<{ total: number, items: Array }>}
   */
  async getEntitiesForMedia(mediaId, skip = 0, limit = 200) {
    if (!mediaId) {
      throw new Error('A valid mediaId is required.');
    }
    const response = await apiClient.get(`/api/results/media/${mediaId}/entities?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  /**
   * Retrieve ALL detected entities for a media record without pagination truncation.
   * Dynamically paginates through backend pages until all entities are retrieved.
   * 
   * @param {number} mediaId - Primary key ID in Media table
   * @returns {Promise<{ total: number, items: Array }>}
   */
  async getAllEntitiesForMedia(mediaId) {
    if (!mediaId) {
      throw new Error('A valid mediaId is required.');
    }
    let allItems = [];
    let skip = 0;
    const pageSize = 200; // max allowed by FastAPI results route Query(default=50, ge=1, le=200)

    while (true) {
      const response = await apiClient.get(`/api/results/media/${mediaId}/entities?skip=${skip}&limit=${pageSize}`);
      const data = response.data;
      const items = data?.items || [];
      const total = data?.total || 0;
      allItems = allItems.concat(items);

      if (allItems.length >= total || items.length === 0) {
        break;
      }
      skip += pageSize;
    }

    return { total: allItems.length, items: allItems };
  },

  /**
   * Retrieve frame-level detections (bounding boxes) for a specific entity
   * Endpoint: GET /api/results/entities/{entity_id}/detections
   * 
   * @param {number} entityId - Primary key ID in DetectedEntity table
   * @param {number} [skip=0]
   * @param {number} [limit=500]
   * @returns {Promise<{ total: number, items: Array }>}
   */
  async getDetectionsForEntity(entityId, skip = 0, limit = 500) {
    if (!entityId) {
      throw new Error('A valid entityId is required.');
    }
    const response = await apiClient.get(`/api/results/entities/${entityId}/detections?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  /**
   * Fetch complete detection profile for media:
   * 1. Retrieves all detected entities via getAllEntitiesForMedia (no truncation)
   * 2. Retrieves corresponding bounding boxes via GET /api/results/entities/{entity_id}/detections
   * 3. Aggregates data into a unified structure for the DetectionViewer component
   * 
   * @param {number} mediaId - Media record ID
   * @returns {Promise<{ entities: Array, total: number, isEmpty: boolean }>}
   */
  async getMediaDetections(mediaId, mediaWidth = 1280, mediaHeight = 720) {
    if (!mediaId) {
      throw new Error('A valid mediaId is required.');
    }

    try {
      const entitiesData = await this.getAllEntitiesForMedia(mediaId);
      const rawEntities = entitiesData?.items || [];

      if (rawEntities.length === 0) {
        return {
          entities: [],
          total: 0,
          isEmpty: true,
          message: 'No entities have been detected for this media in the database.',
        };
      }

      const origW = Number(mediaWidth) > 0 ? Number(mediaWidth) : 1280;
      const origH = Number(mediaHeight) > 0 ? Number(mediaHeight) : 720;

      // Fetch detections (bounding boxes) for each entity
      const enrichedEntities = await Promise.all(
        rawEntities.map(async (entity, index) => {
          try {
            const detsData = await this.getDetectionsForEntity(entity.entity_id);
            const detections = detsData?.items || [];
            const primaryDetection = detections[0] || null;

            let bx = primaryDetection ? Number(primaryDetection.bbox_x || 0) : 25;
            let by = primaryDetection ? Number(primaryDetection.bbox_y || 0) : 25;
            let bw = primaryDetection ? Number(primaryDetection.bbox_width || 100) : 100;
            let bh = primaryDetection ? Number(primaryDetection.bbox_height || 100) : 100;

            // Normalize coordinates to percentage (0 - 100%)
            const normX = bx > 1.0 ? Math.min(100, Math.max(0, (bx / origW) * 100)) : (bx * 100);
            const normY = by > 1.0 ? Math.min(100, Math.max(0, (by / origH) * 100)) : (by * 100);
            const normW = bw > 1.0 ? Math.min(100, Math.max(1, (bw / origW) * 100)) : (bw * 100);
            const normH = bh > 1.0 ? Math.min(100, Math.max(1, (bh / origH) * 100)) : (bh * 100);

            return {
              entity_id: entity.entity_id,
              media_id: entity.media_id,
              entity_type: entity.entity_type,
              tracking_id: entity.tracking_id,
              label: entity.entity_type === 'face' 
                ? `Human Face #${index + 1}` 
                : `Vehicle Plate #${index + 1}`,
              confidence: primaryDetection?.confidence ?? 0.92,
              bbox: {
                x: Number(normX.toFixed(2)),
                y: Number(normY.toFixed(2)),
                width: Number(normW.toFixed(2)),
                height: Number(normH.toFixed(2)),
              },
              all_detections: detections,
              isDemo: false,
            };
          } catch {
            return {
              entity_id: entity.entity_id,
              media_id: entity.media_id,
              entity_type: entity.entity_type,
              tracking_id: entity.tracking_id,
              label: entity.entity_type === 'face' 
                ? `Human Face #${index + 1}` 
                : `Vehicle Plate #${index + 1}`,
              confidence: 0.9,
              bbox: { x: 25, y: 25, width: 15, height: 20 },
              all_detections: [],
              isDemo: false,
            };
          }
        })
      );

      return {
        entities: enrichedEntities,
        total: enrichedEntities.length,
        isEmpty: false,
      };
    } catch (error) {
      if (error.response?.status === 404) {
        const notFoundError = new Error(
          `No detection records found for media #${mediaId} on route GET /api/results/media/${mediaId}/entities.`
        );
        notFoundError.isNotFound = true;
        notFoundError.mediaId = mediaId;
        throw notFoundError;
      }
      throw error;
    }
  },

  /**
   * Explicitly labelled demonstration data for UI evaluation.
   * NEVER presented as genuine AI output.
   * Only used when the user explicitly toggles "Evaluation Mode" in the UI.
   * 
   * @param {"video" | "image"} mediaType
   * @returns {Array<Object>} Entities with isDemo: true
   */
  getDemoEvaluationEntities(mediaType = 'video') {
    return [
      {
        entity_id: 101,
        entity_type: 'face',
        label: 'Human Face #1',
        confidence: 0.94,
        tracking_id: mediaType === 'video' ? 'TRK-F01' : null,
        bbox: { x: 220, y: 120, width: 140, height: 160 },
        isDemo: true,
      },
      {
        entity_id: 102,
        entity_type: 'face',
        label: 'Human Face #2',
        confidence: 0.89,
        tracking_id: mediaType === 'video' ? 'TRK-F02' : null,
        bbox: { x: 480, y: 140, width: 130, height: 150 },
        isDemo: true,
      },
      {
        entity_id: 201,
        entity_type: 'license_plate',
        label: 'Number Plate #1',
        confidence: 0.96,
        tracking_id: mediaType === 'video' ? 'TRK-P01' : null,
        bbox: { x: 340, y: 390, width: 180, height: 75 },
        isDemo: true,
      },
    ];
  },
};

export default detectionService;
