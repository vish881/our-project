import { useState } from 'react';

export default function ReportModal({ onClose, onSubmit }) {
  const [desc, setDesc] = useState('');
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'white', padding: '24px', borderRadius: '16px', width: '400px' }}>
        <h3>Report Incident</h3>
        <textarea rows="3" style={{ width: '100%', padding: '8px', margin: '12px 0', border: '1px solid #ccc', borderRadius: '8px' }} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Describe incident..." />
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={onClose}>Cancel</button>
          <button onClick={() => { onSubmit(desc); onClose(); }} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Submit</button>
        </div>
      </div>
    </div>
  );
}