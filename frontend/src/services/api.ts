import axios from 'axios'

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds for AI generation
})

export interface WireframeRequest {
  prompt: string
  layout_type?: string
  style: string
  width: number
  height: number
  color_scheme?: string
  include_annotations?: boolean
  responsive?: boolean
  use_ai?: boolean
  num_inference_steps?: number
  guidance_scale?: number
}

export interface WireframeComponent {
  type: string
  label: string
  x: number
  y: number
  width: number
  height: number
  properties: Record<string, any>
}

export interface WireframeResponse {
  id: string
  image_base64: string
  svg_code: string
  components: WireframeComponent[]
  metadata: Record<string, any>
  generation_time: number
  layout_type: string
  style: string
}

export interface WireframeStyle {
  id: string
  name: string
  description: string
}

export interface LayoutType {
  id: string
  name: string
  description: string
}

export interface PromptAnalysis {
  layout_type: string
  components: string[]
  style: string
  requirements: Record<string, boolean>
  suggested_width: number
  suggested_height: number
  confidence: number
}

export const generateWireframe = async (request: WireframeRequest): Promise<WireframeResponse> => {
  try {
    const response = await api.post<WireframeResponse>('/generate-wireframe', request)
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to generate wireframe')
  }
}

export const getWireframeStyles = async (): Promise<{ styles: WireframeStyle[] }> => {
  try {
    const response = await api.get<{ styles: WireframeStyle[] }>('/wireframe-styles')
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to fetch wireframe styles')
  }
}

export const getLayoutTypes = async (): Promise<{ layout_types: LayoutType[] }> => {
  try {
    const response = await api.get<{ layout_types: LayoutType[] }>('/layout-types')
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to fetch layout types')
  }
}

export const analyzePrompt = async (prompt: string): Promise<{ analysis: PromptAnalysis; suggestions: any }> => {
  try {
    const response = await api.post('/analyze-prompt', { prompt })
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to analyze prompt')
  }
}

export const getTemplates = async (): Promise<{ templates: any[] }> => {
  try {
    const response = await api.get('/templates')
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to fetch templates')
  }
}

export const getAIStatus = async (): Promise<{ available: boolean; loaded: boolean; device: string }> => {
  try {
    const response = await api.get('/ai/status')
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to get AI status')
  }
}

export const checkHealth = async (): Promise<{ status: string; ai_available: boolean; device: string; mode: string }> => {
  try {
    const response = await api.get('/health')
    return response.data
  } catch (error) {
    console.error('API Error:', error)
    throw new Error('Failed to check API health')
  }
}
