// frontend/src/adapters/ui/components/RoutesTab.tsx

import { useState, useEffect } from 'react';
import { Route } from '../../../core/domain/entities/types';
import { apiClient } from '../../infrastructure/apiClient';

/**
 * Routes Tab Component
 * Displays all routes with filters and baseline setting
 */
export function RoutesTab() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [vesselFilter, setVesselFilter] = useState('');
  const [fuelFilter, setFuelFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  useEffect(() => {
    loadRoutes();
  }, [vesselFilter, fuelFilter, yearFilter]);

  const loadRoutes = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getRoutes({
        vesselType: vesselFilter || undefined,
        fuelType: fuelFilter || undefined,
        year: yearFilter ? parseInt(yearFilter) : undefined,
      });
      setRoutes(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      await apiClient.setBaseline(routeId);
      await loadRoutes();
      alert('Baseline set successfully!');
    } catch (err) {
      alert(`Error: ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-xl font-bold mb-4">Routes</h2>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Vessel Type</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={vesselFilter}
              onChange={(e) => setVesselFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="CONTAINER">Container</option>
              <option value="TANKER">Tanker</option>
              <option value="BULK_CARRIER">Bulk Carrier</option>
              <option value="RO_RO">Ro-Ro</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Fuel Type</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="VLSFO">VLSFO</option>
              <option value="MGO">MGO</option>
              <option value="HFO">HFO</option>
              <option value="LNG">LNG</option>
              <option value="METHANOL">Methanol</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              placeholder="2025"
            />
          </div>
        </div>

        {/* Loading/Error States */}
        {loading && <div className="text-center py-8">Loading routes...</div>}
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        {/* Routes Table */}
        {!loading && routes.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-2 text-left">Route ID</th>
                  <th className="border px-4 py-2 text-left">Vessel Type</th>
                  <th className="border px-4 py-2 text-left">Fuel Type</th>
                  <th className="border px-4 py-2 text-left">Year</th>
                  <th className="border px-4 py-2 text-right">GHG Intensity<br/>(gCO₂e/MJ)</th>
                  <th className="border px-4 py-2 text-right">Fuel Consumption<br/>(t)</th>
                  <th className="border px-4 py-2 text-right">Distance<br/>(km)</th>
                  <th className="border px-4 py-2 text-right">Total Emissions<br/>(t)</th>
                  <th className="border px-4 py-2 text-center">Baseline</th>
                  <th className="border px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <tr key={route.id} className={route.isBaseline ? 'bg-blue-50' : ''}>
                    <td className="border px-4 py-2">{route.routeId}</td>
                    <td className="border px-4 py-2">{route.vesselType}</td>
                    <td className="border px-4 py-2">{route.fuelType}</td>
                    <td className="border px-4 py-2">{route.year}</td>
                    <td className="border px-4 py-2 text-right">{route.ghgIntensity.toFixed(2)}</td>
                    <td className="border px-4 py-2 text-right">{route.fuelConsumption.toFixed(0)}</td>
                    <td className="border px-4 py-2 text-right">{route.distance.toFixed(0)}</td>
                    <td className="border px-4 py-2 text-right">{route.totalEmissions.toFixed(0)}</td>
                    <td className="border px-4 py-2 text-center">
                      {route.isBaseline ? (
                        <span className="inline-block bg-blue-500 text-white px-2 py-1 rounded text-xs">
                          Baseline
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {!route.isBaseline && (
                        <button
                          onClick={() => handleSetBaseline(route.routeId)}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Set Baseline
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && routes.length === 0 && (
          <div className="text-center py-8 text-gray-500">No routes found</div>
        )}
      </div>
    </div>
  );
}