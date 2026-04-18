import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Filter, X, Pencil, Trash2, Search } from 'lucide-react';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Filters state
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [dateFilterType, setDateFilterType] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ from: '', to: '' });
  const [searchQuery, setSearchQuery] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    amount: '', type: 'expense', category: 'Food', description: '', date: new Date().toISOString().split('T')[0]
  });

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (err) {
      console.error('GET /transactions failed:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ amount: '', type: 'expense', category: 'Food', description: '', date: new Date().toISOString().split('T')[0] });
    setIsModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingId(tx._id || tx.id);
    setFormData({
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      description: tx.description,
      date: tx.date ? (tx.date.substring ? tx.date.substring(0, 10) : tx.date) : new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ amount: '', type: 'expense', category: 'Food', description: '', date: new Date().toISOString().split('T')[0] });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(transactions.filter(t => t._id !== id && t.id !== id));
    } catch (err) {
      console.error('DELETE /transactions failed:', err);
      setTransactions(transactions.filter(t => t._id !== id && t.id !== id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await api.put(`/transactions/${editingId}`, formData);
        setTransactions(transactions.map(t => t._id === editingId || t.id === editingId ? res.data : t));
      } else {
        const res = await api.post('/transactions', formData);
        setTransactions([res.data, ...transactions]);
      }
    } catch (err) {
      console.error('API request failed:', err);
      alert('Failed to save. Please make sure MongoDB is running and the backend is started.');
    }
    closeModal();
  };

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredTransactions = transactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCategory !== 'all' && t.category.toLowerCase() !== filterCategory.toLowerCase()) return false;
    if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    if (dateFilterType !== 'all') {
      const txDate = new Date(t.date);
      const now = new Date();
      
      if (dateFilterType === 'current_month') {
        if (txDate.getMonth() !== now.getMonth() || txDate.getFullYear() !== now.getFullYear()) return false;
      } else if (dateFilterType === 'last_month') {
        let lastMonth = now.getMonth() - 1;
        let year = now.getFullYear();
        if (lastMonth < 0) { lastMonth = 11; year--; }
        if (txDate.getMonth() !== lastMonth || txDate.getFullYear() !== year) return false;
      } else if (dateFilterType === 'last_3_months') {
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        if (txDate < threeMonthsAgo) return false;
      } else if (dateFilterType === 'custom') {
        if (customDateRange.from && txDate < new Date(customDateRange.from)) return false;
        if (customDateRange.to && txDate > new Date(customDateRange.to)) return false;
      }
    }
    return true;
  });

  const totalSpent = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-1">Transactions</h1>
          <p className="text-slate-400">Manage your income and expenses</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-[#f59e0b] hover:bg-[#d97706] text-slate-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} /> Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[#1e293b] p-4 rounded-xl border border-[#334155] mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex items-center gap-2 text-slate-400 mr-2">
          <Filter size={20} />
          <span className="font-medium">Filters:</span>
        </div>

        <div className="flex flex-col flex-1 min-w-[200px]">
          <label className="text-xs text-slate-400 mb-1">Search Description</label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-500" />
            <input 
              type="text"
              placeholder="Search..."
              className="w-full bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg pl-10 pr-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
              value={searchQuery}
              onChange={e => {setSearchQuery(e.target.value); setCurrentPage(1);}}
            />
          </div>
        </div>
        
        <div className="flex flex-col">
          <label className="text-xs text-slate-400 mb-1">Type</label>
          <select 
            className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
            value={filterType} onChange={e => {setFilterType(e.target.value); setCurrentPage(1);}}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-slate-400 mb-1">Category</label>
          <select 
            className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
            value={filterCategory} onChange={e => {setFilterCategory(e.target.value); setCurrentPage(1);}}
          >
            <option value="all">All Categories</option>
            <option value="food">Food</option>
            <option value="travel">Travel</option>
            <option value="bills">Bills</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-slate-400 mb-1">Duration</label>
          <select 
            className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
            value={dateFilterType} onChange={e => {setDateFilterType(e.target.value); setCurrentPage(1);}}
          >
            <option value="all">Recent Transfers</option>
            <option value="current_month">Current Month</option>
            <option value="last_month">Last Month</option>
            <option value="last_3_months">Last 3 Months</option>
            <option value="custom">Custom Date Range</option>
          </select>
        </div>

        {dateFilterType === 'custom' && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 mb-1">From</label>
              <input 
                type="date" 
                className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
                value={customDateRange.from} onChange={e => {setCustomDateRange({...customDateRange, from: e.target.value}); setCurrentPage(1);}}
              />
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 mb-1">To</label>
              <input 
                type="date" 
                className="bg-[#0f172a] border border-[#334155] text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#f59e0b]"
                value={customDateRange.to} onChange={e => {setCustomDateRange({...customDateRange, to: e.target.value}); setCurrentPage(1);}}
              />
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#1e293b] rounded-xl border border-[#334155] overflow-hidden mb-6">
        {loading ? (
          <div className="p-8 text-center text-[#f59e0b] animate-pulse">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f172a]/50 text-slate-400 text-sm uppercase tracking-wider border-b border-[#334155]">
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#334155]">
                {paginatedTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-[#0f172a]/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-300">{tx.date}</td>
                    <td className="px-6 py-4 text-slate-200">{tx.description}</td>
                    <td className="px-6 py-4">
                      <span className="bg-[#334155] text-slate-300 px-2 py-1 rounded text-xs">
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {tx.type === 'income' ? (
                        <span className="text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded text-xs font-medium">Income</span>
                      ) : (
                        <span className="text-[#f43f5e] bg-[#f43f5e]/10 px-2 py-1 rounded text-xs font-medium">Expense</span>
                      )}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-right font-medium ${tx.type === 'income' ? 'text-[#10b981]' : 'text-slate-200'}`}>
                      {tx.type === 'income' ? '+' : '-'}₹{Number(tx.amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button onClick={() => openEditModal(tx)} className="text-slate-400 hover:text-[#f59e0b] mr-3 transition-colors">
                        <Pencil size={18} />
                      </button>
                      <button onClick={() => handleDelete(tx._id || tx.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {paginatedTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400 font-medium">Not available</td>
                  </tr>
                )}
              </tbody>
              {filteredTransactions.length > 0 && (
                <tfoot className="bg-[#0f172a]/80 text-slate-200 border-t-2 border-[#334155]">
                  <tr>
                    <td colSpan="4" className="px-6 py-4 font-bold text-right uppercase tracking-wider text-sm text-slate-400">Total Spent</td>
                    <td className="px-6 py-4 font-bold text-right text-[#f43f5e] whitespace-nowrap">
                      -₹{totalSpent.toFixed(2)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mb-8">
          <span className="text-slate-400 text-sm">
            Showing Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-[#1e293b] border border-[#334155] text-slate-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#334155]"
            >
              Previous
            </button>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-[#1e293b] border border-[#334155] text-slate-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#334155]"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">

          <div className="bg-[#1e293b] rounded-2xl w-full max-w-md border border-[#334155] shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-[#334155]">
              <h2 className="text-xl font-bold text-slate-50">{editingId ? 'Edit Transaction' : 'Add Transaction'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-200">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400">₹</span>
                  <input type="number" step="0.01" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full bg-[#0f172a] border border-[#334155] rounded-lg pl-8 pr-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b]" placeholder="0.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b]">
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                  <div className="flex flex-col gap-2">
                    <select 
                      value={['Food', 'Travel', 'Bills', 'Shopping', 'Entertainment', 'Income'].includes(formData.category) ? formData.category : 'Custom'} 
                      onChange={e => {
                        const val = e.target.value;
                        if (val !== 'Custom') {
                          setFormData({...formData, category: val});
                        } else if (formData.category === 'Food' || formData.category === 'Travel' || formData.category === 'Bills' || formData.category === 'Shopping' || formData.category === 'Entertainment' || formData.category === 'Income') {
                          setFormData({...formData, category: ''});
                        }
                      }} 
                      className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b]"
                    >
                      <option value="Food">Food</option>
                      <option value="Travel">Travel</option>
                      <option value="Bills">Bills</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Income">Income</option>
                      <option value="Custom">Custom...</option>
                    </select>
                    {!['Food', 'Travel', 'Bills', 'Shopping', 'Entertainment', 'Income'].includes(formData.category) && (
                      <input 
                        type="text" 
                        required 
                        value={formData.category} 
                        onChange={e => setFormData({...formData, category: e.target.value})} 
                        className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b] mt-1" 
                        placeholder="Type custom category..." 
                      />
                    )}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                <input type="text" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b]" placeholder="E.g., Weekly groceries" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Date</label>
                <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-[#f59e0b]" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={closeModal} className="flex-1 py-2 px-4 bg-[#334155] hover:bg-[#475569] text-slate-200 rounded-lg transition-colors font-medium">Cancel</button>
                <button type="submit" className="flex-1 py-2 px-4 bg-[#f59e0b] hover:bg-[#d97706] text-slate-900 rounded-lg transition-colors font-bold">{editingId ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
