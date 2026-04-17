export default function AlertPanel({ newIncident }) {
  return (
    <div style={{ width: '260px', background: 'white', borderLeft: '1px solid #e2e8f0', padding: '16px', overflowY: 'auto' }}>
      <h4 style={{ margin: '0 0 12px 0' }}>🚨 Live Alerts</h4>
      {newIncident && <div style={{ background: '#fee2e2', padding: '8px', borderRadius: '8px', marginBottom: '12px' }}>⚠️ {newIncident}</div>}
      <div style={{ fontSize: '13px', color: '#64748b' }}>No active incidents</div>
    </div>
  );
}