
import React, { useState, useEffect, useRef } from 'react';
import { Note, Message, ImageSize } from './types';
import { getGeminiResponse, analyzeTheoryQuery, generateTheoryImage } from './services/geminiService';
import PianoRoll from './components/PianoRoll';
import TheoryCircle from './components/TheoryCircle';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Welcome to HarmoniViz! Ask me about any scale, chord, or musical concept. Try "Show me a C Major 7 chord" or "Generate an artistic image of Jazz Harmony".' }
  ]);
  const [activeNotes, setActiveNotes] = useState<string[]>([]);
  const [currentTheory, setCurrentTheory] = useState<any>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [selectedSize, setSelectedSize] = useState<ImageSize>('1K');
  const [isLoading, setIsLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleApiKeyCheck = async () => {
     // For normal Gemini 3 Pro usage, the key is expected via env.
     // If the user tries to use image generation, they must have configured it.
     if (typeof window.aistudio !== 'undefined') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await window.aistudio.openSelectKey();
        }
     }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    const userMsg = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      // 1. Check if it's an image request
      if (userMsg.toLowerCase().includes('generate image') || userMsg.toLowerCase().includes('visualize artistically')) {
        await handleApiKeyCheck();
        setIsGeneratingImage(true);
        const imageUrl = await generateTheoryImage(userMsg, selectedSize);
        if (imageUrl) {
            setMessages(prev => [...prev, { role: 'model', text: `Here is the visual representation of "${userMsg}" in ${selectedSize} resolution.`, image: imageUrl }]);
        } else {
            setMessages(prev => [...prev, { role: 'model', text: 'I encountered an issue generating that image. Please check your API billing or project settings.' }]);
        }
        setIsGeneratingImage(false);
      } else {
        // 2. Extract theory data if possible
        const analysis = await analyzeTheoryQuery(userMsg);
        if (analysis.notes && analysis.notes.length > 0) {
            setActiveNotes(analysis.notes);
            setCurrentTheory(analysis);
        }

        // 3. Get text response
        const history = messages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }));
        const responseText = await getGeminiResponse(userMsg, history);
        setMessages(prev => [...prev, { role: 'model', text: responseText || "I'm sorry, I couldn't process that." }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Error: Could not reach the maestro. Please check your connection or API key.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Visualization Area */}
      <div className="w-full md:w-1/2 lg:w-2/3 p-6 flex flex-col gap-6 overflow-y-auto">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              HarmoniViz
            </h1>
            <p className="text-slate-500 text-sm">AI Music Theory & Visualization Engine</p>
          </div>
          <div className="flex gap-2">
             <select 
                value={selectedSize} 
                onChange={(e) => setSelectedSize(e.target.value as ImageSize)}
                className="bg-white border border-slate-200 text-xs rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-indigo-500"
             >
                <option value="1K">1K</option>
                <option value="2K">2K</option>
                <option value="4K">4K</option>
             </select>
          </div>
        </header>

        <main className="flex-1 flex flex-col gap-6">
          {/* Main Visualization Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 shadow-sm flex flex-col items-center">
              <h3 className="text-sm font-semibold text-slate-400 mb-4 self-start uppercase tracking-wider">Interval Circle</h3>
              <TheoryCircle activeNotes={activeNotes} />
            </div>

            <div className="glass-panel rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wider">Piano Roll</h3>
              <PianoRoll activeNotes={activeNotes} />
              {currentTheory && (
                <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                  <h4 className="text-indigo-900 font-bold">{currentTheory.root} {currentTheory.name}</h4>
                  <p className="text-indigo-700 text-sm">Notes: {activeNotes.join(', ')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Prompt Suggestions */}
          <div className="flex flex-wrap gap-2">
            {['C Major Scale', 'F Minor Pentatonic', 'G7 Chord', 'Circle of Fifths image'].map(suggestion => (
              <button
                key={suggestion}
                onClick={() => { setQuery(suggestion); }}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 transition-all"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </main>
      </div>

      {/* Chat Area */}
      <div className="w-full md:w-1/2 lg:w-1/3 bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">AI</div>
          <h2 className="font-semibold text-slate-700">Theory Chatbot</h2>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30"
        >
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
              }`}>
                {msg.text}
                {msg.image && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 shadow-lg">
                        <img src={msg.image} alt="Generated Theory Visualization" className="w-full h-auto object-cover" />
                    </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-3 shadow-sm">
                <div className="flex gap-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type your theory question..."
            className="flex-1 px-4 py-2 bg-slate-100 rounded-full border-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:bg-slate-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      </div>

      {isGeneratingImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 max-w-sm text-center">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <h2 className="text-xl font-bold text-slate-800">Composing your vision...</h2>
            <p className="text-slate-500 text-sm">Our AI maestro is painting a custom visualization. This usually takes a few seconds.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
