import React, { useEffect, useState } from 'react';
import * as api from './api/inventory';

export default function Inventory() {
  const [items, setItems] = useState<api.InventoryItem[]>([]);
  const [aiInsight, setAiInsight] = useState('');
  const [loading, setLoading] = useState(false);

  const refreshData = async () => {
    const { data } = await api.getItems();
    setItems(data);
  };

  useEffect(() => { refreshData(); }, []);

  const handleStock = async (id: string, adj: number) => {
    await api.updateStock(id, adj);
    refreshData();
  };

  const handleAI = async () => {
    setLoading(true);
    const { data } = await api.getAIPlan();
    setAiInsight(data.plan);
    setLoading(false);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Smart Inventory</h1>
      
      <button onClick={handleAI} disabled={loading}>
        {loading ? 'Analyzing...' : 'Generate AI Restock Plan'}
      </button>

      {aiInsight && (
        <pre style={{ background: '#f4f4f4', padding: '10px', marginTop: '10px' }}>
          {aiInsight}
        </pre>
      )}

      <table style={{ width: '100%', marginTop: '20px', textAlign: 'left' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Quantity</th>
            <th>Threshold</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} style={{ color: item.quantity < item.threshold ? 'red' : 'black' }}>
              <td>{item.name} {item.quantity < item.threshold && '⚠️'}</td>
              <td><strong>{item.quantity}</strong></td>
              <td>{item.threshold}</td>
              <td>
                <button onClick={() => handleStock(item.id, 5)}>+5 Add</button>
                <button onClick={() => handleStock(item.id, -1)}>-1 Sale</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}