import React from 'react';

export default function StepContext({ data, update }) {
    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-slate-800">Commençons par les bases</h2>
                <p className="text-slate-500">Définissez le cadre de votre campagne publicitaire.</p>
            </div>

            {/* Nom de la campagne */}
            <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nom de la campagne</label>
                <input
                    type="text"
                    value={data.nom_campagne}
                    onChange={(e) => update({ ...data, nom_campagne: e.target.value })}
                    placeholder="Ex: Soldes d'Été 2025"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Date de début</label>
                    <input
                        type="date"
                        value={data.start_date}
                        onChange={(e) => update({ ...data, start_date: e.target.value })}
                        className="w-full p-4 border border-gray-300 rounded-xl focus:border-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Date de fin</label>
                    <input
                        type="date"
                        value={data.end_date}
                        onChange={(e) => update({ ...data, end_date: e.target.value })}
                        className="w-full p-4 border border-gray-300 rounded-xl focus:border-blue-500 outline-none"
                    />
                </div>
            </div>
        </div>
    );
}