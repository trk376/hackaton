import React from 'react';
import { Target, Megaphone, Users, Store } from 'lucide-react';

const OBJECTIFS = [
    { id: "NOTORIETE", label: "Notoriété", icon: Megaphone, desc: "Faire connaître la marque" },
    { id: "TRAFIC", label: "Trafic Web", icon: Users, desc: "Générer des clics" },
    { id: "IMAGE", label: "Image de Marque", icon: Target, desc: "Positionnement Premium" },
    { id: "DRIVE", label: "Drive-to-Store", icon: Store, desc: "Visites magasin" },
];

export default function StepBudget({ data, update }) {

    const toggleObj = (id) => {
        const current = data.objectifs;
        const updated = current.includes(id) ? current.filter(i => i !== id) : [...current, id];
        update({ ...data, objectifs: updated });
    };

    return (
        <div className="space-y-8">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Le nerf de la guerre</h2>
                <p className="text-slate-500">Quel est votre budget et vos objectifs ?</p>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-3xl border border-blue-100 shadow-sm">
                <div className="flex justify-between items-end mb-6">
                    <label className="text-xl font-bold text-blue-900">Budget Global</label>
                    <div className="text-4xl font-black text-blue-600">{data.budget_max.toLocaleString()} €</div>
                </div>
                <input
                    type="range" min="500" max="20000" step="100"
                    value={data.budget_max}
                    onChange={(e) => update({ ...data, budget_max: Number(e.target.value) })}
                    className="w-full h-4 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-sm text-blue-400 mt-2 font-medium">
                    <span>500 €</span>
                    <span>20 000 € +</span>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-slate-700 mb-4">Objectifs prioritaires</h3>
                <div className="grid grid-cols-2 gap-4">
                    {OBJECTIFS.map(obj => (
                        <div
                            key={obj.id} onClick={() => toggleObj(obj.id)}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start space-x-3
                ${data.objectifs.includes(obj.id)
                                    ? 'border-blue-500 bg-blue-50 shadow-md ring-1 ring-blue-500'
                                    : 'border-gray-100 hover:border-blue-200 bg-white'}`}
                        >
                            <div className={`p-2 rounded-lg ${data.objectifs.includes(obj.id) ? 'bg-blue-200 text-blue-700' : 'bg-gray-100 text-gray-400'}`}>
                                <obj.icon size={20} />
                            </div>
                            <div>
                                <h4 className={`font-bold ${data.objectifs.includes(obj.id) ? 'text-blue-900' : 'text-slate-700'}`}>{obj.label}</h4>
                                <p className="text-xs text-slate-500 mt-1">{obj.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}