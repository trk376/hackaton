import React from 'react';
import { Check, MapPin } from 'lucide-react';

const OPTIONS_AGE = ["15-24", "25-40", "41-60", "60+"];
const OPTIONS_CSP = ["CSP+", "CSP-", "ACTIFS", "RETRAITES"];
const OPTIONS_SEXE = ["FEMME", "HOMME", "MIXTE"];

export default function StepTarget({ data, update }) {

    const toggleSelection = (field, value) => {
        const current = data[field] || [];
        const updated = current.includes(value)
            ? current.filter(item => item !== value)
            : [...current, value];
        update({ ...data, [field]: updated });
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Qui est votre cible ?</h2>
                <p className="text-slate-500">L'IA sélectionnera les supports les plus affinitaires.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Tranche d'âge</h3>
                    <div className="flex flex-wrap gap-2">
                        {OPTIONS_AGE.map(age => (
                            <SelectionPill
                                key={age} label={age} selected={data.cibles_age.includes(age)}
                                onClick={() => toggleSelection('cibles_age', age)}
                            />
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Catégorie Socio-Pro</h3>
                    <div className="flex flex-wrap gap-2">
                        {OPTIONS_CSP.map(csp => (
                            <SelectionPill
                                key={csp} label={csp} selected={data.cibles_csp.includes(csp)}
                                onClick={() => toggleSelection('cibles_csp', csp)}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Sexe</h3>
                <div className="flex flex-wrap gap-3">
                    {OPTIONS_SEXE.map(sexe => (
                        <SelectionPill
                            key={sexe} label={sexe} selected={data.cibles_sexe.includes(sexe)}
                            onClick={() => toggleSelection('cibles_sexe', sexe)}
                        />
                    ))}
                </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center">
                    <MapPin className="w-5 h-5 mr-2" /> Zone Géographique
                </h3>
                <select
                    value={data.zone_geo}
                    onChange={(e) => update({ ...data, zone_geo: e.target.value })}
                    className="w-full p-3 bg-white border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none text-slate-700"
                >
                    <option value="Corse-du-Sud">Corse-du-Sud (2A)</option>
                    <option value="Haute-Corse">Haute-Corse (2B)</option>
                    <option value="Corse Entière">Corse Entière</option>
                </select>
            </div>
        </div>
    );
}

const SelectionPill = ({ label, selected, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-lg font-medium border-2 transition-all duration-200 flex items-center
      ${selected
                ? 'border-blue-600 bg-blue-600 text-white shadow-md transform scale-105'
                : 'border-gray-200 text-gray-500 hover:border-gray-400 bg-white'}`}
    >
        {selected && <Check className="w-4 h-4 mr-1" />}
        {label}
    </button>
);