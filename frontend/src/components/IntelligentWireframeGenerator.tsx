import { useState, useEffect } from 'react'
import { Loader2, Download, Wand2, Brain, Eye, Settings, Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import { 
  generateWireframe, 
  getWireframeStyles, 
  getLayoutTypes, 
  analyzePrompt,
  getAIStatus,
  WireframeResponse,
  WireframeStyle,
  LayoutType,
  PromptAnalysis
} from '../services/api'

export default function IntelligentWireframeGenerator() {
  // State management
  const [prompt, setPrompt] = useState('')
  const [selectedLayoutType, setSelectedLayoutType] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('low-fi')
  const [width, setWidth] = useState(1200)
  const [height, setHeight] = useState(800)
  const [useAI, setUseAI] = useState(true)
  const [includeAnnotations, setIncludeAnnotations] = useState(true)
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  
  // Data states
  const [wireframe, setWireframe] = useState<WireframeResponse | null>(null)
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null)
  const [styles, setStyles] = useState<WireframeStyle[]>([])
  const [layoutTypes, setLayoutTypes] = useState<LayoutType[]>([])
  const [aiStatus, setAiStatus] = useState<{ available: boolean; loaded: boolean; device: string } | null>(null)
  
  // UI state
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [activeTab, setActiveTab] = useState<'preview' | 'components' | 'metadata'>('preview')

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [stylesData, layoutsData, aiStatusData] = await Promise.all([
          getWireframeStyles(),
          getLayoutTypes(),
          getAIStatus()
        ])
        
        setStyles(stylesData.styles)
        setLayoutTypes(layoutsData.layout_types)
        setAiStatus(aiStatusData)
      } catch (error) {
        console.error('Failed to load initial data:', error)
        toast.error('Failed to load application data')
      }
    }
    
    loadInitialData()
  }, [])

  // Auto-analyze prompt
  useEffect(() => {
    if (prompt.trim().length > 10) {
      const timeoutId = setTimeout(async () => {
        setIsAnalyzing(true)
        try {
          const result = await analyzePrompt(prompt)
          setAnalysis(result.analysis)
          
          // Auto-apply suggestions
          if (!selectedLayoutType) {
            setSelectedLayoutType(result.suggestions.layout_type)
          }
          if (selectedStyle === 'low-fi') {
            setSelectedStyle(result.suggestions.style)
          }
          if (width === 1200 && height === 800) {
            setWidth(result.suggestions.width)
            setHeight(result.suggestions.height)
          }
        } catch (error) {
          console.error('Failed to analyze prompt:', error)
        } finally {
          setIsAnalyzing(false)
        }
      }, 1000) // Debounce for 1 second
      
      return () => clearTimeout(timeoutId)
    } else {
      setAnalysis(null)
    }
  }, [prompt, selectedLayoutType, selectedStyle, width, height])

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }

    setIsLoading(true)
    try {
      const result = await generateWireframe({
        prompt: prompt.trim(),
        layout_type: selectedLayoutType,
        style: selectedStyle,
        width,
        height,
        include_annotations: includeAnnotations,
        use_ai: useAI && aiStatus?.available,
        num_inference_steps: 20,
        guidance_scale: 7.5
      })
      
      setWireframe(result)
      toast.success(`Wireframe generated in ${result.generation_time.toFixed(2)}s`)
    } catch (error) {
      console.error('Generation error:', error)
      toast.error('Failed to generate wireframe')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadSVG = () => {
    if (!wireframe) return
    
    const blob = new Blob([wireframe.svg_code], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `wireframe-${wireframe.id}.svg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('SVG downloaded!')
  }

  const handleDownloadPNG = () => {
    if (!wireframe) return
    
    const a = document.createElement('a')
    a.href = `data:image/png;base64,${wireframe.image_base64}`
    a.download = `wireframe-${wireframe.id}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    toast.success('PNG downloaded!')
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header with AI Status */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-bold text-gray-900">
            Intelligent Wireframe Generator
          </h2>
          <div className="flex items-center space-x-4">
            {aiStatus && (
              <div className={`flex items-center px-3 py-1 rounded-full text-sm ${
                aiStatus.available 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                <Brain className="w-4 h-4 mr-1" />
                {aiStatus.available ? 'AI Enhanced' : 'Algorithmic Mode'}
              </div>
            )}
          </div>
        </div>
        
        <p className="text-gray-600">
          Describe your wireframe in natural language and watch as our intelligent system 
          analyzes your requirements and generates professional wireframes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Describe Your Wireframe
            </h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                  Natural Language Prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., E-commerce product page with image gallery, price, reviews, and add to cart button"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                />
                {isAnalyzing && (
                  <div className="flex items-center mt-2 text-sm text-blue-600">
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    Analyzing prompt...
                  </div>
                )}
              </div>

              {/* Smart Suggestions */}
              {analysis && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Brain className="w-4 h-4 mr-2 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">
                      Smart Analysis (Confidence: {(analysis.confidence * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="text-sm text-blue-800 space-y-1">
                    <div>Layout: <span className="font-medium">{analysis.layout_type}</span></div>
                    <div>Components: <span className="font-medium">{analysis.components.slice(0, 3).join(', ')}</span></div>
                    <div>Suggested Size: <span className="font-medium">{analysis.suggested_width}×{analysis.suggested_height}</span></div>
                  </div>
                </div>
              )}

              {/* Layout Type Selection */}
              <div>
                <label htmlFor="layout" className="block text-sm font-medium text-gray-700 mb-2">
                  Layout Type
                </label>
                <select
                  id="layout"
                  value={selectedLayoutType}
                  onChange={(e) => setSelectedLayoutType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Auto-detect</option>
                  {layoutTypes.map((layout) => (
                    <option key={layout.id} value={layout.id}>
                      {layout.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Style Selection */}
              <div>
                <label htmlFor="style" className="block text-sm font-medium text-gray-700 mb-2">
                  Wireframe Style
                </label>
                <select
                  id="style"
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {styles.map((style) => (
                    <option key={style.id} value={style.id}>
                      {style.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Advanced Settings */}
              <div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                >
                  <Settings className="w-4 h-4 mr-1" />
                  Advanced Settings
                </button>
                
                {showAdvanced && (
                  <div className="mt-4 space-y-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Width
                        </label>
                        <input
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Height
                        </label>
                        <input
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={includeAnnotations}
                          onChange={(e) => setIncludeAnnotations(e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">Include component labels</span>
                      </label>
                      
                      {aiStatus?.available && (
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={useAI}
                            onChange={(e) => setUseAI(e.target.checked)}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700">Use AI enhancement</span>
                        </label>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Wand2 className="w-5 h-5 mr-2" />
                )}
                {isLoading ? 'Generating...' : 'Generate Wireframe'}
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {wireframe ? (
            <div className="bg-white rounded-lg shadow-sm border">
              {/* Results Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Generated Wireframe
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {wireframe.components.length} components • {wireframe.layout_type} • {wireframe.style}
                    {wireframe.metadata.ai_enhanced && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        <Brain className="w-3 h-3 mr-1" />
                        AI Enhanced
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleDownloadPNG}
                    className="inline-flex items-center px-3 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    PNG
                  </button>
                  <button
                    onClick={handleDownloadSVG}
                    className="inline-flex items-center px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    SVG
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'preview', label: 'Preview', icon: Eye },
                    { id: 'components', label: 'Components', icon: Layers },
                    { id: 'metadata', label: 'Details', icon: Settings }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <tab.icon className="w-4 h-4 mr-2" />
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'preview' && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Wireframe Preview</h4>
                      <div className="border rounded-lg p-4 bg-gray-50">
                        <img
                          src={`data:image/png;base64,${wireframe.image_base64}`}
                          alt="Generated wireframe"
                          className="w-full h-auto rounded shadow-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-500 flex items-center justify-between">
                      <span>Generated in {wireframe.generation_time.toFixed(3)}s</span>
                      <span>ID: {wireframe.id.slice(0, 8)}...</span>
                    </div>
                  </div>
                )}

                {activeTab === 'components' && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-700">
                      Components ({wireframe.components.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {wireframe.components.map((component, index) => (
                        <div key={index} className="border rounded-lg p-4 bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{component.label}</span>
                            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                              {component.type}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 space-y-1">
                            <div>Position: {component.x}, {component.y}</div>
                            <div>Size: {component.width} × {component.height}</div>
                            {Object.keys(component.properties).length > 0 && (
                              <div>Properties: {Object.keys(component.properties).join(', ')}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'metadata' && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-700">Generation Details</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="font-medium text-gray-700">Generation Method</dt>
                          <dd className="text-gray-600">{wireframe.metadata.generation_method}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-gray-700">Canvas Size</dt>
                          <dd className="text-gray-600">{wireframe.metadata.canvas_size}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-gray-700">Component Count</dt>
                          <dd className="text-gray-600">{wireframe.metadata.component_count}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-gray-700">Generation Time</dt>
                          <dd className="text-gray-600">{wireframe.generation_time.toFixed(3)}s</dd>
                        </div>
                        {wireframe.metadata.prompt_analysis && (
                          <>
                            <div>
                              <dt className="font-medium text-gray-700">Analysis Confidence</dt>
                              <dd className="text-gray-600">
                                {(wireframe.metadata.prompt_analysis.confidence * 100).toFixed(0)}%
                              </dd>
                            </div>
                            <div>
                              <dt className="font-medium text-gray-700">Detected Components</dt>
                              <dd className="text-gray-600">
                                {wireframe.metadata.prompt_analysis.components.slice(0, 3).join(', ')}
                              </dd>
                            </div>
                          </>
                        )}
                      </dl>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <div className="text-gray-400 mb-4">
                <Wand2 className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Ready to Generate
              </h3>
              <p className="text-gray-500">
                Enter a prompt and click "Generate Wireframe" to see the magic happen.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
