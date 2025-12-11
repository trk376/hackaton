from models import KPIProjection, AudienceProfileResponse, MediaItem
from typing import List, Dict

# --- PARAMETRES DE POPULATION (CORSE) ---
POP_TOTALE = 260000
POP_DATA = {
    "FEMME": 135000,
    "HOMME": 125000,
    "25-49": 110000,
    "50+": 120000
}

def calculer_kpi_previsionnels(items_selectionnes, catalogue_complet, target_sexe="MIXTE", target_age="TOUS"):
    
    # 1. DÉFINIR LA BASE DE POPULATION CIBLE
    population_ref = POP_TOTALE
    if target_sexe == "FEMME": population_ref = POP_DATA["FEMME"]
    elif target_sexe == "HOMME": population_ref = POP_DATA["HOMME"]
    
    if target_age == "25-49": population_ref = population_ref * 0.45 
    elif target_age == "50+": population_ref = population_ref * 0.45

    # 2. INITIALISATION
    total_cout = 0
    total_impressions_utiles = 0 
    total_clics = 0
    total_vues_video = 0
    
    # Compteurs pour le profil (Accumulateurs de pression)
    w_femme = 0
    w_homme = 0
    w_age_25_49 = 0
    w_age_50_plus = 0
    
    split_budget = {"PRINT": 0, "DIGITAL": 0}
    
    catalog_map = {item.id: item for item in catalogue_complet}
    types_media_utilises = set()

    for selection in items_selectionnes:
        item = catalog_map.get(selection.id)
        if not item: continue
        
        qty = selection.quantite
        
        # --- CALCUL COUTS ---
        ligne_cout = item.prix_ht * qty
        total_cout += ligne_cout
        cat = "DIGITAL" if item.type in ["DIGITAL", "SOCIAL", "PACK"] else "PRINT"
        split_budget[cat] += ligne_cout

        # --- CALCUL IMPRESSIONS ---
        audience_brute = item.metrics.audience_brute
        
        # Ratio de ciblage
        ratio_cible = 1.0
        if target_sexe == "FEMME": ratio_cible *= item.profil.femme / 100 if item.profil.femme > 1 else item.profil.femme
        elif target_sexe == "HOMME": ratio_cible *= item.profil.homme / 100 if item.profil.homme > 1 else item.profil.homme
        
        p_25_49 = getattr(item.profil, 'age_25_49', 0.4)
        p_50_plus = getattr(item.profil, 'age_50_plus', 0.4)
        
        if target_age == "25-49": ratio_cible *= p_25_49
        elif target_age == "50+": ratio_cible *= p_50_plus
        
        impressions_utiles = audience_brute * ratio_cible * qty
        total_impressions_utiles += impressions_utiles
        
        # --- ACCUMULATION POUR SEGMENTS ---
        imp_totales_support = audience_brute * qty
        
        w_femme += imp_totales_support * (item.profil.femme if item.profil.femme <= 1 else item.profil.femme/100)
        w_homme += imp_totales_support * (item.profil.homme if item.profil.homme <= 1 else item.profil.homme/100)
        w_age_25_49 += imp_totales_support * p_25_49
        w_age_50_plus += imp_totales_support * p_50_plus

        # --- ENGAGEMENT ---
        taux_engagement = 0.0
        if item.type in ["DIGITAL", "SOCIAL"]: taux_engagement = 0.015 
        elif item.type in ["PRINT", "MAGAZINE"]: taux_engagement = 0.002 
        elif item.type == "PACK": taux_engagement = 0.008
        
        total_clics += impressions_utiles * taux_engagement
        
        if any(x in item.format.upper() for x in ["VIDEO", "STORY", "REEL"]):
            total_vues_video += impressions_utiles * 0.40

        types_media_utilises.add(item.type)

    # 3. CALCULS FINAUX & DÉDUPLICATION
    nb_types = len(types_media_utilises)
    
    # Facteur déduplication : Plus on mixe les médias, plus on touche de gens uniques
    facteur_dedup = 0.90 if nb_types > 1 else 0.80 
    
    # Plafond de verre (Saturation naturelle) : On ne dépasse jamais 96% de la population
    PLAFOND_SATURATION = 0.96 

    audience_nette_utile = min(total_impressions_utiles * facteur_dedup, population_ref * PLAFOND_SATURATION)
    
    taux_couverture = (audience_nette_utile / population_ref) * 100 if population_ref > 0 else 0
    grp = (total_impressions_utiles / population_ref) * 100 if population_ref > 0 else 0
    frequence = total_impressions_utiles / audience_nette_utile if audience_nette_utile > 0 else 0
    cpm = (total_cout / total_impressions_utiles * 1000) if total_impressions_utiles > 0 else 0
    cout_grp = total_cout / grp if grp > 0 else 0
    
    rep_print = (split_budget["PRINT"] / total_cout * 100) if total_cout > 0 else 0
    rep_digital = 100 - rep_print
    
    # 4. CALCUL DE LA PÉNÉTRATION PAR SEGMENT (CORRIGÉ)
    # On applique la même logique de saturation (min avec PLAFOND) pour éviter le 100% impossible
    
    def calculer_taux_segment(volume_imp, pop_segment):
        if pop_segment == 0: return 0
        reach_estime = volume_imp * facteur_dedup
        # On plafonne aussi les segments à 96%
        reach_plafonne = min(reach_estime, pop_segment * PLAFOND_SATURATION)
        return round((reach_plafonne / pop_segment) * 100, 1)

    penetration = {
        "FEMME": calculer_taux_segment(w_femme, POP_DATA["FEMME"]),
        "HOMME": calculer_taux_segment(w_homme, POP_DATA["HOMME"]),
        "25-49": calculer_taux_segment(w_age_25_49, POP_DATA["25-49"]),
        "50+": calculer_taux_segment(w_age_50_plus, POP_DATA["50+"])
    }

    # Calcul Profil
    total_w = w_femme + w_homme
    pct_femme = (w_femme / total_w * 100) if total_w > 0 else 50
    pct_csp = 30 

    profil_response = AudienceProfileResponse(
        femme=round(pct_femme, 1),
        homme=round(100 - pct_femme, 1),
        age_25_49=round((w_age_25_49 / total_w * 100) if total_w > 0 else 40, 1),
        age_50_plus=round((w_age_50_plus / total_w * 100) if total_w > 0 else 60, 1),
        csp_plus=round(pct_csp, 1)
    )

    return KPIProjection(
        audience_nette=int(audience_nette_utile),
        total_impressions=int(total_impressions_utiles),
        grp=round(grp, 1),
        taux_couverture=round(taux_couverture, 1),
        frequence_moyenne=round(frequence, 1),
        cpm_moyen=round(cpm, 2),
        cout_par_grp=round(cout_grp, 2),
        total_clics=int(total_clics),
        total_vues_video=int(total_vues_video),
        repartition_print=round(rep_print, 1),
        repartition_digital=round(rep_digital, 1),
        profil_audience=profil_response,
        penetration_par_segment=penetration
    )