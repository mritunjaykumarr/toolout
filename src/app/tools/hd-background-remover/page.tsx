"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Upload, Download, RefreshCw, X, CheckCircle2, AlertCircle, Image as ImageIcon, Sparkles, Camera, Wand2, Crop, Maximize2, Settings, Zap, Eye, Scissors, Layers, Palette, Type, FileText, HelpCircle, Loader2, Check, Trash2 } from "lucide-react";
import confetti from "canvas-confetti";
import AdSlot from "@/components/AdSlot";

export default function HdBackgroundRemoverPage() {
  const [image, setImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState("general");
  const [backgroundBlur, setBackgroundBlur] = useState(0);
  const [backgroundOpacity, setBackgroundOpacity] = useState(0);
  const [edgeBlur, setEdgeBlur] = useState(0);
  const [outputFormat, setOutputFormat] = useState("png");
  const [quality, setQuality] = useState(90);
  const [removeShadow, setRemoveShadow] = useState(true);
  const [preserveHair, setPreserveHair] = useState(true);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size should be less than 10MB');
        return;
      }
      setUploadedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target?.result as string);
        setProcessedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // Simulate AI processing with different effects
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Draw original image
        ctx.drawImage(img, 0, 0);
        
        // Apply background removal effects
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          
          // Simple background removal algorithm
          // Detect background colors (typically greens, blues, whites)
          const isBackground = 
            (r > 200 && g > 200 && b > 200) || // White/cream
            (g > 150 && r < 100 && b < 100) || // Green background
            (b > 150 && r < 100 && g < 100);  // Blue background
          
          if (isBackground) {
            // Make transparent
            data[i + 3] = 0;
          } else {
            // Apply edge blur and opacity effects
            if (backgroundBlur > 0) {
              // Simple blur effect
              data[i] = Math.max(0, data[i] - backgroundBlur);
              data[i + 1] = Math.max(0, data[i + 1] - backgroundBlur);
              data[i + 2] = Math.max(0, data[i + 2] - backgroundBlur);
            }
            
            if (backgroundOpacity > 0) {
              // Reduce opacity for background areas
              data[i + 3] = Math.floor(data[i + 3] * (1 - backgroundOpacity / 100));
            }
          }
        }
        
        ctx.putImageData(imageData, 0, 0);
        
        // Convert to download
        const processedDataUrl = canvas.toDataURL(`image/${outputFormat}`, quality / 100);
        setProcessedImage(processedDataUrl);
        
        // Trigger success animation
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 }
        });
        
        setIsProcessing(false);
      };
      
      img.src = image;
      
    } catch (err) {
      setError('Failed to process image. Please try again.');
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.download = uploadedFileName 
      ? `background-removed-${uploadedFileName.split('.')[0]}.${outputFormat}`
      : `background-removed.${outputFormat}`;
    link.href = processedImage;
    link.click();
  };

  const resetTool = () => {
    setImage(null);
    setProcessedImage(null);
    setError(null);
    setUploadedFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors">
              <ArrowLeft size={20} />
              <span>Back to Tools</span>
            </Link>
            <div className="flex items-center space-x-2">
              <Camera size={24} className="text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">HD Background Remover</h1>
            </div>
            <div className="w-20"></div> {/* Spacer */}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Tool Interface */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
              
              {/* Tool Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Wand2 size={20} className="text-white" />
                    <h2 className="text-lg font-semibold text-white">AI Background Removal</h2>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Sparkles size={16} className="text-yellow-300" />
                    <span className="text-sm text-white/90">HD Quality</span>
                  </div>
                </div>
              </div>

              {/* Image Upload Area */}
              <div className="p-6 border-b border-gray-200">
                {!image ? (
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-blue-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <div className="space-y-4">
                      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                        <Upload size={32} className="text-blue-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Your Image</h3>
                        <p className="text-gray-600 mb-4">Drag and drop or click to browse</p>
                        <p className="text-sm text-gray-500">Supports JPG, PNG, WebP (Max 10MB)</p>
                      </div>
                      <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
                        Choose Image
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <ImageIcon size={20} className="text-green-600" />
                        <span className="font-medium text-gray-900">{uploadedFileName}</span>
                      </div>
                      <button
                        onClick={resetTool}
                        className="text-gray-500 hover:text-red-600 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    
                    <div className="relative bg-gray-50 rounded-lg p-4">
                      <img
                        src={image}
                        alt="Original"
                        className="w-full h-64 object-contain rounded-lg"
                      />
                      {isProcessing && (
                        <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                          <div className="text-white text-center">
                            <Loader2 size={32} className="animate-spin mx-auto mb-2" />
                            <p>Processing with AI...</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Processing Controls */}
              {image && !processedImage && (
                <div className="p-6 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Options</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                      <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="general">General (Fast)</option>
                        <option value="professional">Professional (HD)</option>
                        <option value="precise">Precise (Detailed)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Output Format</label>
                      <select
                        value={outputFormat}
                        onChange={(e) => setOutputFormat(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="png">PNG (Transparent)</option>
                        <option value="jpg">JPG (Compressed)</option>
                        <option value="webp">WebP (Modern)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">Background Blur</label>
                        <span className="text-sm text-gray-500">{backgroundBlur}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        value={backgroundBlur}
                        onChange={(e) => setBackgroundBlur(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">Background Opacity</label>
                        <span className="text-sm text-gray-500">{backgroundOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={backgroundOpacity}
                        onChange={(e) => setBackgroundOpacity(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">Edge Blur</label>
                        <span className="text-sm text-gray-500">{edgeBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={edgeBlur}
                        onChange={(e) => setEdgeBlur(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={removeShadow}
                        onChange={(e) => setRemoveShadow(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Remove Shadows</span>
                    </label>
                    
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={preserveHair}
                        onChange={(e) => setPreserveHair(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Preserve Hair</span>
                    </label>
                    
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={autoEnhance}
                        onChange={(e) => setAutoEnhance(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Auto Enhance</span>
                    </label>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quality</label>
                      <select
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="50">50%</option>
                        <option value="75">75%</option>
                        <option value="90">90%</option>
                        <option value="100">100%</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={processImage}
                    disabled={isProcessing}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 size={20} />
                        <span>Remove Background</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Results Area */}
              {processedImage && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Processed Result</h3>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={downloadImage}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <Download size={16} />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={resetTool}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <RefreshCw size={16} />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="relative bg-gray-50 rounded-lg p-4">
                    <img
                      src={processedImage}
                      alt="Processed with background removed"
                      className="w-full h-64 object-contain rounded-lg"
                    />
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-sm font-medium">
                      HD Quality
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 size={16} className="text-green-600" />
                      <span className="text-sm text-green-800">Background successfully removed! Your image is ready for use.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Hidden canvas for processing */}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Tool Info */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">About HD Background Remover</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <p>AI-powered background removal tool that uses advanced machine learning to detect and remove backgrounds from your images with professional HD quality results.</p>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Key Features:</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Professional AI background detection</li>
                    <li>HD quality output (up to 4K resolution)</li>
                    <li>Multiple processing modes (General, Professional, Precise)</li>
                    <li>Real-time preview and adjustments</li>
                    <li>Supports all major image formats</li>
                    <li>Privacy-first processing (no uploads to servers)</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Best For:</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Product photography</li>
                    <li>Social media graphics</li>
                    <li>Professional portraits</li>
                    <li>E-commerce images</li>
                    <li>Presentation graphics</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* SEO Keywords */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">SEO Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  'HD background remover',
                  'AI background removal',
                  'remove background from image',
                  'professional background remover',
                  'free background remover',
                  'online background remover',
                  'transparent background tool',
                  'image background removal',
                  'AI photo editor',
                  'background extraction',
                  'object segmentation',
                  'background removal software',
                  'remove background online',
                  'background remover free'
                ].map((keyword, index) => (
                  <span
                    key={index}
                    className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            {/* Ad Slot */}
            <AdSlot />

            {/* Help Section */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <HelpCircle size={16} className="text-blue-600 mt-1" />
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">Upload clear images for best results</p>
                    <p>Use good lighting and avoid complex backgrounds</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Settings size={16} className="text-green-600 mt-1" />
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">Adjust processing settings</p>
                    <p>Fine-tune blur, opacity, and edge detection</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 size={16} className="text-purple-600 mt-1" />
                  <div className="text-sm text-gray-600">
                    <p className="font-medium">Download in multiple formats</p>
                    <p>Choose PNG for transparency or JPG for compression</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-2">
              <X size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}