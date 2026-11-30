import apiClient from './apiClient.js';

/**
 * Processing Task Service
 * Manages privacy protection processing tasks via the FastAPI backend.
 * Directly integrates with backend/app/routes/processing.py:
 *   - POST /api/processing/tasks
 *   - POST /api/processing/tasks/{task_id}/start
 *   - GET  /api/processing/tasks/{task_id}
 *   - GET  /api/processing/tasks
 *   - POST /api/processing/tasks/{task_id}/progress
 */
export const processingService = {
  /**
   * Create a new video processing task in the backend
   * Endpoint: POST /api/processing/tasks
   * 
   * Strict Backend Schema (ProcessingTaskCreate):
   *   - media_id: number (must be > 0)
   *   - protection_type: "faces" | "number_plates" | "both"
   *   - blur_intensity: number between 0.0 and 100.0 (optional)
   *   - image_size: number (640 or 960)
   * 
   * @param {Object} params
   * @param {number} params.mediaId - Primary key ID in Media table
   * @param {"faces" | "number_plates" | "both"} params.protectionType - Target object type
   * @param {number} [params.blurIntensity] - Blur intensity (0 - 100)
   * @param {number} [params.imageSize] - Inference resolution (640 or 960)
   * @returns {Promise<Object>} ProcessingTaskResponse
   */
  async createTask({ mediaId, protectionType = 'both', blurIntensity = 25.0, imageSize = 640 }) {
    if (!mediaId || mediaId <= 0) {
      throw new Error('Valid media_id must be provided to create a processing task.');
    }

    const validTypes = ['faces', 'number_plates', 'both'];
    if (!validTypes.includes(protectionType)) {
      throw new Error(`Invalid protection_type: ${protectionType}. Allowed values: ${validTypes.join(', ')}`);
    }

    const payload = {
      media_id: parseInt(mediaId, 10),
      protection_type: protectionType,
    };

    if (blurIntensity !== undefined && blurIntensity !== null) {
      payload.blur_intensity = parseFloat(blurIntensity);
    }

    if (imageSize) {
      payload.image_size = parseInt(imageSize, 10);
    }

    const response = await apiClient.post('/api/processing/tasks', payload);
    return response.data;
  },

  /**
   * Start a pending processing task in the backend
   * Endpoint: POST /api/processing/tasks/{task_id}/start
   * 
   * Transitions task from 'pending' -> 'processing'.
   * 
   * @param {number} taskId - Processing task ID
   * @returns {Promise<Object>} ProcessingTaskResponse
   */
  async startTask(taskId) {
    if (!taskId) {
      throw new Error('A valid taskId is required to start processing.');
    }
    const response = await apiClient.post(`/api/processing/tasks/${taskId}/start`);
    return response.data;
  },

  /**
   * Retrieve status and progress for a specific processing task
   * Endpoint: GET /api/processing/tasks/{task_id}
   * 
   * @param {number} taskId - Processing task ID
   * @returns {Promise<Object>} ProcessingTaskResponse (status: "pending" | "processing" | "completed" | "failed", progress: float)
   */
  async getTaskById(taskId) {
    if (!taskId) {
      throw new Error('A valid taskId is required.');
    }

    const response = await apiClient.get(`/api/processing/tasks/${taskId}`);
    return response.data;
  },

  /**
   * Retrieve a paginated list of all processing tasks (newest first)
   * Endpoint: GET /api/processing/tasks
   * 
   * @param {number} skip - Number of records to skip
   * @param {number} limit - Maximum records to return
   * @returns {Promise<{ total: number, items: Array }>} ProcessingTaskListResponse
   */
  async listTasks(skip = 0, limit = 50) {
    const response = await apiClient.get(`/api/processing/tasks?skip=${skip}&limit=${limit}`);
    return response.data;
  },
};

export default processingService;
