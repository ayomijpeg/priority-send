'use client';
import { useState } from 'react';
import { Editor, EditorProvider } from 'react-simple-wysiwyg';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', msg: '' });
  
  // State for the email body
  const [html, setHtml] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', msg: '' });

    const target = e.currentTarget;

    const formData = {
      accessKey: (target.elements.namedItem('accessKey') as HTMLInputElement).value,
      fromName: (target.elements.namedItem('fromName') as HTMLInputElement).value,
      replyTo: (target.elements.namedItem('replyTo') as HTMLInputElement).value,
      to: (target.elements.namedItem('to') as HTMLInputElement).value,
      subject: (target.elements.namedItem('subject') as HTMLInputElement).value,
      html: html, // The content from the new editor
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
      
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
      setStatus({ type: 'error', msg: `❌ Error: ${errorMessage}` });
    } finally {
      setLoading(false);
    }
  };
function onChange(e: { target: { value: string } }) {
    setHtml(e.target.value);
  }
  return (
    <EditorProvider>
      <main className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-8">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-white">PrioritySend</h1>
            <p className="text-slate-400 text-sm mt-2">Professional Business Mailer</p>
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
            {/* Access Key Section */}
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
                <label className="block text-xs font-semibold text-slate-400 mb-1">Reply-To Email</label>
                <input name="replyTo" type="email" required placeholder="admin@priority-send-app.com" className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-sm focus:border-blue-500 outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Recipient</label>
              <input name="to" type="email" required placeholder="client@company.com" className="w-full bg-slate-950 border border-slate-800 rounded p-3 focus:border-blue-500 outline-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Subject</label>
              <input name="subject" type="text" required placeholder="Project Update" className="w-full bg-slate-950 border border-slate-800 rounded p-3 focus:border-blue-500 outline-none" />
            </div>

            {/* NEW SIMPLE EDITOR SECTION */}
            <div className="text-black"> 
              <label className="block text-xs font-semibold text-slate-400 mb-1">Message Content</label>
              <div className="bg-white rounded-lg overflow-hidden border border-slate-600">
                <Editor 
                  value={html} 
                  onChange={onChange}
                  containerProps={{ style: { height: '300px' } }}
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
            >
              {loading ? 'Sending Securely...' : 'SEND EMAIL'}
            </button>
          </form>
        </div>
      </main>
    </EditorProvider>
  );
}
