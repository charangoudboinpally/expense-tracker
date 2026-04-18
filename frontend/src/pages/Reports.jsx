import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Download, AlertCircle, RefreshCw } from 'lucide-react';

export default function Reports() {
  const [trendsData, setTrendsData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#f43f5e', '#64748b'];

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [trendsRes, catRes] = await Promise.all([
        api.get('/reports/trends'),
        api.get('/reports/categories')
      ]);
      
      const formattedTrends = trendsRes.data.map(item => ({
        ...item,
        month: new Date(item.month + '-01').toLocaleString('default', { month: 'short' })
      }));
      
      const formattedCats = catRes.data.map(item => ({
        ...item,
        month: new Date(item.month + '-01').toLocaleString('default', { month: 'short' })
      }));
      
      setTrendsData(formattedTrends);
      setCategoryData(formattedCats);
    } catch (err) {
      const msg = err.response
        ? `Server error ${err.response.status}`
        : 'Cannot reach backend. Make sure the server is running on port 5000.';
      setError(msg);
      setTrendsData([]);
      setCategoryData([]);
    } finally {
      setLoading(false);
    }
  }, [retryCount]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const allCategories = Array.from(new Set(
    categoryData.flatMap(item => Object.keys(item).filter(key => key !== 'month'))
  ));

  const handleDownloadCSV = () => {
    // Generate CSV data from trendsData
    const headers = ['Month', 'Income', 'Expense'];
    const rows = trendsData.map(d => [d.month, d.income, d.expense]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'financial_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="p-8 text-center text-[#3b82f6] animate-pulse">Loading reports...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-1">Reports</h1>
          <p className="text-slate-400">Detailed financial analytics and trends</p>
        </div>
        <button 
          onClick={handleDownloadCSV}
          className="bg-[#3b82f6] hover:bg-[#2563eb] text-slate-50 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Download size={20} /> Export CSV
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-medium">Failed to load reports</p>
            <p className="text-sm text-red-400/80 mt-1">{error}</p>
          </div>
          <button
            onClick={() => setRetryCount(c => c + 1)}
            className="flex items-center gap-1.5 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-1.5 rounded-lg transition-colors"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8">
        
        {/* Line Chart */}
        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-bold text-slate-50 mb-6">Income vs Expenses (Last 6 Months)</h3>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendsData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="expense" name="Expense" stroke="#f43f5e" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Bar Chart */}
        <div className="bg-[#1e293b] border border-[#334155] p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-bold text-slate-50 mb-6">Spending by Category (Last 6 Months)</h3>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(val) => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                {allCategories.map((cat, idx) => (
                  <Bar 
                    key={cat} 
                    dataKey={cat} 
                    name={cat.charAt(0).toUpperCase() + cat.slice(1)} 
                    stackId="a" 
                    fill={COLORS[idx % COLORS.length]} 
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
