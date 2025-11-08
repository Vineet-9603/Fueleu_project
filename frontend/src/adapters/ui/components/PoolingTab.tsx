// frontend/src/adapters/ui/components/PoolingTab.tsx

import { useState } from 'react';
import { apiClient } from '../../infrastructure/apiClient';

export function PoolingTab() {
  const [year, setYear] = useState(2025);
  const [shipIds, setShipIds] = useState('SHIP-001,SHIP-002');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreatePool = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const ids = shipIds.split(',').map(id => id.trim()).filter(Boolean);
      if (ids.length < 2) {
        throw new Error('At least 2 ships required for pooling');
      }
      
      const pool = await apiClient.createPool(year, ids);
      setResult(pool);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-xl font-bold mb-4">Pooling (Article 21)</h2>

        <div className="bg-blue-50 p-4 rounded mb-4">
          <h3 className="font-semibold mb-2">Pooling Rules</h3>
          <ul className="text-sm space-y-1">
            <li>✓ Sum of adjusted CBs must be ≥ 0</li>
            <li>✓ Deficit ship cannot exit worse than before</li>
            <li>✓ Surplus ship cannot exit with negative CB</li>
          </ul>
        </div>

        {/* Input */}
        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ship IDs (comma-separated)</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2"
              placeholder="SHIP-001,SHIP-002,SHIP-003"
              value={shipIds}
              onChange={(e) => setShipIds(e.target.value)}
            />
            <div className="text-xs text-gray-500 mt-1">Enter at least 2 ship IDs</div>
          </div>
        </div>

        <button
          onClick={handleCreatePool}
          disabled={loading}
          className="w-full bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded font-medium disabled:bg-gray-300"
        >
          {loading ? 'Creating Pool...' : 'Create Pool'}
        </button>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mt-4">{error}</div>
        )}

        {result && (
          <div className="mt-4 border rounded p-4">
            <h3 className="font-semibold mb-2">Pool Created Successfully!</h3>
            
            <div className="bg-green-50 p-3 rounded mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Pool ID</div>
                  <div className="font-bold">{result.id}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Year</div>
                  <div className="font-bold">{result.year}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total CB Before</div>
                  <div className="font-bold">{result.totalCbBefore.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total CB After</div>
                  <div className="font-bold">{result.totalCbAfter.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <h4 className="font-semibold mb-2">Pool Members</h4>
            <table className="w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2 text-left">Ship ID</th>
                  <th className="border px-3 py-2 text-right">CB Before</th>
                  <th className="border px-3 py-2 text-right">CB After</th>
                  <th className="border px-3 py-2 text-right">Change</th>
                </tr>
              </thead>
              <tbody>
                {result.members.map((m: any, idx: number) => (
                  <tr key={idx} className={m.isDeficit ? 'bg-red-50' : 'bg-green-50'}>
                    <td className="border px-3 py-2">{m.shipId}</td>
                    <td className="border px-3 py-2 text-right">{m.cbBefore.toFixed(2)}</td>
                    <td className="border px-3 py-2 text-right">{m.cbAfter.toFixed(2)}</td>
                    <td className="border px-3 py-2 text-right">
                      {(m.cbAfter - m.cbBefore).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}