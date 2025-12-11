# engine.py
from models import CampaignBrief, MediaPlanResponse, PlanItem, KPIProjection, MediaItem
from datetime import timedelta
import random

def calculer_score_item(item: MediaItem, brief: CampaignBrief) -> float:
    """
    Formule Magique de Scoring : (Puissance * Affinité * Objectif) / Prix
    """
    score = 100.0 # Base
    
    # 1. AFFINITÉ (Ciblage Précis)
    affinite = 1.0
    
    # Sexe
    if "FEMME" in brief.cibles_sexe:
        affinite *= item.profil.femme * 2 # Bonus x2 si match fort
    elif "HOMME" in brief.cibles_sexe:
        affinite *= item.profil.homme * 2
        
    # Age (Simplifié pour l'exemple)
    if "25-40" in brief.cibles_age:
        affinite *= (item.profil.age_25_49 * 1.5)
        
    # CSP
    if "CSP+" in brief.cibles_csp:
        affinite *= (item.profil.csp_plus * 1.5)
        
    # Bonus Qualité Donnée (Step Ahead)
    if item.data_quality == "REEL":
        affinite *= 1.2 # On fait plus confiance aux données OneNext
        
    score *= affinite
    
    # 2. OBJECTIF (Boost Métier)
    if "TRAFIC" in brief.objectifs:
        if item.type in ["DIGITAL", "SOCIAL"]: score *= 2.5
        if item.type == "PACK": score *= 1.5
        
    if "NOTORIETE" in brief.objectifs:
        if item.type in ["PRINT", "MAGAZINE", "PACK"]: score *= 2.0
        if item.format == "Habillage": score *= 3.0 # Format impactant
        
    # 3. RATIO PRIX (Optimisation Budget)
    # On cherche le meilleur ROI (Audience utile par Euro dépensé)
    roi_factor = (item.metrics.audience_brute / (item.prix_ht + 1)) / 100
    score *= roi_factor

    return score

def generate_plan_glouton(catalogue: list[MediaItem], brief: CampaignBrief) -> MediaPlanResponse:
    """
    Algorithme Glouton Stratégique
    """
    # 1. SCORING
    scored_items = []
    for item in catalogue:
        # Copie pour ne pas modifier le catalogue global
        item_copy = item.copy()
        item_copy.score_final = calculer_score_item(item, brief)
        scored_items.append(item_copy)
        
    # Tri décroissant : les meilleurs en premier
    items_tries = sorted(scored_items, key=lambda x: x.score_final, reverse=True)
    
    # 2. SÉLECTION (Remplissage Panier)
    plan_final = []
    budget_restant = brief.budget_max
    current_date = brief.start_date
    cout_total = 0
    
    # Compteurs pour éviter la saturation (ex: pas 10 fois le même mag)
    compteur_types = {"PRINT": 0, "MAGAZINE": 0, "DIGITAL": 0, "SOCIAL": 0, "PACK": 0}
    
    for item in items_tries:
        # Condition d'arrêt budget
        if item.prix_ht > budget_restant:
            continue
            
        # Règles Métier Anti-Saturation
        if item.type == "MAGAZINE" and compteur_types["MAGAZINE"] >= 2: continue
        if item.type == "PRINT" and compteur_types["PRINT"] >= 4: continue
        if item.type == "PACK" and compteur_types["PACK"] >= 1: continue # Un seul pack suffit
        
        # Achat !
        qty = 1
        # Si c'est du social pas cher, on peut en prendre plusieurs d'un coup
        if item.type == "SOCIAL" and budget_restant > (item.prix_ht * 3):
            qty = 2
            
        cout_ligne = item.prix_ht * qty
        
        # Ajout au plan
        plan_final.append(PlanItem(
            id_support=item.id,
            nom_support=item.nom,
            type_media=item.type,
            format=item.format,
            cout_unitaire=item.prix_ht,
            quantite=qty,
            cout_total_ligne=cout_ligne,
            dates_diffusion=[current_date + timedelta(days=random.randint(0, 10))], # Calendrier simple
            score_pertinence=round(item.score_final, 1)
        ))
        
        budget_restant -= cout_ligne
        cout_total += cout_ligne
        compteur_types[item.type] += qty
        
        # On arrête si on est très proche du budget (reste moins de 100€)
        if budget_restant < 100:
            break

    # 3. CALCUL KPI (Simulation)
    audience_cumulee = sum([i.metrics.audience_brute for i in items_tries if i.id in [p.id_support for p in plan_final]])
    # Facteur de dé-duplication simpliste
    audience_nette = audience_cumulee * 0.85 
    
    # Répartition
    budget_print = sum([p.cout_total_ligne for p in plan_final if p.type_media in ["PRINT", "MAGAZINE"]])
    part_print = (budget_print / cout_total * 100) if cout_total > 0 else 0
    
    kpis = KPIProjection(
        audience_estimee=int(audience_nette),
        grp=round(audience_nette / 60000 * 4, 1), # GRP Fictif sur base pop 60k
        cpm_moyen=round((cout_total / audience_cumulee * 1000), 2) if audience_cumulee > 0 else 0,
        repartition_print=round(part_print, 1),
        repartition_digital=round(100 - part_print, 1)
    )

    return MediaPlanResponse(
        items=plan_final,
        cout_total=cout_total,
        kpis=kpis,
        message_conseil=f"Plan optimisé pour maximiser l'affinité avec la cible {brief.cibles_age} via {len(plan_final)} supports."
    )