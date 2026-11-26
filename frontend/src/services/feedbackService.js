import api from './api'

export const feedbackService = {
  // Public
  getPublicFeedbacks: () => api.get('/user/feedbacks'),

  // Admin
  getAllFeedbacksAdmin: () => api.get('/admin/feedbacks'),
  createFeedback: (data) => api.post('/admin/feedbacks', data),
  updateFeedback: (id, data) => api.put(`/admin/feedbacks/${id}`, data),
  deleteFeedback: (id) => api.delete(`/admin/feedbacks/${id}`),
}

export default feedbackService
