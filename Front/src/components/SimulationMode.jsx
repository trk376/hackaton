import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, BarChart3, Eraser, LayoutList, Filter } from 'lucide-react';
import ResultView from './ResultView';

// Petit dictionnaire pour afficher des jolis noms dans le menu (Optionnel)
const LABELS_TYPES = {
    "PRINT": "📰 Presse Papier",
    "MAGAZINE": "magazine Magazines",
    "DIGITAL": "💻 Digital / Web",
    "SOCIAL": "📱 Réseaux Sociaux",
    "PACK": "📦 Packs Promo"
};

export default function SimulationMode() {
    // --- ETATS (DATA) ---
    const [catalogue, setCatalogue] = useState([]);
    const [mediaPlan, setMediaPlan] = useState([]); // La liste des supports choisis
    const [kpiResult, setKpiResult] = useState(null); // Le résultat de la simulation
    const [loading, setLoading] = useState(false);

    // --- ETATS (FORMULAIRE DE SAISIE) ---
    const [selectedType, setSelectedType] = useState("");
    const [selectedItem, setSelectedItem] = useState("");
    const [quantity, setQuantity] = useState(1);

    // Ajoutez ceci au début de votre composant
    const [remise, setRemise] = useState(0);

    // Calculs préalables pour simplifier le JSX
    const totalBrut = mediaPlan.reduce((sum, i) => sum + (i.prix_ht * i.quantite), 0);
    const montantRemise = totalBrut * (remise / 100);
    const totalNet = totalBrut - montantRemise;
    const montantTVA = totalNet * 0.20;
    const totalTTC = totalNet + montantTVA;

    // --- ETATS (CIBLAGE) ---
    const [target, setTarget] = useState({
        sexe: "MIXTE",
        age: "TOUS"
    });

    // Chargement du catalogue au démarrage
    useEffect(() => {
        axios.get('http://127.0.0.1:8000/api/catalogue')
            .then(res => setCatalogue(res.data))
            .catch(err => console.error("Erreur chargement catalogue", err));
    }, []);

    // --- LOGIQUE METIER ---

    // 1. Filtrer les formats disponibles selon le Type choisi
    const availableTypes = [...new Set(catalogue.map(i => i.type))];
    const availableFormats = catalogue.filter(i => i.type === selectedType);

    // 2. Ajouter une ligne au plan
    const addLineToPlan = () => {
        if (!selectedItem || quantity < 1) return;

        const itemData = catalogue.find(i => i.id === selectedItem);
        if (!itemData) return;

        // On regarde si on a déjà ce format dans le plan pour cumuler
        const existingIndex = mediaPlan.findIndex(line => line.id === selectedItem);

        if (existingIndex >= 0) {
            const updatedPlan = [...mediaPlan];
            updatedPlan[existingIndex].quantite += parseInt(quantity);
            setMediaPlan(updatedPlan);
        } else {
            setMediaPlan([...mediaPlan, { ...itemData, quantite: parseInt(quantity) }]);
        }

        // Reset des champs
        setSelectedItem("");
        setQuantity(1);
        // On cache les résultats car le plan a changé
        setKpiResult(null);
    };

    // 3. Supprimer une ligne
    const removeLine = (index) => {
        const updated = mediaPlan.filter((_, i) => i !== index);
        setMediaPlan(updated);
        setKpiResult(null);
    };

    // 4. LANCER LA SIMULATION (APPEL API)
    const handleSimulation = async () => {
        setLoading(true);
        try {
            const payload = {
                items: mediaPlan.map(i => ({ id: i.id, quantite: i.quantite })),
                target_sexe: target.sexe,
                target_age: target.age
            };

            const response = await axios.post('http://127.0.0.1:8000/api/plan/simulate', payload);

            setKpiResult({
                cout_total: mediaPlan.reduce((sum, i) => sum + (i.prix_ht * i.quantite), 0),
                items: mediaPlan.map(i => ({
                    nom_support: i.nom,
                    type_media: i.type,
                    cout_total_ligne: i.prix_ht * i.quantite,
                    quantite: i.quantite,
                    dates_diffusion: []
                })),
                kpis: response.data,
                message_conseil: `Simulation effectuée pour la cible : ${target.sexe} / ${target.age}.`
            });
        } catch (error) {
            console.error(error);
            alert("Erreur lors de la simulation. Vérifiez que le Backend tourne.");
        } finally {
            setLoading(false);
        }
    };

    // --- RENDU GRAPHIQUE ---
    return (
        <div className="max-w-5xl mx-auto p-6 min-h-screen pb-20">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-6">
                <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                    <LayoutList className="mr-3 text-blue-600" /> Saisie de Plan Média
                </h1>
            </div>

            {/* --- BLOC 1 : CIBLAGE (Qui on vise ?) --- */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                    <Filter className="text-blue-600" size={20} />
                    Définir la Cible Prioritaire :
                </div>

                <div className="flex gap-4">
                    <select
                        value={target.sexe}
                        onChange={(e) => setTarget({ ...target, sexe: e.target.value })}
                        className="bg-slate-50 border border-gray-300 text-slate-700 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none font-medium"
                    >
                        <option value="MIXTE">👫 Tous (Mixte)</option>
                        <option value="FEMME">👩 Femmes</option>
                        <option value="HOMME">👨 Hommes</option>
                    </select>

                    <select
                        value={target.age}
                        onChange={(e) => setTarget({ ...target, age: e.target.value })}
                        className="bg-slate-50 border border-gray-300 text-slate-700 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none font-medium"
                    >
                        <option value="TOUS">🎂 Tous âges</option>
                        <option value="25-49">🚀 Actifs (25-49 ans)</option>
                        <option value="50+">👴 Seniors (50 ans +)</option>
                    </select>
                </div>
            </div>

            {/* --- BLOC 2 : FORMULAIRE D'AJOUT --- */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
                <div className="grid grid-cols-12 gap-4 items-end">

                    {/* 1. Type */}
                    <div className="col-span-3">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Type de support</label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none"
                            value={selectedType}
                            onChange={e => { setSelectedType(e.target.value); setSelectedItem(""); }}
                        >
                            <option value="">-- Catégorie --</option>
                            {availableTypes.map(t => (
                                <option key={t} value={t}>{LABELS_TYPES[t] || t}</option>
                            ))}
                        </select>
                    </div>

                    {/* 2. Format */}
                    <div className="col-span-6">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Format / Emplacement</label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none disabled:opacity-50 disabled:bg-gray-100"
                            value={selectedItem}
                            onChange={e => setSelectedItem(e.target.value)}
                            disabled={!selectedType}
                        >
                            <option value="">-- Choisir un format --</option>
                            {availableFormats.map(item => (
                                <option key={item.id} value={item.id}>
                                    {item.nom} ({item.prix_ht} €)
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 3. Quantité */}
                    <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Qté</label>
                        <input
                            type="number"
                            min="1"
                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none text-center font-bold"
                            value={quantity}
                            onChange={e => setQuantity(e.target.value)}
                        />
                    </div>

                    {/* 4. Bouton */}
                    <div className="col-span-2">
                        <button
                            onClick={addLineToPlan}
                            disabled={!selectedItem}
                            className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex justify-center items-center shadow-md hover:shadow-lg transform active:scale-95"
                        >
                            <Plus size={20} className="mr-1" /> Ajouter
                        </button>
                    </div>
                </div>
            </div>

            {/* --- BLOC 3 : LE PLAN (TABLEAU) --- */}
            {mediaPlan.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8 animate-in fade-in slide-in-from-bottom-4">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Type</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Support</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">P.U.</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Qté</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Total</th>
                                <th className="p-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {mediaPlan.map((line, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                                            {line.type}
                                        </span>
                                    </td>
                                    <td className="p-4 font-medium text-slate-700">{line.nom}</td>
                                    <td className="p-4 text-center text-slate-500 text-sm">{line.prix_ht} €</td>
                                    <td className="p-4 text-center font-bold text-slate-800">{line.quantite}</td>
                                    <td className="p-4 text-right font-bold text-slate-800">{(line.prix_ht * line.quantite).toLocaleString()} €</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => removeLine(idx)} className="text-red-300 hover:text-red-500 transition-colors p-1 hover:bg-red-50 rounded">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-50 border-t border-gray-200">
                            {/* 1. TOTAL BRUT HT */}
                            <tr>
                                <td colSpan="4" className="p-4 text-right font-bold text-slate-500 uppercase">
                                    Total Brut HT
                                </td>
                                <td className="p-4 text-right font-bold text-lg text-slate-700">
                                    {totalBrut.toLocaleString()} €
                                </td>
                                <td></td>
                            </tr>

                            {/* 2. REMISE */}
                            <tr className="border-t border-gray-100">
                                <td colSpan="4" className="p-4 text-right font-bold text-slate-500 uppercase align-middle">
                                    Remise (%)
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={remise}
                                            onChange={(e) => {
                                                const val = Math.min(100, Math.max(0, Number(e.target.value)));
                                                setRemise(val);
                                            }}
                                            className="w-16 p-1 border border-gray-300 rounded text-center font-bold text-red-600 focus:ring-2 focus:ring-red-500 outline-none"
                                        />
                                        <span className="text-slate-400 font-bold">%</span>
                                    </div>
                                    {remise > 0 && (
                                        <div className="text-xs text-red-500 font-bold mt-1">
                                            - {montantRemise.toLocaleString()} €
                                        </div>
                                    )}
                                </td>
                                <td></td>
                            </tr>

                            {/* 3. TOTAL NET HT */}
                            <tr className="bg-white border-t border-gray-200">
                                <td colSpan="4" className="p-4 text-right font-black text-slate-800 uppercase">
                                    Total Net HT
                                </td>
                                <td className="p-4 text-right font-black text-xl text-slate-900">
                                    {totalNet.toLocaleString()} €
                                </td>
                                <td></td>
                            </tr>

                            {/* 4. TOTAL TTC (NOUVELLE LIGNE) */}
                            <tr className="bg-slate-900 text-white border-t-4 border-red-600">
                                <td colSpan="4" className="p-4 text-right">
                                    <div className="font-bold uppercase">Total TTC</div>
                                    <div className="text-xs text-slate-400 font-medium mt-1">
                                        Dont TVA (20%) : {montantTVA.toLocaleString(undefined, { maximumFractionDigits: 2 })} €
                                    </div>
                                </td>
                                <td className="p-4 text-right">
                                    <span className="font-black text-2xl">
                                        {totalTTC.toLocaleString(undefined, { maximumFractionDigits: 2 })} €
                                    </span>
                                </td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>

                    {/* BARRE D'ACTION */}
                    <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-white">
                        <button
                            onClick={() => { setMediaPlan([]); setKpiResult(null); }}
                            className="px-4 py-3 text-slate-500 hover:text-red-600 font-medium flex items-center transition-colors hover:bg-red-50 rounded-xl"
                        >
                            <Eraser size={18} className="mr-2" /> Tout effacer
                        </button>
                        <button
                            onClick={handleSimulation}
                            disabled={loading}
                            className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 hover:scale-105 transition-all flex items-center gap-2"
                        >
                            {loading ? "Calcul en cours..." : <><BarChart3 size={20} /> Analyser le Plan</>}
                        </button>
                    </div>
                </div>
            )}

            {/* --- BLOC 4 : RÉSULTATS --- */}
            {kpiResult && (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 mt-12">
                    <div className="flex items-center mb-8">
                        <div className="h-px flex-1 bg-gray-300"></div>
                        <span className="px-4 text-slate-400 text-sm font-bold uppercase tracking-widest">Résultats de la simulation</span>
                        <div className="h-px flex-1 bg-gray-300"></div>
                    </div>

                    <ResultView result={kpiResult} />
                </div>
            )}

        </div>
    );
}