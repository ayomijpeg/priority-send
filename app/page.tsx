'use client';
import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', msg: '' });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => { // FIXED: Typed event
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', msg: '' });

    // Access form elements safely
    const target = e.currentTarget;
    
    const formData = {
      accessKey: (target.elements.namedItem('accessKey') as HTMLInputElement).value,
      fromName: (target.elements.namedItem('fromName') as HTMLInputElement).value,
      replyTo: (target.elements.namedItem('replyTo') as HTMLInputElement).value,
      to: (target.elements.namedItem('to') as HTMLInputElement).value,
      subject: (target.elements.namedItem('subject') as HTMLInputElement).value,
      html: (target.elements.namedItem('message') as HTMLTextAreaElement).value,
    };

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send');
      }

      setStatus({ 
        type: 'success', 
        msg: `✅ Sent Successfully! Remaining Credits: ${data.remaining_credits}` 
      });
      
      // Optional: target.reset(); 
      
    } catch (err: unknown) { // FIXED: Use unknown instead of any
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
      setStatus({ type: 'error', msg: `❌ Error: ${errorMessage}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-8">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white">PrioritySend</h1>
          <p className="text-slate-400 text-sm mt-2">Premium Inbox Delivery System</p>
        </div>

        {status.msg && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium border ${
            status.type === 'error' 
              ? 'bg-red-950/50 border-red-900 text-red-200' 
              : 'bg-green-950/50 border-green-900 text-green-200'
          }`}>
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <label className="block text-xs uppercase font-bold text-blue-400 mb-2">Access Key</label>
            <input 
              name="accessKey" 
              type="password" 
              required 
              placeholder="VIP-xxxx-xxxx"
              className="w-full bg-slate-950 border border-slate-700 rounded p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Sender Name</label>
              <input name="fromName" type="text" required placeholder="HR Dept" className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-sm focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Reply-To</label>
              <input name="replyTo" type="email" required placeholder="hr@corp.com" className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-sm focus:border-blue-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Recipient</label>
            <input name="to" type="email" required placeholder="employee@gmail.com" className="w-full bg-slate-950 border border-slate-800 rounded p-3 focus:border-blue-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Subject</label>
            <input name="subject" type="text" required placeholder="Important Notice" className="w-full bg-slate-950 border border-slate-800 rounded p-3 focus:border-blue-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Message Body (HTML Allowed)</label>
            <textarea 
              name="message" 
              required 
              rows={6} 
              placeholder="<p>Hello Team,</p>"
              className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-sm font-mono focus:border-blue-500 outline-none"
            ></textarea>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
          >
            {loading ? 'Processing...' : 'SEND SECURE EMAIL'}
          </button>
        </form>
      </div>
    </main>
  );
}
