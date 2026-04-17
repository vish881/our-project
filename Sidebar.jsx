export default function Sidebar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'map', label: 'Map', icon: '🗺️' },
    { id: 'routes', label: 'Routes', icon: '🛣️' },
    { id: 'chatbot', label: 'Chat', icon: '🤖' }
  ];
  return (
    <div style={{ width: '80px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px' }}>
      {tabs.map(tab => (
        <div key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ padding: '12px', margin: '4px 0', borderRadius: '12px', cursor: 'pointer', background: activeTab === tab.id ? '#e2e8f0' : 'transparent', textAlign: 'center', width: '60px' }}>
          <div style={{ fontSize: '24px' }}>{tab.icon}</div>
          <div style={{ fontSize: '10px', marginTop: '4px' }}>{tab.label}</div>
        </div>
      ))}
    </div>
  );
}