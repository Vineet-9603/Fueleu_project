// frontend/src/adapters/ui/components/BankingTab.tsx

import { useState, useEffect } from 'react';
import { ComplianceBalance } from '../../../core/domain/entities/types';
import { apiClient } from '../../infrastructure/apiClient';

export function BankingTab() {
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [shipId, setShipId] = useState('SHIP-001');
  const [year, setYear] = useState(2025);
  const [bankAmount, setBankAmount] = useState('');
  const [applyAmount, setApplyAmount] = useState('');

  useEffect(() => {
    loadCB();
  }, [shipId, year]);

  const loadCB = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getCB(shipId, year);
      setCb(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    try {
      const amount = parseFloat(bankAmount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive amount');
        return;
      }
      await apiClient.bankSurplus(shipId, year, amount);
      alert('Successfully banked surplus!');
      setBankAmount('');
      loadCB();
    } catch (err) {
      alert(`Error: ${(err as Error).message}`);
    }
  };

  const handleApply = async () => {
    try {
      const amount = parseFloat(applyAmount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive amount');
        return;
      }
      const result = await apiClient.applyBanked(shipId, year, amount);
      alert(`Applied ${result.applied} gCO₂eq. CB: ${result.cbBefore} → ${result.cbAfter}`);
      setApplyAmount('');
      loadCB();
    } catch (err) {
      alert(`Error: ${(err as Error).message}`);
    }
  };

  const canBank = cb && cb.cbGco2eq > 0;
  const isDeficit = cb && cb.cbGco2eq < 0;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-xl font-bold mb-4">Banking (Article 20)</h2>

        {/* Input Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ship ID</label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2"
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            />
          </div>
        </div>

        {loading && <div className="text-center py-8">Loading compliance data...</div>}
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        {cb && (
          <>
            {/* CB Display */}
            <div className="bg-gray-50 p-4 rounded mb-4">
              <h3 className="font-semibold mb-2">Current Compliance Balance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-sm text-gray-600">CB (gCO₂eq)</div>
                  <div className={`text-2xl font-bold ${cb.cbGco2eq >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {cb.cbGco2eq.toFixed(2)}
                  </div>
                  <div className="text-xs">{cb.cbGco2eq >= 0 ? 'Surplus' : 'Deficit'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Actual Intensity</div>
                  <div className="font-bold">{cb.actualIntensity.toFixed(2)}</div>
                  <div className="text-xs">gCO₂e/MJ</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Target Intensity</div>
                  <div className="font-bold">{cb.targetIntensity.toFixed(2)}</div>
                  <div className="text-xs">gCO₂e/MJ</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Energy in Scope</div>
                  <div className="font-bold">{(cb.energyInScope / 1000000).toFixed(2)}</div>
                  <div className="text-xs">million MJ</div>
                </div>
              </div>
            </div>

            {/* Banking Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bank Surplus */}
              <div className="border rounded p-4">
                <h3 className="font-semibold mb-2">Bank Positive CB</h3>
                <p className="text-sm text-gray-600 mb-3">Save surplus for future use</p>
                <div className="space-y-2">
                  <input
                    type="number"
                    className="w-full border rounded px-3 py-2"
                    placeholder="Amount (gCO₂eq)"
                    value={bankAmount}
                    onChange={(e) => setBankAmount(e.target.value)}
                    disabled={!canBank}
                  />
                  <button
                    onClick={handleBank}
                    disabled={!canBank}
                    className={`w-full px-4 py-2 rounded font-medium ${
                      canBank
                        ? 'bg-blue-500 hover:bg-blue-600 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {canBank ? 'Bank Surplus' : 'No Surplus Available'}
                  </button>
                </div>
              </div>

              {/* Apply Banked */}
              <div className="border rounded p-4">
                <h3 className="font-semibold mb-2">Apply Banked Surplus</h3>
                <p className="text-sm text-gray-600 mb-3">Use banked CB to cover deficit</p>
                <div className="space-y-2">
                  <input
                    type="number"
                    className="w-full border rounded px-3 py-2"
                    placeholder="Amount (gCO₂eq)"
                    value={applyAmount}
                    onChange={(e) => setApplyAmount(e.target.value)}
                    disabled={!isDeficit}
                  />
                  <button
                    onClick={handleApply}
                    disabled={!isDeficit}
                    className={`w-full px-4 py-2 rounded font-medium ${
                      isDeficit
                        ? 'bg-green-500 hover:bg-green-600 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {isDeficit ? 'Apply Banked' : 'No Deficit to Cover'}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}