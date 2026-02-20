import { useState } from 'react';
import axios from 'axios';
import { Sparkles, Loader2, Download, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:8000/generate', {
        prompt: prompt
      });
      setImage(response.data.image);
    } catch (err) {
      console.error(err);
      setError('Failed to generate image. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${image}`;
    link.download = `sdxl-generation-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container">
      <div className="gradient-bg"></div>
      
      <header className="header">
        <motion.div
          className="header-content"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>SDXL Studio</h1>
          <p>AI-Powered Image Generation</p>
        </motion.div>
        
        <motion.div 
          className="badge"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          Stable Diffusion XL
        </motion.div>
      </header>

      <main className="main-content">
        <div className="content-grid">
          <motion.div 
            className="image-section"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className="image-container">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    className="loading-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Loader2 className="loading-icon" />
                    <p>Generating your masterpiece...</p>
                  </motion.div>
                ) : image ? (
                  <motion.div
                    key="image"
                    className="image-wrapper"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4 }}
                  >
                    <img 
                      src={`data:image/png;base64,${image}`} 
                      alt="Generated" 
                      className="generated-image"
                    />
                    <button 
                      className="download-button"
                      onClick={handleDownload}
                      title="Download Image"
                    >
                      <Download size={20} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    className="placeholder-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <ImageIcon size={64} strokeWidth={1.5} />
                    <p>Your generated image will appear here</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div 
            className="controls-section"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <div className="controls-card">
              <h2>Create Something Amazing</h2>
              
              <AnimatePresence>
                {error && (
                  <motion.div 
                    className="error-message"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="input-group">
                <label htmlFor="prompt">Describe your vision</label>
                <textarea 
                  id="prompt"
                  className="prompt-textarea" 
                  placeholder="A futuristic city at sunset, cyberpunk style..." 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                />
              </div>

              <button 
                className="generate-button" 
                onClick={handleGenerate}
                disabled={loading || !prompt}
              >
                {loading ? (
                  <>
                    <Loader2 className="button-icon spinning" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="button-icon" />
                    <span>Generate Image</span>
                  </>
                )}
              </button>

              <div className="specs-grid">
                <div className="spec-item">
                  <span className="spec-label">Resolution</span>
                  <span className="spec-value">512×512</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Steps</span>
                  <span className="spec-value">22</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Guidance</span>
                  <span className="spec-value">7.5</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

     
    </div>
  );
}

export default App;
