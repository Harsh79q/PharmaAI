import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 60000,
})

export const searchLiterature = (query, maxResults = 8) =>
  api.post('/api/search', { query, max_results: maxResults })

export const summarizeArticle = (pmid, title, abstract) =>
  api.post('/api/summarize', { pmid, title, abstract })

export const chatWithAI = (message, context = '') =>
  api.post('/api/chat', { message, context })

export const therapeuticRecommendation = (payload) =>
  api.post('/api/therapeutic', payload)

export const analyzePathogen = (payload) =>
  api.post('/api/pathogen', payload)

export const getHealth = () => api.get('/api/health')

export default api
