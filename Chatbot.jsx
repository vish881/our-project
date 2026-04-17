import { useState, useRef, useEffect } from 'react';

const API_URL = '/api/chat';

export default function TrafficChatbot({ mapRef }) {
  const [messages, setMessages] = useState([
    { role: 'bot', content: '🚦 Hi! I\'m SmartTraffic AI. Ask me about live traffic, or click "Find Best Path" to see a route on the map.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [loadingRoute, setLoadingRoute] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Send message to backend
  const sendMessage = async (userMessage) => {
    if (!userMessage.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await response.json();
      const botReply = data.reply || data.message || 'Sorry, I could not process that.';
      setMessages(prev => [...prev, { role: 'bot', content: botReply }]);
    } catch (error) {
      console.error('Chat API error:', error);
      setMessages(prev => [...prev, { role: 'bot', content: '⚠️ Network error. Make sure backend is running.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Geocode place name to lat/lng using Nominatim (free)
  const geocode = async (place) => {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place)}&format=json&limit=1`);
    const data = await res.json();
    if (data && data[0]) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
    throw new Error(`Location "${place}" not found`);
  };

  // Handle "Find Best Path" button click
  const handleFindPath = async () => {
    if (!startLocation || !endLocation) {
      alert('Please enter both start and end locations');
      return;
    }
    setLoadingRoute(true);
    try {
      const startCoords = await geocode(startLocation);
      const endCoords = await geocode(endLocation);
      if (mapRef && mapRef.current) {
        mapRef.current.drawRoute(startCoords, endCoords);
        setMessages(prev => [...prev, 
          { role: 'user', content: `Find best path from ${startLocation} to ${endLocation}` },
          { role: 'bot', content: `✅ Route drawn on map from **${startLocation}** to **${endLocation}**. Check the map for directions!` }
        ]);
      } else {
        alert('Map not ready. Please open the Map tab first.');
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingRoute(false);
      setShowRouteModal(false);
      setStartLocation('');
      setEndLocation('');
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f9fafb', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      {/* Chat messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '75%',
              background: msg.role === 'user' ? '#0b2b40' : '#eef2ff',
              color: msg.role === 'user' ? 'white' : '#1e293b',
              padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
              fontSize: '14px',
              lineHeight: '1.4',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              {msg.content.split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ background: '#eef2ff', padding: '10px 16px', borderRadius: '18px', display: 'flex', gap: '4px' }}>
              <span style={{ animation: 'blink 1.4s infinite' }}>●</span>
              <span style={{ animation: 'blink 1.4s infinite 0.2s' }}>●</span>
              <span style={{ animation: 'blink 1.4s infinite 0.4s' }}>●</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick reply buttons */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px', borderTop: '1px solid #e2e8f0', background: 'white' }}>
        <button onClick={() => setShowRouteModal(true)} style={{ background: '#10b981', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '24px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
          🗺️ Find Best Path
        </button>
        <button onClick={() => sendMessage('Traffic summary')} style={{ background: '#eef2ff', border: 'none', padding: '8px 16px', borderRadius: '24px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>
          📊 Summary
        </button>
        <button onClick={() => sendMessage('Predictive analysis next 60 mins')} style={{ background: '#eef2ff', border: 'none', padding: '8px 16px', borderRadius: '24px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>
          🔮 Predictive
        </button>
      </div>

      {/* Input area */}
      <div style={{ display: 'flex', padding: '12px', background: 'white', borderTop: '1px solid #e2e8f0', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
          placeholder="Ask me about traffic, routes, or incidents..."
          style={{ flex: 1, padding: '10px 16px', borderRadius: '24px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
        />
        <button onClick={() => sendMessage(input)} style={{ background: '#0b2b40', color: 'white', border: 'none', width: '40px', borderRadius: '24px', cursor: 'pointer', fontSize: '16px' }}>
          ➤
        </button>
      </div>

      {/* Route Modal */}
      {showRouteModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
        }}>
          <div style={{ background: 'white', padding: '24px', borderRadius: '20px', width: '340px', boxShadow: '0 20px 35px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '20px' }}>🗺️ Find Best Path</h3>
            <input
              type="text"
              placeholder="Start location (e.g., Connaught Place)"
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '12px', border: '1px solid #cbd5e1', borderRadius: '12px', fontSize: '14px' }}
            />
            <input
              type="text"
              placeholder="End location (e.g., India Gate)"
              value={endLocation}
              onChange={(e) => setEndLocation(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '20px', border: '1px solid #cbd5e1', borderRadius: '12px', fontSize: '14px' }}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowRouteModal(false)} style={{ padding: '8px 20px', background: '#e2e8f0', border: 'none', borderRadius: '30px', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleFindPath} disabled={loadingRoute} style={{ padding: '8px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '30px', cursor: 'pointer', fontWeight: '500' }}>
                {loadingRoute ? 'Loading...' : 'Draw Route'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global animation keyframes */}
      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}