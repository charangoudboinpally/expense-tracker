import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Registration failed');
    }
  };

  return (
    <div className="relative flex h-screen items-center justify-center text-slate-50 overflow-hidden bg-black">
      {/* Background Video */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-screen"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>
      {/* Overlay to ensure form readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a]/50 via-[#0f172a]/30 to-[#0f172a]/70 backdrop-blur-sm"></div>

      {/* Back Button */}
      <Link to="/" className="absolute top-6 left-6 z-20 flex items-center gap-2 text-slate-300 hover:text-white bg-[#1e293b]/50 hover:bg-[#1e293b]/80 px-4 py-2 rounded-lg backdrop-blur-md transition-all">
        <ArrowLeft size={20} /> Back to Home
      </Link>

      <div className="relative z-10 bg-[#1e293b]/80 p-8 rounded-2xl shadow-2xl border border-[#334155]/50 w-full max-w-md backdrop-blur-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#f59e0b] mb-2">FinanceApp</h1>
          <p className="text-slate-400">Create a new account</p>
        </div>
        {error && <div className="mb-4 text-red-500 bg-red-500/10 p-3 rounded-lg border border-red-500/50">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b]"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'}
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0f172a] border border-[#334155] rounded-lg px-4 py-2 pr-11 focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b]"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-[#10b981] hover:bg-[#059669] text-slate-900 font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Register
          </button>
        </form>
        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account? <Link to="/login" className="text-[#10b981] hover:underline">Log in here</Link>
        </p>
      </div>
    </div>
  );
}
