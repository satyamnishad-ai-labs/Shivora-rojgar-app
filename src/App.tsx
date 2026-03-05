/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  User as UserIcon, 
  Briefcase, 
  MapPin, 
  Phone, 
  MessageCircle, 
  Plus, 
  Settings as SettingsIcon, 
  LogOut, 
  ChevronRight,
  Mic,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { TRANSLATIONS, Language } from './translations';
import { User, Job, AppState } from './types';
import VoiceHelp from './components/VoiceHelp';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<AppState>('language');
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'labor' | 'contractor' | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showVoiceHelp, setShowVoiceHelp] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedLang = localStorage.getItem('lang');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setView('dashboard');
    }
    if (savedLang) {
      setLang(savedLang as Language);
    }
  }, []);

  useEffect(() => {
    if (view === 'job_listings' || (view === 'dashboard' && user?.role === 'labor')) {
      fetchJobs();
    }
    if (view === 'worker_listings' || (view === 'dashboard' && user?.role === 'contractor')) {
      fetchWorkers();
    }
  }, [view, user]);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWorkers = async () => {
    try {
      const res = await fetch('/api/workers');
      const data = await res.json();
      setWorkers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegister = async (formData: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, role }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
      setView('dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async (formData: any) => {
    setLoading(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, contractor_id: user?.id }),
      });
      if (res.ok) {
        setView('dashboard');
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateAvailability = async (status: string) => {
    try {
      const res = await fetch('/api/users/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user?.id, availability: status }),
      });
      const data = await res.json();
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setView('language');
  };

  const ScreenWrapper = ({ children, title, showBack = true }: { children: React.ReactNode, title?: string, showBack?: boolean }) => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-slate-50 pb-20"
    >
      <header className="bg-navy text-white p-4 sticky top-0 z-10 shadow-md flex items-center gap-3">
        {showBack && view !== 'dashboard' && (
          <button onClick={() => setView('dashboard')} className="p-1">
            <ChevronRight className="rotate-180" />
          </button>
        )}
        <div className="flex-1 flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <Briefcase size={18} className="text-primary" />
          </div>
          <h1 className="text-xl font-bold">{title || t.appName}</h1>
        </div>
        <button onClick={() => setView('settings')} className="p-1">
          <SettingsIcon size={20} />
        </button>
      </header>
      <main className="p-4 max-w-md mx-auto">
        {children}
      </main>
    </motion.div>
  );

  if (view === 'language') {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-6 text-white">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-12"
        >
          <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl overflow-hidden">
            <img src="https://storage.googleapis.com/generativeai-downloads/images/shivora_logo.png" alt="Shivora Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">SHIVORA</h1>
          <p className="text-primary font-medium">ROZGAR • रोज़गार • রোজগার</p>
        </motion.div>

        <div className="w-full max-w-xs space-y-4">
          <p className="text-center text-slate-300 mb-2 font-medium">{t.selectLanguage}</p>
          {(['en', 'hi', 'bn', 'ur'] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => {
                setLang(l);
                localStorage.setItem('lang', l);
                setView('role');
              }}
              className="w-full bg-white text-navy py-4 rounded-2xl font-bold text-xl shadow-lg active:scale-95 transition-transform flex items-center justify-between px-6"
            >
              <span>{l === 'en' ? 'English' : l === 'hi' ? 'हिन्दी' : l === 'bn' ? 'বাংলা' : 'اردو'}</span>
              <ChevronRight size={20} className="text-primary" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'role') {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col p-6">
        <div className="flex-1 flex flex-col justify-center gap-6">
          <h2 className="text-3xl font-bold text-stone-900 text-center mb-4">{t.appName}</h2>
          
          <button
            onClick={() => { setRole('labor'); setView('register'); }}
            className="group bg-white border-2 border-emerald-100 p-8 rounded-3xl shadow-sm hover:shadow-md hover:border-emerald-500 transition-all flex flex-col items-center gap-4 active:scale-95"
          >
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <UserIcon size={40} />
            </div>
            <span className="text-2xl font-bold text-stone-800">{t.iAmLabor}</span>
          </button>

          <button
            onClick={() => { setRole('contractor'); setView('register'); }}
            className="group bg-white border-2 border-orange-100 p-8 rounded-3xl shadow-sm hover:shadow-md hover:border-orange-500 transition-all flex flex-col items-center gap-4 active:scale-95"
          >
            <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
              <Briefcase size={40} />
            </div>
            <span className="text-2xl font-bold text-stone-800">{t.iAmContractor}</span>
          </button>
        </div>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <ScreenWrapper title={t.register} showBack={false}>
        <div className="space-y-6">
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3">
            <AlertCircle className="text-emerald-600" />
            <p className="text-sm text-emerald-800 font-medium">
              {role === 'labor' ? "Workers: Fill details to find jobs." : "Contractors: Fill details to hire workers."}
            </p>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const data = Object.fromEntries(formData.entries());
            handleRegister(data);
          }} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1">{t.name}</label>
              <input name="name" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. Rahul Kumar" />
            </div>
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1">{t.mobile}</label>
              <input name="mobile" type="tel" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="10-digit number" />
            </div>
            
            {role === 'labor' ? (
              <>
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1">{t.nationality}</label>
                  <input name="nationality" className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. Indian" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1">{t.skills}</label>
                  <select name="skills" className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg">
                    {Object.entries(t.skillsList).map(([key, val]) => (
                      <option key={key} value={val}>{val}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1">{t.experience}</label>
                  <input name="experience" className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. 5 Years" />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">{t.company}</label>
                <input name="company" className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="Company Name" />
              </div>
            )}

            <button 
              disabled={loading}
              type="submit" 
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-xl shadow-lg active:scale-95 disabled:opacity-50 mt-4"
            >
              {loading ? "..." : t.register}
            </button>
          </form>
        </div>
      </ScreenWrapper>
    );
  }

  if (view === 'dashboard') {
    return (
      <ScreenWrapper title={t.appName} showBack={false}>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <UserIcon size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold">{user?.name}</h3>
                <p className="text-slate-500 font-medium">{user?.role === 'labor' ? t.iAmLabor : t.iAmContractor}</p>
              </div>
            </div>
            
            {user?.role === 'labor' && (
              <div className="mt-4 pt-4 border-t border-slate-50">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">{t.availability.label}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['available_today', 'available_tomorrow', 'not_available'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => updateAvailability(status)}
                      className={`py-2 px-1 rounded-xl text-[10px] font-bold text-center transition-all ${
                        user.availability === status 
                        ? 'bg-primary text-white shadow-md' 
                        : 'bg-slate-50 text-slate-500 border border-slate-100'
                      }`}
                    >
                      {(t.availability as any)[status]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-slate-600 mt-4">
              <MapPin size={18} className="text-primary" />
              <span className="font-medium">Nearby Area</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {user?.role === 'labor' ? (
              <>
                <button 
                  onClick={() => setView('job_listings')}
                  className="bg-primary text-white p-6 rounded-3xl flex items-center justify-between shadow-lg active:scale-95"
                >
                  <div className="flex items-center gap-4">
                    <Search size={32} />
                    <span className="text-2xl font-bold">{t.findJobs}</span>
                  </div>
                  <ChevronRight />
                </button>
                
                <div className="mt-4">
                  <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <AlertCircle size={20} className="text-primary" />
                    {t.nearbyJobs}
                  </h4>
                  <div className="space-y-4">
                    {jobs.slice(0, 3).map(job => (
                      <div key={job.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-bold text-lg text-primary">{job.job_type}</h5>
                          <span className="bg-primary/10 text-primary px-2 py-1 rounded-lg text-xs font-bold">₹{job.wage}/day</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-3">
                          <MapPin size={14} />
                          <span>{job.location_name || 'Nearby'}</span>
                        </div>
                        <button 
                          onClick={() => window.open(`tel:${job.contractor_mobile}`)}
                          className="w-full bg-slate-50 text-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                        >
                          <Phone size={18} /> {t.call}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setView('post_job')}
                  className="bg-orange-500 text-white p-6 rounded-3xl flex items-center justify-between shadow-lg active:scale-95"
                >
                  <div className="flex items-center gap-4">
                    <Plus size={32} />
                    <span className="text-2xl font-bold">{t.postJob}</span>
                  </div>
                  <ChevronRight />
                </button>

                <button 
                  onClick={() => setView('worker_listings')}
                  className="bg-white border-2 border-slate-200 text-slate-800 p-6 rounded-3xl flex items-center justify-between shadow-sm active:scale-95"
                >
                  <div className="flex items-center gap-4">
                    <Search size={32} className="text-primary" />
                    <span className="text-2xl font-bold">{t.findWorkers}</span>
                  </div>
                  <ChevronRight />
                </button>

                <div className="mt-4">
                  <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                    <UserIcon size={20} className="text-primary" />
                    {t.nearbyWorkers}
                  </h4>
                  <div className="space-y-4">
                    {workers.slice(0, 3).map(worker => (
                      <div key={worker.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                            {worker.name[0]}
                          </div>
                          <div className="flex-1">
                            <h5 className="font-bold">{worker.name}</h5>
                            <p className="text-xs text-slate-500 font-medium">{worker.skills}</p>
                          </div>
                          <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase ${
                            worker.availability === 'available_today' ? 'bg-green-100 text-green-700' :
                            worker.availability === 'available_tomorrow' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {(t.availability as any)[worker.availability || 'available_today']}
                          </div>
                        </div>
                        <button 
                          onClick={() => window.open(`tel:${worker.mobile}`)}
                          className="w-full bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                        >
                          <Phone size={18} /> {t.call}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Voice Help CTA */}
          <button 
            onClick={() => setShowVoiceHelp(true)}
            className="w-full bg-navy text-white p-6 rounded-3xl shadow-xl flex items-center gap-4 mt-8 text-left active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center animate-pulse">
              <Mic size={28} />
            </div>
            <div>
              <h4 className="font-bold text-lg">{t.voiceHelp}</h4>
              <p className="text-slate-400 text-sm">{t.voiceHelpDesc}</p>
            </div>
          </button>
        </div>

        <AnimatePresence>
          {showVoiceHelp && (
            <VoiceHelp lang={lang} onClose={() => setShowVoiceHelp(false)} />
          )}
        </AnimatePresence>
      </ScreenWrapper>
    );
  }

  if (view === 'job_listings') {
    return (
      <ScreenWrapper title={t.findJobs}>
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job.id} className="bg-white p-5 rounded-3xl shadow-sm border border-stone-100">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h5 className="font-bold text-xl text-emerald-700">{job.job_type}</h5>
                  <p className="text-stone-500 font-medium">{job.contractor_name}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-emerald-600">₹{job.wage}</div>
                  <div className="text-xs text-stone-400 font-bold">PER DAY</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2 text-stone-600 text-sm">
                  <MapPin size={16} className="text-emerald-500" />
                  <span>{job.location_name || 'Nearby'}</span>
                </div>
                <div className="flex items-center gap-2 text-stone-600 text-sm">
                  <Briefcase size={16} className="text-emerald-500" />
                  <span>{job.duration}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => window.open(`tel:${job.contractor_mobile}`)}
                  className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95"
                >
                  <Phone size={20} /> {t.call}
                </button>
                <button 
                  onClick={() => window.open(`https://wa.me/${job.contractor_mobile}`)}
                  className="w-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center active:scale-95"
                >
                  <MessageCircle size={24} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </ScreenWrapper>
    );
  }

  if (view === 'worker_listings') {
    return (
      <ScreenWrapper title={t.findWorkers}>
        <div className="space-y-4">
          {workers.map(worker => (
            <div key={worker.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-black text-2xl">
                  {worker.name[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-xl">{worker.name}</h5>
                    <div className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase ${
                      worker.availability === 'available_today' ? 'bg-green-100 text-green-700' :
                      worker.availability === 'available_tomorrow' ? 'bg-blue-100 text-blue-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {(t.availability as any)[worker.availability || 'available_today']}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-primary font-bold text-sm">
                    <CheckCircle2 size={14} />
                    <span>{worker.skills}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm font-medium text-slate-500">
                <div className="flex items-center gap-2">
                  <MapPin size={16} />
                  <span>{worker.location_name || 'Nearby'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase size={16} />
                  <span>{worker.experience || 'New'}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => window.open(`tel:${worker.mobile}`)}
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95"
                >
                  <Phone size={20} /> {t.call}
                </button>
                <button 
                  onClick={() => window.open(`https://wa.me/${worker.mobile}`)}
                  className="w-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center active:scale-95"
                >
                  <MessageCircle size={24} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </ScreenWrapper>
    );
  }

  if (view === 'post_job') {
    return (
      <ScreenWrapper title={t.postJob}>
        <form onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          handlePostJob(Object.fromEntries(formData.entries()));
        }} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1">{t.jobType}</label>
            <select name="job_type" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg">
              {Object.entries(t.skillsList).map(([key, val]) => (
                <option key={key} value={val}>{val}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1">{t.workersNeeded}</label>
            <input name="workers_needed" type="number" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. 5" />
          </div>
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1">{t.wage} (₹)</label>
            <input name="wage" type="number" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. 500" />
          </div>
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1">{t.duration}</label>
            <input name="duration" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" placeholder="e.g. 2 Days" />
          </div>
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-1">{t.startDate}</label>
            <input name="start_date" type="date" required className="w-full p-4 bg-white border-2 border-stone-200 rounded-2xl focus:border-emerald-500 outline-none text-lg" />
          </div>
          <button 
            disabled={loading}
            type="submit" 
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-xl shadow-lg active:scale-95 disabled:opacity-50 mt-4"
          >
            {loading ? "..." : t.postJob}
          </button>
        </form>
      </ScreenWrapper>
    );
  }

  if (view === 'settings') {
    return (
      <ScreenWrapper title={t.settings}>
        <div className="space-y-6">
          <div className="bg-white rounded-3xl overflow-hidden border border-stone-100 shadow-sm">
            <div className="p-4 bg-stone-50 border-b border-stone-100 font-bold text-stone-500 uppercase text-xs tracking-wider">
              {t.changeLanguage}
            </div>
            {(['en', 'hi', 'bn', 'ur'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLang(l);
                  localStorage.setItem('lang', l);
                }}
                className={`w-full p-5 flex items-center justify-between border-b border-stone-50 last:border-0 active:bg-stone-50 ${lang === l ? 'text-emerald-600 font-bold' : 'text-stone-800'}`}
              >
                <span>{l === 'en' ? 'English' : l === 'hi' ? 'हिन्दी' : l === 'bn' ? 'বাংলা' : 'اردو'}</span>
                {lang === l && <CheckCircle2 size={20} />}
              </button>
            ))}
          </div>

          <button 
            onClick={logout}
            className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95"
          >
            <LogOut size={20} /> {t.logout}
          </button>
        </div>
      </ScreenWrapper>
    );
  }

  return null;
}
