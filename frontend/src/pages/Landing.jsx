import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, PieChart, Activity } from 'lucide-react';

export default function Landing() {
  return (
    <div className="relative min-h-screen flex flex-col bg-black text-slate-50 overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-screen"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a]/80 via-[#0f172a]/60 to-[#0f172a]/90"></div>

      {/* Navigation */}
      <nav className="relative z-10 flex justify-between items-center p-6 lg:px-12">
        <div className="text-2xl font-bold text-[#f59e0b] flex items-center gap-2">
          <span className="bg-[#f59e0b] text-slate-900 p-2 rounded-lg">PF</span>
          FinanceApp
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-5 py-2 rounded-lg font-medium hover:bg-white/10 transition">Log In</Link>
          <Link to="/register" className="px-5 py-2 bg-[#f59e0b] text-slate-900 rounded-lg font-bold hover:bg-[#d97706] transition">Sign Up</Link>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4 max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 drop-shadow-2xl">
          Take Control of Your <span className="text-[#f59e0b]">Financial Future</span>
        </h1>
        <p className="text-lg md:text-2xl text-slate-300 mb-10 max-w-3xl drop-shadow-lg">
          The ultimate personal finance tracker. Monitor your spending, set budgets, and achieve your financial goals with powerful analytics.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/register" className="flex items-center gap-2 bg-[#10b981] text-slate-900 px-8 py-4 rounded-xl text-lg font-bold hover:bg-[#059669] transition shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            Get Started For Free <ArrowRight size={20} />
          </Link>
        </div>

        {/* Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left w-full">
          <div className="bg-[#1e293b]/60 backdrop-blur-md p-6 rounded-2xl border border-white/10">
            <div className="bg-[#f59e0b]/20 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              <Activity className="text-[#f59e0b]" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Real-time Tracking</h3>
            <p className="text-slate-400">Log your income and expenses instantly and watch your net balance update in real-time.</p>
          </div>
          <div className="bg-[#1e293b]/60 backdrop-blur-md p-6 rounded-2xl border border-white/10">
            <div className="bg-[#10b981]/20 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              <PieChart className="text-[#10b981]" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Smart Budgets</h3>
            <p className="text-slate-400">Set limits for different categories and get warned before you overspend.</p>
          </div>
          <div className="bg-[#1e293b]/60 backdrop-blur-md p-6 rounded-2xl border border-white/10">
            <div className="bg-[#3b82f6]/20 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              <ShieldCheck className="text-[#3b82f6]" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Secure & Private</h3>
            <p className="text-slate-400">Your financial data is securely encrypted and stored with industry-leading standards.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
