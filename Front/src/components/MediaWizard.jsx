import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';
import axios from 'axios';

import StepContext from './steps/StepContext';
import StepTarget from './steps/StepTarget';
import StepBudget from './steps/StepBudget';
import ResultView from './ResultView';

export default function MediaWizard() {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [planResult, setPlanResult] = useState(null);

    const [formData, setFormData] = useState({
        nom_campagne: "",
        start_date: "2025-06-01",
        end_date: "2025-06-30",
        budget_max: 5000,
        cibles_age: [],
        cibles_csp: [],
        cibles_sexe: [],
        zone_geo: "Corse-du-Sud",
        objectifs: []
    });

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://127.0.0.1:8000/api/plan/generate', formData);
            setPlanResult(response.data);
            nextStep();
        } catch (error) {
            console.error("Erreur API", error);
            alert("Erreur de connexion au cerveau IA");
        } finally {
            setLoading(false);
        }
    };

    const progress = (step / 4) * 100;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
                {step <= 3 && (
                    <div className="px-8 pt-8 pb-4">
                        <div className="flex justify-between items-end mb-2">
                            <h1 className="text-2xl font-bold text-slate-800">
                                {step === 1 && "Le Contexte"}
                                {step === 2 && "Le Ciblage"}
                                {step === 3 && "Budget & Objectifs"}
                            </h1>
                            <span className="text-slate-400 font-medium">Étape {step} / 3</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                            <motion.div className="h-full bg-blue-600" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                        </div>
                    </div>
                )}

                <div className="flex-1 p-8 relative">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <StepWrapper key="step1"><StepContext data={formData} update={setFormData} /></StepWrapper>
                        )}
                        {step === 2 && (
                            <StepWrapper key="step2"><StepTarget data={formData} update={setFormData} /></StepWrapper>
                        )}
                        {step === 3 && (
                            <StepWrapper key="step3"><StepBudget data={formData} update={setFormData} /></StepWrapper>
                        )}
                        {step === 4 && planResult && (
                            <StepWrapper key="step4"><ResultView result={planResult} /></StepWrapper>
                        )}
                    </AnimatePresence>

                    {loading && (
                        <div className="absolute inset-0 bg-white/90 z-50 flex flex-col items-center justify-center">
                            <Sparkles className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                            <p className="text-lg font-medium text-slate-700">L'IA optimise votre plan média...</p>
                        </div>
                    )}
                </div>

                {step <= 3 && (
                    <div className="p-8 border-t border-gray-100 flex justify-between bg-gray-50">
                        <button onClick={prevStep} disabled={step === 1} className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${step === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-slate-600 hover:bg-gray-200'}`}>
                            <ChevronLeft className="w-5 h-5 mr-2" /> Retour
                        </button>
                        {step < 3 ? (
                            <button onClick={nextStep} className="flex items-center px-8 py-3 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700 transition-all hover:scale-105">
                                Suivant <ChevronRight className="w-5 h-5 ml-2" />
                            </button>
                        ) : (
                            <button onClick={handleSubmit} className="flex items-center px-8 py-3 bg-green-600 text-white rounded-lg font-bold shadow-lg hover:bg-green-700 transition-all hover:scale-105">
                                Générer le Plan <Sparkles className="w-5 h-5 ml-2" />
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

const StepWrapper = ({ children }) => (
    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.3 }} className="h-full">
        {children}
    </motion.div>
);