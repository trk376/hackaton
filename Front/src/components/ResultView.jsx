import React, { useRef, useState } from 'react';
import { Download, Wallet, TrendingUp, Users, PlayCircle, Newspaper, Smartphone, Target, LayoutGrid, Printer, Globe, Eye, Loader2 } from 'lucide-react';
// IMPORT RECHARTS
import { FunnelChart, Funnel, Tooltip as ReTooltip, ResponsiveContainer, LabelList } from 'recharts';
// IMPORT NIVO
import { ResponsiveSankey } from '@nivo/sankey';
// IMPORT PDF TOOLS
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// --- PALETTE DE COULEURS CORSE-MATIN ---
const BRAND = {
    redPrimary: "#b91c1c",    // red-700 (Rouge Marque)
    redLight: "#fef2f2",      // red-50
    blueDeep: "#1e40af",      // blue-800 (Bleu Digital/Instit)
    blueLight: "#eff6ff",     // blue-50
    stoneDark: "#1c1917",     // stone-900 (Noir Chaud / Encre)
    stoneMedium: "#57534e",   // stone-600 (Gris Pierre Foncé)
    stoneLight: "#a8a29e",    // stone-400 (Gris Pierre Clair)
    success: "#15803d",       // green-700
    successDark: "#14532d",   // green-900
    warning: "#c2410c",       // orange-700
};

// --- CONFIGURATION JAUGE ---
const MAX_GRP_SCALE = 400;

const getGaugeColor = (grp) => {
    if (grp < 30) return BRAND.stoneMedium;
    if (grp < 60) return BRAND.warning;
    if (grp < 100) return BRAND.success;
    if (grp < 300) return BRAND.successDark;
    return BRAND.redPrimary;
};

const getGaugeLabel = (grp) => {
    if (grp < 30) return "DISCRET";
    if (grp < 60) return "VISIBILITÉ";
    if (grp < 100) return "EFFICACE";
    if (grp < 300) return "DOMINANT";
    return "SATURATION";
};

// --- FONCTION SANKEY ---
const generateSankeyData = (items, totalBudget) => {
    const nodes = [
        { id: "Budget Total", nodeColor: BRAND.stoneDark },
        { id: "Print & Mag (Papier)", nodeColor: BRAND.redPrimary },
        { id: "Digital & Social", nodeColor: BRAND.blueDeep }
    ];
    const links = [];
    let totalPrint = 0;
    let totalDigital = 0;

    items.forEach((item, index) => {
        let val = item.cout_total_ligne > 0 ? item.cout_total_ligne : 0;
        if (val === 0) return;

        const typeUpper = (item.type_media || "").toUpperCase();
        const isDigital = ['DIGITAL', 'SOCIAL', 'PACK', 'WEB', 'DISPLAY'].some(t => typeUpper.includes(t));
        const categoryId = isDigital ? "Digital & Social" : "Print & Mag (Papier)";

        const nodeId = `${item.nom_support} (${index})`;

        nodes.push({ id: nodeId, nodeColor: isDigital ? "#2563eb" : "#dc2626" });

        links.push({ source: categoryId, target: nodeId, value: val });

        if (isDigital) totalDigital += val;
        else totalPrint += val;
    });

    if (totalPrint > 0) links.push({ source: "Budget Total", target: "Print & Mag (Papier)", value: totalPrint });
    if (totalDigital > 0) links.push({ source: "Budget Total", target: "Digital & Social", value: totalDigital });

    return { nodes, links };
};

export default function ResultView({ result }) {
    const reportRef = useRef(null);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    if (!result || !result.kpis) return null;
    const { kpis, items } = result;

    // --- PDF ---
    const generatePDF = async () => {
        const input = reportRef.current;
        if (!input) return;
        setIsGeneratingPdf(true);
        try {
            const canvas = await html2canvas(input, {
                scale: 2, useCORS: true, logging: false, backgroundColor: '#fafaf9'
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pdfHeight;
            }
            pdf.save(`Plan_Media_CorseMatin_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error("Erreur PDF:", error);
            alert("Erreur PDF");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    // --- TUNNEL AUX COULEURS CORSE-MATIN ---
    const dataFunnel = [
        {
            value: kpis.total_impressions || 0,
            name: 'Impressions (Volume)',
            fill: BRAND.stoneMedium // GRIS (Masse/Papier)
        },
        {
            value: kpis.audience_nette || 0,
            name: 'Audience Nette (Individus)',
            fill: BRAND.blueDeep // BLEU (Cible/Humain)
        },
        {
            value: kpis.total_clics || 0,
            name: 'Actions & Engagements',
            fill: BRAND.redPrimary // ROUGE (Résultat/Action)
        }
    ];

    const sankeyData = generateSankeyData(items, result.cout_total);
    const currentGrp = kpis.grp || 0;
    const gaugeColor = getGaugeColor(currentGrp);
    const gaugeLabel = getGaugeLabel(currentGrp);
    const gaugeFillPercent = Math.min(currentGrp / MAX_GRP_SCALE, 1);
    const coverageColorCss = kpis.taux_couverture > 50 ? "bg-green-700" : kpis.taux_couverture > 25 ? "bg-blue-800" : "bg-red-700";
    const coverageTextColorClass = kpis.taux_couverture > 50 ? "text-green-800" : kpis.taux_couverture > 25 ? "text-blue-900" : "text-red-800";

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12 bg-stone-50 p-6 -mx-6 -mb-12 rounded-t-3xl">

            <div ref={reportRef} className="space-y-8 p-4 bg-stone-50">

                {/* 1. HEADER */}
                <div className="flex flex-col md:flex-row gap-6 rounded-3xl overflow-hidden shadow-xl font-sans bg-white">
                    <div className="bg-gradient-to-br from-red-800 to-red-950 text-white p-8 flex-1 flex flex-col justify-center relative overflow-hidden">
                        <Newspaper className="absolute -right-6 -bottom-6 text-red-900 opacity-30 w-32 h-32" />
                        <div className="flex items-center gap-3 mb-4 text-red-200 text-sm font-bold uppercase tracking-widest relative z-10">
                            <Wallet size={18} /> Investissement Global
                        </div>
                        <div className="text-5xl font-extrabold text-white mb-3 relative z-10 font-serif tracking-tight">
                            {result.cout_total.toLocaleString()} €
                        </div>
                        <div className="text-sm font-medium text-red-100 relative z-10 border-l-2 border-red-400 pl-3">
                            Plan média réparti sur {items.length} supports stratégiques.
                        </div>
                    </div>
                    <div className="bg-white p-6 flex-1 grid grid-cols-2 gap-6 items-center">
                        <GlobalKPI label="Audience Nette" value={kpis.audience_nette} icon={Users} />
                        <GlobalKPI label="Contacts Totaux" value={kpis.total_impressions} icon={Eye} iconColor="text-stone-400" />
                        <GlobalKPI label="CPM Moyen" value={kpis.cpm_moyen + " €"} icon={Wallet} valueColor="text-red-700" />
                        <GlobalKPI label="Couverture Cible" value={kpis.taux_couverture + " %"} icon={Target} valueColor="text-stone-900" />
                    </div>
                </div>

                {/* 2. SANKEY */}
                <div className="bg-white p-8 rounded-3xl shadow-md h-[900px] flex flex-col border-t-4 border-red-800">
                    <h3 className="font-bold text-stone-900 mb-2 flex items-center text-lg uppercase tracking-wide font-serif">
                        <TrendingUp className="w-5 h-5 mr-3 text-red-700" /> Flux d'Investissement
                    </h3>
                    <p className="text-sm text-stone-500 mb-8 italic border-l-4 border-stone-200 pl-3 py-1">Visualisez la répartition de votre budget du global vers le détail des supports.</p>

                    <div className="flex-1 font-sans">
                        {items.length > 0 ? (
                            <ResponsiveSankey
                                data={sankeyData}
                                layout="vertical"
                                margin={{ top: 40, right: 20, bottom: 40, left: 20 }}
                                align="justify"
                                colors={node => node.nodeColor}
                                nodeOpacity={1} nodeThickness={20} nodeSpacing={10} nodeBorderWidth={0} nodeBorderRadius={4}
                                enableLinkGradient={false} linkOpacity={0.75} linkHoverOpacity={1} linkBlendMode="multiply"
                                label={node => `${node.id.split('(')[0].trim()} \n ${Math.round(node.value).toLocaleString()} €`}
                                labelPosition="inside"
                                labelOrientation="horizontal"
                                labelPadding={16}
                                labelTextColor="#ffffff"
                                theme={{
                                    labels: {
                                        text: { fontSize: 13, fontWeight: 700, fill: '#ffffff', textShadow: '0px 0px 3px rgba(0,0,0,0.8)' }
                                    }
                                }}
                                tooltip={({ node, value }) => (
                                    <div className="bg-white p-3 border-l-4 border-red-700 shadow-xl rounded-r-lg text-sm font-bold z-50 text-stone-900">
                                        {node.id.split('(')[0]} <br /> <span className="text-red-700 text-base">{value.toLocaleString()} €</span>
                                    </div>
                                )}
                            />
                        ) : (
                            <div className="h-full flex items-center justify-center text-stone-400 italic font-serif">Données insuffisantes</div>
                        )}
                    </div>
                </div>

                {/* 3. TUNNEL & JAUGE */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* A. TUNNEL (COULEURS DA CORSE MATIN) */}
                    <div className="bg-white p-8 rounded-3xl shadow-md flex flex-col border-t-4 border-blue-900">
                        <h3 className="font-bold text-stone-900 mb-6 flex items-center text-lg uppercase tracking-wide font-serif">
                            <Users className="w-5 h-5 mr-3 text-blue-900" /> Tunnel de Conversion
                        </h3>
                        <div className="flex-1 min-h-[350px] font-sans">
                            <ResponsiveContainer width="100%" height="100%">
                                <FunnelChart margin={{ top: 20, bottom: 20, left: 120, right: 180 }}>
                                    <Funnel dataKey="value" data={dataFunnel} isAnimationActive={false} shape="polygon">
                                        <LabelList position="left" fill={BRAND.stoneDark} stroke="none" dataKey="value" fontWeight="900" fontSize={16} formatter={(val) => val > 0 ? val.toLocaleString() : "0"} />
                                        <LabelList position="right" fill={BRAND.stoneMedium} stroke="none" dataKey="name" fontWeight="bold" fontSize={13} />
                                    </Funnel>
                                </FunnelChart>
                            </ResponsiveContainer>
                        </div>
                        {kpis.total_vues_video > 0 && (
                            <div className="text-center mt-4 pt-4 border-t border-stone-100 text-sm text-blue-900 font-bold flex justify-center items-center bg-blue-50 rounded-xl py-2">
                                <PlayCircle size={16} className="mr-2" /> Dont {kpis.total_vues_video.toLocaleString()} Vues Vidéo
                            </div>
                        )}
                    </div>

                    {/* B. ANALYSE D'AUDIENCE */}
                    <div className="bg-white p-8 rounded-3xl shadow-md flex flex-col gap-8 border-t-4 border-stone-600">
                        <div className="relative overflow-hidden border-b border-stone-200 pb-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-stone-900 text-lg uppercase tracking-wide flex items-center font-serif">
                                    <Target className="w-5 h-5 mr-3 text-red-700" /> Pression (GRP)
                                </h3>
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full text-white`} style={{ backgroundColor: gaugeColor }}>
                                    {gaugeLabel}
                                </span>
                            </div>
                            <div className="relative h-40 flex items-center justify-center my-4">
                                <svg viewBox="0 0 100 55" className="w-full h-full drop-shadow-lg">
                                    <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#e7e5e4" strokeWidth="12" strokeLinecap="butt" />
                                    <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={gaugeColor} strokeWidth="12" strokeLinecap="butt" strokeDasharray={`${gaugeFillPercent * 126}, 200`} />
                                    <text x="50" y="45" textAnchor="middle" className="text-[14px] font-black fill-stone-900 font-serif">{kpis.grp}</text>
                                    <text x="50" y="55" textAnchor="middle" className="text-[6px] font-bold uppercase fill-stone-500 tracking-widest">POINTS GRP</text>
                                </svg>
                            </div>
                            <div className="text-center text-sm text-stone-600 font-medium bg-stone-100 p-3 rounded-xl">
                                Répétition Moyenne sur la cible : <span className="text-stone-900 font-black text-base ml-2">{kpis.frequence_moyenne} fois</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-stone-900 flex items-center text-lg uppercase tracking-wide font-serif">
                                    <LayoutGrid className="w-5 h-5 mr-3 text-stone-700" /> Pénétration Cible
                                </h3>
                                <div className={`text-3xl font-black ${coverageTextColorClass} font-serif`}>{kpis.taux_couverture}%</div>
                            </div>
                            <div className="flex justify-center mb-6">
                                <div className="grid grid-cols-10 gap-2 w-full max-w-[280px]">
                                    {[...Array(100)].map((_, i) => (
                                        <div key={i} className={`w-3 h-3 rounded-sm transition-all duration-500 border border-transparent ${i < kpis.taux_couverture ? coverageColorCss + " shadow-sm" : "bg-stone-200"}`} />
                                    ))}
                                </div>
                            </div>
                            {kpis.penetration_par_segment && (
                                <div className="space-y-4 bg-stone-50 p-5 rounded-2xl border border-stone-100 font-sans">
                                    <div className="text-xs font-black text-stone-500 uppercase tracking-widest mb-3 flex items-center">
                                        <Users size={12} className="mr-2" /> Détail par segment de population
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                        <SegmentBar label="Femmes" value={kpis.penetration_par_segment["FEMME"]} color={BRAND.redPrimary} icon={Users} />
                                        <SegmentBar label="Hommes" value={kpis.penetration_par_segment["HOMME"]} color={BRAND.blueDeep} icon={Users} />
                                        <SegmentBar label="25-49 ans" value={kpis.penetration_par_segment["25-49"]} color={BRAND.stoneMedium} icon={Target} />
                                        <SegmentBar label="50 ans +" value={kpis.penetration_par_segment["50+"]} color={BRAND.stoneDark} icon={Target} />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. RENTABILITÉ */}
                <div className="bg-stone-900 text-white p-8 rounded-3xl shadow-xl flex flex-col justify-center relative overflow-hidden font-sans">
                    <Wallet className="absolute -right-10 -top-10 text-stone-800 opacity-20 w-64 h-64 pointer-events-none" />
                    <h3 className="font-bold text-red-100 mb-10 flex items-center uppercase tracking-widest text-lg relative z-10 font-serif">
                        <Wallet className="w-6 h-6 mr-3 text-red-500" /> Indicateurs de Coût & Rentabilité
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 px-4 relative z-10">
                        <div className="flex justify-between items-center border-b border-stone-800 pb-8 md:border-b-0 md:border-r md:pr-12">
                            <div className="text-base font-medium text-stone-300">CPM Moyen<br /><span className="text-xs text-stone-500">Coût pour 1000 impressions</span></div>
                            <div className="text-5xl font-black text-white font-serif">{kpis.cpm_moyen || 0} <span className="text-2xl text-red-500">€</span></div>
                        </div>
                        <div className="flex justify-between items-center md:pl-12">
                            <div className="text-base font-medium text-stone-300">Coût du Point GRP<br /><span className="text-xs text-stone-500">Coût par point de pression</span></div>
                            <div className="text-5xl font-black text-white font-serif">{kpis.cout_par_grp || 0} <span className="text-2xl text-red-500">€</span></div>
                        </div>
                    </div>
                </div>

                {/* 5. TABLEAU DÉTAILLÉ */}
                <div className="bg-white border-t-4 border-red-800 rounded-3xl overflow-hidden shadow-md font-sans mt-12">
                    <div className="bg-stone-100 px-8 py-4 border-b border-stone-200 font-bold text-stone-800 text-sm uppercase tracking-widest flex items-center font-serif">
                        <Newspaper size={16} className="mr-3 text-red-800" /> Inventaire détaillé du Plan Média
                    </div>
                    <div className="divide-y divide-stone-100">
                        {result.items.map((item, idx) => {
                            const isDigi = ['DIGITAL', 'SOCIAL', 'PACK'].includes(item.type_media);
                            return (
                                <div key={idx} className={`p-6 flex justify-between items-center ${idx % 2 === 0 ? 'bg-white' : 'bg-blue-50/30'}`}>
                                    <div className="flex items-center gap-5">
                                        <div className={`p-3 rounded-xl shadow-sm border ${isDigi ? 'bg-blue-50 border-blue-100 text-blue-900' : 'bg-red-50 border-red-100 text-red-900'}`}>
                                            {isDigi ? <Globe size={20} /> : <Printer size={20} />}
                                        </div>
                                        <div>
                                            <h4 className="font-black text-stone-900 text-lg font-serif">{item.nom_support}</h4>
                                            <div className="flex items-center mt-1 gap-3">
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${isDigi ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                                                    {item.type_media}
                                                </span>
                                                <span className="text-sm text-stone-500 font-medium">Quantité : <span className="text-stone-900 font-bold">{item.quantite}</span></span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-black text-stone-900 text-2xl font-serif">{item.cout_total_ligne.toLocaleString()} €</div>
                                        <div className="text-xs text-stone-400 font-medium uppercase tracking-wider">Investissement HT</div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* BOUTON D'ACTION */}
            <button
                onClick={generatePDF}
                disabled={isGeneratingPdf}
                className="w-full py-5 bg-red-700 hover:bg-red-800 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all flex justify-center items-center group text-lg font-bold uppercase tracking-widest font-sans mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isGeneratingPdf ? (
                    <>
                        <Loader2 className="w-6 h-6 mr-3 animate-spin" /> Génération du PDF...
                    </>
                ) : (
                    <>
                        <Download className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
                        Exporter le dossier PDF officiel
                    </>
                )}
            </button>
        </div>
    );
}

// --- SOUS COMPOSANTS ---
const GlobalKPI = ({ label, value, icon: Icon, iconColor = "text-red-700", valueColor = "text-stone-900" }) => (
    <div className="flex items-start gap-4 border-l-2 border-stone-100 pl-4 first:border-l-0">
        <div className={`p-2 rounded-lg bg-stone-50 ${iconColor}`}>
            <Icon size={24} />
        </div>
        <div>
            <div className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1 font-sans">{label}</div>
            <div className={`text-3xl font-black ${valueColor} font-serif leading-tight`}>{value ? value.toLocaleString() : "-"}</div>
        </div>
    </div>
);

const SegmentBar = ({ label, value, color, icon: Icon }) => (
    <div>
        <div className="flex justify-between text-sm font-bold text-stone-700 mb-2 items-center">
            <span className="flex items-center"><Icon size={14} className="mr-2 text-stone-400" /> {label}</span>
            <span className="font-black">{value}%</span>
        </div>
        <div className="w-full h-3 bg-stone-200 rounded-sm overflow-hidden">
            <div style={{ width: `${value}%`, backgroundColor: color }} className={`h-full rounded-sm transition-all duration-1000`}></div>
        </div>
    </div>
);