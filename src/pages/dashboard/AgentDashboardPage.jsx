import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { LockKeyhole, LogOut, Plus, Pencil, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createAgent, deleteAgent, getAgents, updateAgent } from '../../firebase/firestore';
import Brand from '../../components/Brand';
import './AgentDashboardPage.scss';

const emptyAgent = { name: '', agency: '', phone: '', email: '', areas: '', listingsCount: 0, rating: 5, avatar: '', role: 'Owner' };

export default function AgentDashboardPage() {
  const { firebaseUser, isDemo } = useAuth();
  const [access, setAccess] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(emptyAgent);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    if (!access || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.from('.agent-dashboard__intro, .agent-dashboard__content', { y: 12, opacity: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' });
    }, pageRef);
    return () => context.revert();
  }, [access]);

  const loadAgents = async () => { try { setAgents(await getAgents()); } catch (e) { setError(e.message); } };
  useEffect(() => { if (access) loadAgents(); }, [access]);

  const login = (e) => {
    e.preventDefault();
    if (credentials.username === 'admin' && credentials.password === 'admin') { setError(''); setAccess(true); }
    else setError('Username ya password durust nahi.');
  };
  const saveAgent = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if (editingId) await updateAgent(editingId, form); else await createAgent(form);
      setShowForm(false); setForm(emptyAgent); setEditingId(null); await loadAgents();
    } catch (err) { setError(firebaseUser || isDemo ? err.message : 'Firestore save ke liye Firebase authenticated session chahiye. Admin/admin sirf dashboard UI gate hai.'); }
    finally { setBusy(false); }
  };
  const edit = (agent) => { setEditingId(agent.id); setForm({ ...emptyAgent, ...agent }); setShowForm(true); };
  const remove = async (agent) => { if (!window.confirm(`${agent.name} ko delete karna hai?`)) return; try { await deleteAgent(agent.id); await loadAgents(); } catch (err) { setError(firebaseUser || isDemo ? err.message : 'Delete ke liye Firebase authenticated session chahiye.'); } };

  if (!access) return <main className="min-h-screen grid place-items-center bg-[#f4f7f7] px-4"><form onSubmit={login} className="w-full max-w-md rounded-3xl border border-[#e3eded] bg-white p-8 shadow-xl"><Brand /><div className="mt-10 flex size-12 items-center justify-center rounded-2xl bg-[#e9f4f4] text-[#0b2e33]"><LockKeyhole /></div><h1 className="mt-5 text-2xl font-extrabold text-[#0b2e33]">Admin dashboard</h1><p className="mt-2 text-sm text-[#66878b]">Agent directory manage karne ke liye sign in karein.</p><label className="mt-6 block text-sm font-semibold">Username<input className="mt-2 w-full rounded-xl border p-3" value={credentials.username} onChange={e=>setCredentials({...credentials, username:e.target.value})} /></label><label className="mt-4 block text-sm font-semibold">Password<input type="password" className="mt-2 w-full rounded-xl border p-3" value={credentials.password} onChange={e=>setCredentials({...credentials, password:e.target.value})} /></label>{error && <p className="mt-3 text-sm text-red-700">{error}</p>}<button className="mt-6 w-full rounded-xl bg-[#0b2e33] p-3 font-bold text-white">Continue</button><p className="mt-4 text-xs text-[#7a9295]">Credentials admin/admin UI-only hain; Firebase rules writes ko Firebase Auth ke zariye secure karti hain.</p></form></main>;

  return <main ref={pageRef} className="agent-dashboard min-h-screen bg-[#f4f7f7] text-[#18393d]"><header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"><Brand /><button onClick={()=>setAccess(false)} className="flex items-center gap-2 text-sm font-semibold"><LogOut size={16}/> Log out</button></div></header><section className="mx-auto max-w-6xl px-5 py-10"><div className="agent-dashboard__intro flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-widest text-[#41767d]">Owner workspace</p><h1 className="mt-2 text-3xl font-extrabold text-[#0b2e33]">Agent directory</h1><p className="mt-2 text-[#66878b]">Agents add, update aur remove karein. Directory role: Owner.</p></div><button onClick={()=>{setForm(emptyAgent);setEditingId(null);setShowForm(true);}} className="flex items-center gap-2 rounded-xl bg-[#0b2e33] px-4 py-3 font-bold text-white"><Plus size={17}/> Add agent</button></div>
    {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {!firebaseUser && !isDemo && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Firestore edit/delete ke liye Firebase Auth session chahiye. `admin/admin` sirf UI unlock karta hai, Firebase account login nahi karta.</p>}
    {showForm && <form onSubmit={saveAgent} className="mt-7 rounded-2xl border bg-white p-6"><div className="mb-5 flex justify-between"><h2 className="text-xl font-bold">{editingId?'Update agent':'New agent'} · Owner</h2><button type="button" onClick={()=>setShowForm(false)} aria-label="Close"><X/></button></div><div className="grid gap-4 sm:grid-cols-2">{[['name','Name'],['agency','Agency'],['phone','Phone'],['email','Email'],['areas','Service areas'],['avatar','Photo URL'],['listingsCount','Listings count'],['rating','Rating']].map(([key,label])=><label key={key} className="text-sm font-semibold">{label}<input required={['name','phone','email'].includes(key)} type={key==='email'?'email':key==='listingsCount'||key==='rating'?'number':'text'} step={key==='rating'?'0.1':undefined} className="mt-1 w-full rounded-xl border p-3" value={form[key]??''} onChange={e=>setForm({...form,[key]:key==='listingsCount'||key==='rating'?Number(e.target.value):e.target.value})}/></label>)}</div><p className="mt-3 text-xs text-[#66878b]">Role: Owner</p><button disabled={busy} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">{busy?'Saving…':'Save agent'}</button></form>}
    <div className="agent-dashboard__content mt-7 overflow-hidden rounded-2xl border bg-white">{agents.length===0?<div className="p-10 text-center text-[#66878b]"><Users className="mx-auto mb-3"/>Abhi koi saved agent nahi mila.</div>:<div className="divide-y">{agents.map(agent=><article key={agent.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div className="flex items-center gap-4">{agent.avatar?<img src={agent.avatar} alt="" className="size-12 rounded-xl object-cover"/>:<div className="grid size-12 place-items-center rounded-xl bg-[#e9f4f4] font-bold">{agent.name?.[0]}</div>}<div><h3 className="font-bold">{agent.name} <span className="ml-2 text-xs font-medium text-[#66878b]">Owner</span></h3><p className="text-sm text-[#66878b]">{agent.agency} · {agent.email}</p></div></div><div className="flex gap-2"><button onClick={()=>edit(agent)} className="rounded-lg border p-2" aria-label="Edit"><Pencil size={16}/></button><button onClick={()=>remove(agent)} className="rounded-lg border p-2 text-red-700" aria-label="Delete"><Trash2 size={16}/></button></div></article>)}</div>}</div>
  </section></main>;
}
