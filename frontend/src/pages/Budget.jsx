import { useState, useEffect } from 'react';
import api from '../services/api';
import { Save } from 'lucide-react';

export default function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveMsg, setSaveMsg] = useState('');

  const fetchBudgets = async () => {
    try {
      const currentMonth = new Date().toISOString().substring(0, 7);
      const res = await api.get(`/budgets?month=${currentMonth}`);
      setBudgets(res.data);
    } catch (err) {
      console.error('GET /budgets failed:', err);
      setBudgets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleLimitChange = (category, newLimit) => {
    setBudgets(budgets.map(b => b.category === category ? { ...b, limit: Number(newLimit) } : b));
  };

  const handleSave = async () => {
    try {
      const currentMonth = new Date().toISOString().substring(0, 7);
      const limits = {};
      budgets.forEach(b => {
        limits[b.category] = b.limit;
      });
      await api.post('/budgets', { month: currentMonth, limits });
      setSaveMsg('✅ Budgets saved!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      console.error('POST /budgets failed:', err);
      setSaveMsg('❌ Failed to save.');
      setTimeout(() => setSaveMsg(''), 3000);
    }
  };


  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-1">Budgets</h1>
          <p className="text-slate-400">Set and track your monthly spending limits</p>
        </div>
        <div className="flex items-center gap-3">
          {saveMsg && <span className="text-sm font-medium">{saveMsg}</span>}
          <button 
            onClick={handleSave}
            className="bg-[#10b981] hover:bg-[#059669] text-slate-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Save size={20} /> Save Changes
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-[#10b981] animate-pulse">Loading budgets...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.length === 0 ? (
            <div className="col-span-2 text-center py-16 text-slate-500">
              <p className="text-lg font-medium mb-2">No spending data for this month yet.</p>
              <p className="text-sm">Add expense transactions first — they will automatically appear here as budget categories.</p>
            </div>
          ) : (
            budgets.map(budget => {
            const percentage = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
            const isOver = percentage > 100;
            const isNear = percentage >= 80 && !isOver;
            
            let colorClass = 'bg-[#10b981]'; // Green
            let textClass = 'text-[#10b981]';
            if (isOver) {
              colorClass = 'bg-[#f43f5e]'; // Red
              textClass = 'text-[#f43f5e]';
            } else if (isNear) {
              colorClass = 'bg-[#f59e0b]'; // Yellow/Gold
              textClass = 'text-[#f59e0b]';
            }

            return (
              <div key={budget.category} className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-slate-50">{budget.category}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Limit: ₹</span>
                    <input 
                      type="number" 
                      value={budget.limit}
                      onChange={(e) => handleLimitChange(budget.category, e.target.value)}
                      className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded p-1 w-24 focus:outline-none focus:border-[#10b981]"
                    />
                  </div>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Spent: ₹{budget.spent}</span>
                  <span className={`${textClass} font-bold`}>{percentage.toFixed(1)}%</span>
                </div>

                <div className="h-4 w-full bg-[#0f172a] rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${colorClass} transition-all duration-500`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>

                {isOver && (
                  <p className="text-[#f43f5e] text-xs mt-2">You have exceeded your budget by ₹{budget.spent - budget.limit}!</p>
                )}
                {isNear && (
                  <p className="text-[#f59e0b] text-xs mt-2">You are nearing your budget limit.</p>
                )}
              </div>
            );
            })
          )}
        </div>
      )}
    </div>
  );
}
