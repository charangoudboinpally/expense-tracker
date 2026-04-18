import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, AlertCircle, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [retryCount, setRetryCount] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const currentMonth = new Date().toISOString().substring(0, 7);
      const [summaryRes, trendsRes] = await Promise.all([
        api.get(`/summary/monthly?month=${currentMonth}`),
        api.get('/summary/trends')
      ]);
      
      setData({
        summary: summaryRes.data.summary,
        expenseByCategory: summaryRes.data.expenseByCategory,
        monthlyData: trendsRes.data.map(item => ({
          name: new Date(item.month + '-01').toLocaleString('default', { month: 'short' }),
          income: item.income,
          expense: item.expense
        }))
      });
      setError(null);
    } catch (err) {
      const msg = err.response
        ? `Server error ${err.response.status}: ${JSON.stringify(err.response.data)}`
        : 'Cannot reach backend. Make sure the server is running on port 5000.';
      setError(msg);
      setData({ summary: { totalIncome: 0, totalExpense: 0, netBalance: 0 }, monthlyData: [], expenseByCategory: [] });
    } finally {
      setLoading(false);
    }
  }, [retryCount]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-[#f59e0b] animate-pulse text-xl">Loading dashboard...</div>
      </div>
    );
  }

  const { summary, monthlyData, expenseByCategory } = data || {};

  // Colors for charts
  const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#f43f5e', '#8b5cf6'];

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-1">Dashboard</h1>
          <p className="text-slate-400">Your financial summary for the current month</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-medium">Failed to load data from server</p>
            <p className="text-sm text-red-400/80 mt-1">{error}</p>
          </div>
          <button
            onClick={() => setRetryCount(c => c + 1)}
            className="flex items-center gap-1.5 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-1.5 rounded-lg transition-colors"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp size={64} className="text-[#10b981]" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-[#10b981]/10 rounded-xl">
              <TrendingUp className="text-[#10b981]" size={24} />
            </div>
            <h3 className="text-slate-400 font-medium">Total Income</h3>
          </div>
          <p className="text-3xl font-bold text-slate-50">₹{summary?.totalIncome.toLocaleString()}</p>
        </div>

        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingDown size={64} className="text-[#f43f5e]" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-[#f43f5e]/10 rounded-xl">
              <TrendingDown className="text-[#f43f5e]" size={24} />
            </div>
            <h3 className="text-slate-400 font-medium">Total Expenses</h3>
          </div>
          <p className="text-3xl font-bold text-slate-50">₹{summary?.totalExpense.toLocaleString()}</p>
        </div>

        <div className="bg-[#1e293b] border border-[#f59e0b]/30 p-6 rounded-2xl shadow-lg shadow-[#f59e0b]/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <IndianRupee size={64} className="text-[#f59e0b]" />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-[#f59e0b]/10 rounded-xl">
              <IndianRupee className="text-[#f59e0b]" size={24} />
            </div>
            <h3 className="text-[#f59e0b] font-medium">Net Balance</h3>
          </div>
          <p className="text-3xl font-bold text-slate-50">₹{summary?.netBalance.toLocaleString()}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart */}
        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-50 mb-6">Income vs Expenses</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  cursor={{fill: '#334155', opacity: 0.4}}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="expense" name="Expense" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-bold text-slate-50 mb-6">Expenses by Category</h3>
          <div className="h-80 w-full flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {expenseByCategory?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
                  formatter={(value) => `₹${value}`}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
