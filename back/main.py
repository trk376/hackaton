from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List

# Import des modèles
from models import MediaItem, CampaignBrief, MediaPlanResponse, SimulationRequest, KPIProjection

# Import des moteurs
from mock_data import get_mock_catalogue
from engine import generate_plan_glouton
from kpi_engine import calculer_kpi_previsionnels

app = FastAPI(title="Corse Matin Hackathon API", version="1.0.0")

# --- 1. CONFIGURATION CORS (Le Pont entre React et Python) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # "*" autorise tout le monde (pratique en dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. CHARGEMENT DES DONNÉES (Au démarrage) ---
# On utilise le Mock car c'est fiable et immédiat
CATALOGUE = get_mock_catalogue()
print(f"✅ API Démarrée : {len(CATALOGUE)} supports chargés en mémoire.")

@app.get("/")
def read_root():
    return {"status": "online", "items": len(CATALOGUE)}

# --- 3. ROUTE POUR LE MENU DÉROULANT (Celle qui vous manque !) ---
@app.get("/api/catalogue", response_model=List[MediaItem])
def get_catalogue_route():
    """Envoie la liste de tous les supports au Frontend pour remplir les menus"""
    return CATALOGUE

# --- 4. ROUTE MODE 1 : GÉNÉRATION AUTO ---
@app.post("/api/plan/generate", response_model=MediaPlanResponse)
def create_media_plan(brief: CampaignBrief):
    try:
        return generate_plan_glouton(CATALOGUE, brief)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- 5. ROUTE MODE 2 : SIMULATION (Le Panier) ---
@app.post("/api/plan/simulate", response_model=KPIProjection)
def simulate_kpis(request: SimulationRequest):
    return calculer_kpi_previsionnels(
        request.items, 
        CATALOGUE, 
        target_sexe=request.target_sexe, 
        target_age=request.target_age
    )