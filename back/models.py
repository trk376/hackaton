# models.py
from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict
from datetime import date


class CampaignBrief(BaseModel):
    nom_campagne: str
    budget_max: float = Field(..., gt=0)
    start_date: date
    end_date: date
    cibles_age: List[str] = []   # ex: ["25-40"]
    cibles_csp: List[str] = []   # ex: ["CSP+"]
    cibles_sexe: List[str] = []  # ex: ["FEMME"]
    zone_geo: str
    objectifs: List[str]         # ["NOTORIETE", "TRAFIC"]

# --- 1. MODÈLES DE DONNÉES INTERNES (CATALOGUE) ---

class ProfilDemo(BaseModel):
    """Profil démographique normalisé (0.0 à 1.0)"""
    femme: float = 0.5
    homme: float = 0.5
    age_25_49: float = 0.4
    csp_plus: float = 0.3

class ItemMetrics(BaseModel):
    audience_brute: int
    cpm_estime: float = 0.0

class ItemCiblage(BaseModel):
    tags: List[str] = []       # ex: ["CSP+", "FAMILLE"]
    geo: List[str] = ["CORSE"] 

class MediaItem(BaseModel):
    """L'objet unique qui représente n'importe quel support (Print, Web, Pack...)"""
    id: str
    nom: str
    type: str                 # PRINT, DIGITAL, SOCIAL, PACK, MAGAZINE
    format: str               # Demi-Page, Pavé...
    prix_ht: float
    
    # Indicateur de fiabilité (IA Step Ahead)
    data_quality: Literal["REEL", "ESTIME"] 
    
    profil: ProfilDemo        # Données unifiées (OneNext ou Tags convertis)
    metrics: ItemMetrics
    ciblage: ItemCiblage
    
    # Score calculé dynamiquement par l'algo
    score_final: Optional[float] = 0.0 

# --- 2. MODÈLES API (ENTRÉE / SORTIE) ---

class CampaignBrief(BaseModel):
    nom_campagne: str
    budget_max: float = Field(..., gt=0)
    start_date: date
    end_date: date
    cibles_age: List[str] = []   # ex: ["25-40"]
    cibles_csp: List[str] = []   # ex: ["CSP+"]
    cibles_sexe: List[str] = []  # ex: ["FEMME"]
    zone_geo: str
    objectifs: List[str]         # ["NOTORIETE", "TRAFIC"]

class PlanItem(BaseModel):
    id_support: str
    nom_support: str
    type_media: str
    format: str
    cout_unitaire: float
    quantite: int
    cout_total_ligne: float
    dates_diffusion: List[date]
    score_pertinence: float # Pour la transparence (Why this choice?)

class AudienceProfileResponse(BaseModel):
    femme: float        # ex: 65.5 (%)
    homme: float        # ex: 34.5 (%)
    age_25_49: float    # ex: 40.0 (%)
    age_50_plus: float  # ex: 30.0 (%)
    csp_plus: float     # ex: 25.0 (%)

class KPIProjection(BaseModel):
    # 1. AUDIENCES & CONTACTS
    audience_nette: int          # "Audience totale (lectorat...)" [cite: 152]
    total_impressions: int       # "Nombre d’impressions" [cite: 153]
    total_clics: int             # "Estimation des clics" [cite: 158]
    total_vues_video: int        # "Estimation des vues vidéo" [cite: 159]
    
    # 2. INDICATEURS DE PERFORMANCE (Ratios)
    cpm_moyen: float             # "Coût au Mille (CPM)" [cite: 154]
    cout_par_grp: float          # "Coût GRP (print + digital)" [cite: 155]
    
    # 3. PRESSION PUBLICITAIRE
    grp: float
    taux_couverture: float       # "Couverture (% de la cible atteinte)" [cite: 156]
    frequence_moyenne: float     # "Fréquence moyenne d’exposition" [cite: 157]
    
    # 4. REPARTITIONS (Pour les graphiques)
    repartition_print: float
    repartition_digital: float
    profil_audience: AudienceProfileResponse

class MediaPlanResponse(BaseModel):
    items: List[PlanItem]
    cout_total: float
    kpis: KPIProjection
    message_conseil: str
    
    nom_campagne: str
    budget_max: float = Field(..., gt=0, description="Budget total en Euros")
    start_date: date
    end_date: date
    cibles_age: List[str]  # ex: ["25-40", "40-60"]
    cibles_csp: List[str]  # ex: ["CSP+", "Etudiants"]
    zone_geo: str          # ex: "Corse-du-Sud"
    objectifs: List[str]   # ex: ["NOTORIETE", "TRAFIC"]

# --- CE QUE L'API RENVOIE (OUTPUT) ---

class PlanItem(BaseModel):
    id_support: str
    nom_support: str       # ex: "Corse Matin - Demi Page"
    type_media: str        # ex: "PRINT", "DIGITAL"
    format: str             # ex: "Demi-page"
    cout_unitaire: float
    quantite: int
    cout_total_ligne: float
    dates_diffusion: List[date]
    score_pertinence: float

class KPIProjection(BaseModel):
    # 1. AUDIENCES & CONTACTS (C'est ici que ça bloquait)
    audience_nette: int          # Remplace "audience_estimee"
    total_impressions: int       
    total_clics: int             
    total_vues_video: int        
    
    # 2. INDICATEURS DE PERFORMANCE
    cpm_moyen: float             
    cout_par_grp: float          
    
    # 3. PRESSION PUBLICITAIRE
    grp: float
    taux_couverture: float       
    frequence_moyenne: float     
    
    # 4. REPARTITIONS
    repartition_print: float
    repartition_digital: float
    profil_audience: AudienceProfileResponse
    penetration_par_segment: Dict[str, float] = {}

class MediaPlanResponse(BaseModel):
    items: List[PlanItem]
    cout_total: float
    kpis: KPIProjection
    message_conseil: Optional[str] = None 

# Ajoute ça dans models.py
class SimulationItem(BaseModel):
    id: str        # L'ID du support (ex: "femina_fp")
    quantite: int  # Combien on en achète

# backend/models.py

class SimulationRequest(BaseModel):
    items: List[SimulationItem]
    # Nouveaux champs optionnels (par défaut "MIXTE")
    target_sexe: str = "MIXTE"  # FEMME, HOMME, MIXTE
    target_age: str = "TOUS"    # 25-49, 50+, TOUS