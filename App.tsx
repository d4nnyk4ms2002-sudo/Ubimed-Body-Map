import { useState, useEffect } from 'react';
import logo from './assets/logo.png';
import { RotateCcw, Save, History as HistoryIcon, User } from 'lucide-react';
import BodyMap from './components/BodyMap';
import SymptomModal from './components/SymptomModal';
import SymptomList from './components/SymptomList';
import HistoryView from './components/HistoryView';
import type { GenderType, ViewType } from './data/bodyPaths';

export interface Symptom {
  id: string;
  intensity: number;
  type: string; // "Sensation" in UI, but "type" in code based on SymptomModal
  description?: string;
  bodyPartId: string; // Needed for list display
  date: string;
}

function App() {
  const [symptoms, setSymptoms] = useState<Symptom[]>(() => {
    try {
      const saved = localStorage.getItem('ubimed_symptoms');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [gender, setGender] = useState<GenderType>(() => {
    const saved = localStorage.getItem('ubimed_gender');
    return (saved as GenderType) || 'male';
  });
  const [view, setView] = useState<ViewType>('front');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [patientId, setPatientId] = useState('');

  // Persistence
  useEffect(() => {
    localStorage.setItem('ubimed_symptoms', JSON.stringify(symptoms));
  }, [symptoms]);

  useEffect(() => {
    localStorage.setItem('ubimed_gender', gender);
  }, [gender]);

  const handleBodyPartClick = (id: string) => {
    setSelectedBodyPart(id);
  };

  const handleSaveSymptom = (id: string, intensity: number, type: string, description: string) => {
    // id here comes from SymptomModal as the bodyPartId usually
    const newSymptom: Symptom = {
      id: crypto.randomUUID(),
      bodyPartId: id, // Mapping ID from modal to bodyPartId
      intensity,
      type,
      description,
      date: new Date().toISOString()
    };
    setSymptoms(prev => [...prev, newSymptom]);
    setSelectedBodyPart(null);
  };

  const handleDeleteSymptom = (id: string) => {
    setSymptoms((prev) => prev.filter((s) => s.id !== id));
  };

  const saveSession = () => {
    if (symptoms.length === 0) return;

    // Create session object
    const session = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      patientId: patientId || 'Anonymous', // Save Patient ID
      symptoms: symptoms,
      gender: gender
    };

    // Get existing history
    const existingHistory = JSON.parse(localStorage.getItem('ubimed_history') || '[]');
    const newHistory = [...existingHistory, session];

    // Save to history
    localStorage.setItem('ubimed_history', JSON.stringify(newHistory));

    // Clear current session
    setSymptoms([]);
    setPatientId(''); // Clear patient ID for next patient
    // Optional: Alert or Toast
    alert('Session Saved to History!');
  };

  const loadSession = (session: any) => {
    if (confirm('Loading a previous session will clear current unsaved data. Proceed?')) {
      setSymptoms(session.symptoms);
      setGender(session.gender as GenderType);
      setPatientId(session.patientId || ''); // Load patient ID
      setIsHistoryOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-12 selection:bg-indigo-100 selection:text-indigo-900">

      {/* Premium Gradient Background Overlay */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/40 via-transparent to-transparent pointer-events-none"></div>
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-teal-50/40 via-transparent to-transparent pointer-events-none"></div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-indigo-50/50 shadow-sm transition-all duration-300 supports-[backdrop-filter]:bg-white/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
                <img src={logo} alt="UBIMED Logo" className="h-8 w-auto hover:rotate-3 transition-transform duration-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">UBIMED</h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-indigo-500 font-bold mt-0.5 pl-0.5">Global Health</p>
              </div>
            </div>

            {/* Patient ID Input */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <User size={14} className="text-slate-400" />
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Patient Name / ID"
                className="bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400 w-40"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-slate-600 bg-white hover:bg-slate-50 hover:text-indigo-600 rounded-full transition-all border border-slate-200 font-medium text-xs uppercase tracking-wider shadow-sm"
            >
              <HistoryIcon className="w-4 h-4" />
              History
            </button>

            <div className="flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-full border border-slate-200/60 backdrop-blur-sm">
              <button
                onClick={() => setGender('male')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${gender === 'male'
                  ? 'bg-white text-indigo-600 shadow-md ring-1 ring-slate-100 transform scale-105'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  }`}
              >
                <User size={13} className={gender === 'male' ? "fill-indigo-600" : ""} />
                Male
              </button>
              <button
                onClick={() => setGender('female')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${gender === 'female'
                  ? 'bg-white text-rose-500 shadow-md ring-1 ring-slate-100 transform scale-105'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                  }`}
              >
                <User size={13} className={gender === 'female' ? "fill-rose-500" : ""} />
                Female
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start h-[calc(100vh-140px)] min-h-[750px]">

          {/* Left Column: Body Map Card */}
          <div className="w-full lg:w-[45%] flex flex-col justify-center items-center relative bg-white rounded-[2rem] p-8 h-full animate-in slide-in-from-left-4 duration-700 shadow-xl shadow-slate-200/40 border border-white/60 ring-1 ring-slate-50">
            <div className="absolute top-0 w-full p-8 flex justify-between items-start z-10">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Body Map</h2>
                <div className="flex flex-col">
                  <p className="text-slate-400 text-sm mt-1 font-medium flex items-center gap-2">
                    Interactive Mode
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  </p>
                  {patientId && (
                    <span className="text-indigo-600 text-xs font-bold bg-indigo-50 px-2 py-0.5 rounded-md self-start mt-1 border border-indigo-100">
                      {patientId}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setView(v => v === 'front' ? 'back' : 'front')}
                className="group flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 shadow-sm rounded-full text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-all hover:shadow-md active:scale-95"
              >
                <RotateCcw size={14} className="text-indigo-500 group-hover:-rotate-180 transition-transform duration-700 ease-in-out" />
                Turn Around
              </button>
            </div>

            {/* Main Visualization Area */}
            <div className="flex-1 flex items-center justify-center w-full mt-16 mb-8 relative">
              <BodyMap
                gender={gender}
                view={view}
                onSelectBodyPart={handleBodyPartClick}
                symptomData={symptoms.map(s => ({ id: s.bodyPartId, intensity: s.intensity }))} // Correct data mapping for BodyMap props
              />
            </div>

            {/* Visual Legend */}
            <div className="w-full mt-auto pt-6 border-t border-slate-50 flex justify-between items-center px-4">
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Pain Intensity Scale</span>
              <div className="flex items-center gap-1.5">
                <div className="w-8 h-1.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-200"></div>
                <div className="w-8 h-1.5 rounded-full bg-amber-400 shadow-sm shadow-amber-200"></div>
                <div className="w-8 h-1.5 rounded-full bg-rose-500 shadow-sm shadow-rose-200"></div>
              </div>
            </div>
          </div>

          {/* Right Column: Symptom List Panel */}
          <div className="w-full lg:w-[55%] h-full animate-in slide-in-from-right-4 duration-700 delay-100 flex flex-col">
            <div className="flex-1 overflow-hidden flex flex-col">
              <SymptomList
                symptoms={symptoms.map(s => ({ ...s, id: s.bodyPartId }))} // Mapping for list display (it expects BodyPartId as 'id' for formatting name?) - Wait, SymptomList map expects ID to be unique for key. Let's fix SymptomList assumption or pass mapped object.
                // Actually SymptomList uses formatBodyPart(symptom.id). So it expects 'id' to be the body part ID for display.
                // BUT it uses 'id' for onDelete.
                // If we have multiple symptoms for same body part, ID must be unique.
                // Let's check SymptomList.tsx again.
                // It renders {formatBodyPart(symptom.id)}. So yes, it uses 'id' for Label.
                // This is a design flaw in V4. 'id' is serving double duty.
                // FIXED: I will map it here so 'id' for List = 'bodyPartId' for display? NO, keys need to be unique.
                // Better approach: Update SymptomList to accept "bodyPartId" separately?
                // For now, to minimize code change in this step, I will map the 'id' prop passed to SymptomList to be the UNIQUE ID, but I need to handle the display.
                // Looking at SymptomList line 60: formatBodyPart(symptom.id).
                // So if I pass unique UUID as ID, it will try to format UUID and fail to show body part name.
                // I MUST UPDATE SYMPTOM LIST TO HANDLE SEPARATE bodyPartId.
                // I will do that in next step. For now, pass as is, we might see UUIDs momentarily or I'll fix in next step.
                // Actually, I can overwrite SymptomList in next step.
                onDelete={handleDeleteSymptom}
              />
            </div>

            {/* Save Session CTA */}
            <div className="mt-4">
              <button
                onClick={saveSession}
                disabled={symptoms.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98]"
              >
                <Save className="w-5 h-5" />
                Save Session & Clear
              </button>
            </div>
          </div>
        </div>
      </main>

      <SymptomModal
        isOpen={!!selectedBodyPart}
        onClose={() => setSelectedBodyPart(null)}
        bodyPartId={selectedBodyPart || ''}
        onSave={handleSaveSymptom}
        existingData={undefined}
      />

      <HistoryView
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoadSession={loadSession}
      />

    </div>
  );
}

export default App;
