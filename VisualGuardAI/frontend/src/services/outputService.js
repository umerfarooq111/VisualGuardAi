import apiClient, { API_BASE_URL } from './apiClient.js';

/**
 * Output Service
 * Directly integrates with backend routes in backend/app/routes/results.py:
 *   - GET    /api/results/media/{media_id}/processed
 *   - GET    /api/results/tasks/{task_id}/processed
 *   - GET    /api/results/processed/{processed_id}
 *   - GET    /api/results/processed/{processed_id}/preview
 *   - GET    /api/results/processed/{processed_id}/download
 */
export const outputService = {
  /**
   * List all processed outputs for a given media record
   * Endpoint: GET /api/results/media/{media_id}/processed
   * 
   * @param {number} mediaId - Primary key ID in Media table
   * @param {number} [skip=0]
   * @param {number} [limit=20]
   * @returns {Promise<{ total: number, items: Array }>}
   */
  async listOutputsForMedia(mediaId, skip = 0, limit = 20) {
    if (!mediaId) {
      throw new Error('A valid mediaId is required to list outputs.');
    }
    try {
      const response = await apiClient.get(`/api/results/media/${mediaId}/processed?skip=${skip}&limit=${limit}`);
      return response.data;
    } catch {
      const fallback = await apiClient.get(`/api/outputs/media/${mediaId}?skip=${skip}&limit=${limit}`);
      return fallback.data;
    }
  },

  /**
   * List outputs belonging to a specific processing task run
   * Endpoint: GET /api/results/tasks/{task_id}/processed
   * 
   * @param {number} taskId
   * @returns {Promise<{ total: number, items: Array }>}
   */
  async listOutputsForTask(taskId) {
    if (!taskId) {
      throw new Error('A valid taskId is required.');
    }
    const response = await apiClient.get(`/api/results/tasks/${taskId}/processed`);
    return response.data;
  },

  /**
   * Get metadata for a specific processed media record
   * Endpoint: GET /api/results/processed/{processed_id}
   * 
   * @param {number} processedId
   * @returns {Promise<Object>} ProcessedMediaResponse
   */
  async getOutputById(processedId) {
    if (!processedId) {
      throw new Error('A valid processedId is required.');
    }
    const response = await apiClient.get(`/api/results/processed/${processedId}`);
    return response.data;
  },

  /**
   * Return the direct streaming preview URL for the HTML5 video player / image.
   * Endpoint: GET /api/results/processed/{processed_id}/preview
   * 
   * @param {number} processedId
   * @returns {string} Fully qualified stream URL
   */
  getPreviewStreamUrl(processedId) {
    if (!processedId) return '';
    return `${API_BASE_URL}/api/results/processed/${processedId}/preview`;
  },

  /**
   * Return the direct file download URL.
   * Endpoint: GET /api/results/processed/{processed_id}/download
   * 
   * @param {number} processedId
   * @returns {string} Fully qualified download URL
   */
  getDownloadUrl(processedId) {
    if (!processedId) return '';
    return `${API_BASE_URL}/api/results/processed/${processedId}/download`;
  },

  /**
   * Delete a processed output record
   * Endpoint: DELETE /api/outputs/{processed_id}
   */
  async deleteOutput(processedId) {
    if (!processedId) {
      throw new Error('A valid processedId is required.');
    }
    const response = await apiClient.delete(`/api/outputs/${processedId}`);
    return response.data;
  },
};

export default outputService;
