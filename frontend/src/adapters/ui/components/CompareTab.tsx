// frontend/src/adapters/ui/components/CompareTab.tsx

import { useState, useEffect } from 'react';
import { RouteComparison } from '../../../core/domain/entities/types';
import { apiClient } from '../../infrastructure/apiClient';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

/**
 * Compare Tab Component
 * Compares routes against baseline with target compliance
 */
export function CompareTab() {
  const [comparisons, setComparisons] = useState<RouteComparison[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadComparisons();
  }, []);

  const loadComparisons = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getComparison();
      setComparisons(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const chartData = comparisons.map((c) => ({
    name: c.comparison.routeId,
    baseline: c.baseline.ghgIntensity,
    comparison: c.comparison.ghgIntensity,
    target: c.targetIntensity,
  }));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-xl font-bold mb-4">Compare Routes Against Baseline</h2>

        {loading && <div className="text-center py-8">Loading comparisons...</div>}
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        {!loading && comparisons.length > 0 && (
          <>
            {/* Summary Info */}
            <div className="bg-blue-50 p-4 rounded mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Baseline Route</div>
                  <div className="font-bold">{comparisons[0]?.baseline.routeId}</div>
                  <div className="text-sm">{comparisons[0]?.baseline.ghgIntensity.toFixed(2)} gCO₂e/MJ</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Target Intensity (2025)</div>
                  <div className="font-bold text-green-600">{comparisons[0]?.targetIntensity.toFixed(2)} gCO₂e/MJ</div>
                  <div className="text-sm">2% reduction from 91.16</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Compliant Routes</div>
                  <div className="font-bold">
                    {comparisons.filter((c) => c.compliant).length} / {comparisons.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="mb-6">
              <h3 className="font-semibold mb-2">GHG Intensity Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis label={{ value: 'gCO₂e/MJ', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="baseline" fill="#3b82f6" name="Baseline" />
                  <Bar dataKey="comparison" fill="#10b981" name="Route" />
                  <Bar dataKey="target" fill="#f59e0b" name="Target" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-4 py-2 text-left">Route ID</th>
                    <th className="border px-4 py-2 text-left">Vessel Type</th>
                    <th className="border px-4 py-2 text-right">Baseline<br/>(gCO₂e/MJ)</th>
                    <th className="border px-4 py-2 text-right">Comparison<br/>(gCO₂e/MJ)</th>
                    <th className="border px-4 py-2 text-right">Difference<br/>(%)</th>
                    <th className="border px-4 py-2 text-center">vs Target</th>
                    <th className="border px-4 py-2 text-center">Compliant</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((comp, idx) => {
                    const vsTarget = comp.comparison.ghgIntensity <= comp.targetIntensity;
                    return (
                      <tr key={idx} className={comp.compliant ? 'bg-green-50' : 'bg-red-50'}>
                        <td className="border px-4 py-2">{comp.comparison.routeId}</td>
                        <td className="border px-4 py-2">{comp.comparison.vesselType}</td>
                        <td className="border px-4 py-2 text-right">{comp.baseline.ghgIntensity.toFixed(2)}</td>
                        <td className="border px-4 py-2 text-right">{comp.comparison.ghgIntensity.toFixed(2)}</td>
                        <td className="border px-4 py-2 text-right">
                          <span className={comp.percentDiff < 0 ? 'text-green-600' : 'text-red-600'}>
                            {comp.percentDiff > 0 ? '+' : ''}
                            {comp.percentDiff.toFixed(2)}%
                          </span>
                        </td>
                        <td className="border px-4 py-2 text-center">
                          {vsTarget ? (
                            <span className="text-green-600">✓ Below</span>
                          ) : (
                            <span className="text-red-600">✗ Above</span>
                          )}
                        </td>
                        <td className="border px-4 py-2 text-center">
                          {comp.compliant ? (
                            <span className="inline-block bg-green-500 text-white px-2 py-1 rounded text-xs">
                              ✓ Compliant
                            </span>
                          ) : (
                            <span className="inline-block bg-red-500 text-white px-2 py-1 rounded text-xs">
                              ✗ Non-compliant
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && comparisons.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No baseline set. Please set a baseline route first.
          </div>
        )}
      </div>
    </div>
  );
}