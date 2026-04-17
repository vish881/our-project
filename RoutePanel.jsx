export default function RoutePanel({ road, onClose }) {
  if (!road) return null;
  return (
    <div style={{ position: 'fixed', bottom: '20px', left: '20px', right: '20px', background: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0', zIndex: 500 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong>Route details for {road}</strong>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
      </div>
      <p>Estimated travel time: 20 min</p>
    </div>
  );
}