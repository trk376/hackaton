import React, { useState } from 'react';
import { Wand2, Calculator } from 'lucide-react';
import MediaWizard from './components/MediaWizard';
import SimulationMode from './components/SimulationMode';

function App() {
  // C'est cette variable qui décide quel écran on affiche
  const [mode, setMode] = useState('wizard'); // 'wizard' ou 'simulation'

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">

      {/* HEADER AVEC NAVIGATION */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-sm">
              C
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">Corse-Matin Publicité</h1>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Outil d'aide à la décision</p>
            </div>
          </div>

          {/* LE MENU DE NAVIGATION (C'est ça qui vous manque) */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <TabButton
              active={mode === 'wizard'}
              onClick={() => setMode('wizard')}
              icon={Wand2}
              label="Assistant IA"
            />
            <TabButton
              active={mode === 'simulation'}
              onClick={() => setMode('simulation')}
              icon={Calculator}
              label="Simulateur Expert"
            />
          </div>
        </div>
      </header>

      {/* CONTENU VARIABLE */}
      <main className="flex-1 py-8">
        {/* Si mode est 'wizard', on affiche le formulaire. Sinon, le simulateur. */}
        {mode === 'wizard' ? <MediaWizard /> : <SimulationMode />}
      </main>

      <footer className="text-center text-slate-400 text-xs pb-4">
        © 2025 Hackathon Corse-Matin - Université de Corse
      </footer>
    </div>
  );
}

// Petit composant pour le style des boutons
const TabButton = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200
      ${active
        ? 'bg-white text-blue-600 shadow-sm'
        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'}`}
  >
    <Icon size={16} className="mr-2" />
    {label}
  </button>
);

export default App;