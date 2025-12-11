# data_loader.py
import pandas as pd
from models import MediaItem, ProfilDemo, ItemMetrics, ItemCiblage

def charger_catalogue() -> list[MediaItem]:
    """
    Simule le chargement et le nettoyage des fichiers CSV/Excel.
    Retourne une liste propre d'objets MediaItem.
    """
    catalogue = []

    # --- SOURCE A : LES MAGAZINES (Données Précises OneNext) ---
    # Ici, on simule la lecture de 'TARIFS...FEMINA.csv' et 'VF- OneNext.xlsx'
    
    catalogue.append(MediaItem(
        id="femina_fp",
        nom="Version Femina - Pleine Page",
        type="MAGAZINE",
        format="Pleine Page",
        prix_ht=2500.0,
        data_quality="REEL", # On a les vrais chiffres OneNext
        profil=ProfilDemo(femme=0.75, homme=0.25, age_25_49=0.35, csp_plus=0.45),
        metrics=ItemMetrics(audience_brute=45000),
        ciblage=ItemCiblage(tags=["FEMME", "MODE", "CSP+"])
    ))

    catalogue.append(MediaItem(
        id="diverto_encart",
        nom="Diverto - Encart",
        type="MAGAZINE",
        format="Encart",
        prix_ht=1200.0,
        data_quality="REEL",
        profil=ProfilDemo(femme=0.52, homme=0.48, age_25_49=0.30, csp_plus=0.20),
        metrics=ItemMetrics(audience_brute=110000), # Grosse audience mais moins ciblé
        ciblage=ItemCiblage(tags=["FAMILLE", "TV", "TOUS"])
    ))

    # --- SOURCE B : LE QUOTIDIEN (Données Standard) ---
    # Source : 'TITRE.csv'
    catalogue.append(MediaItem(
        id="cm_demi_page",
        nom="Corse-Matin Quotidien - 1/2 Page",
        type="PRINT",
        format="Demi-Page",
        prix_ht=1800.0,
        data_quality="ESTIME",
        profil=ProfilDemo(femme=0.45, homme=0.55, age_25_49=0.20, csp_plus=0.30),
        metrics=ItemMetrics(audience_brute=139000),
        ciblage=ItemCiblage(tags=["NEWS", "LOCAL", "ACTU"])
    ))

    # --- SOURCE C : LE DIGITAL (Données Estimées / Tags) ---
    # Source : 'corsematin.com chiffres cles'
    catalogue.append(MediaItem(
        id="web_habillage",
        nom="Site Web - Habillage (Semaine)",
        type="DIGITAL",
        format="Habillage",
        prix_ht=2000.0,
        data_quality="ESTIME", # On infère le profil via les tags
        profil=ProfilDemo(femme=0.50, homme=0.50, age_25_49=0.60, csp_plus=0.40),
        metrics=ItemMetrics(audience_brute=200000), # Trafic estimé sur une semaine
        ciblage=ItemCiblage(tags=["NEWS", "DIGITAL"])
    ))

    # --- SOURCE D : LES PACKS & SOCIAL (Virtuel ou BI_MEDIA.csv) ---
    # Ces items sont cruciaux pour les petits budgets ou objectifs trafic
    catalogue.append(MediaItem(
        id="social_post",
        nom="Post Facebook/Insta Sponsorisé",
        type="SOCIAL",
        format="Post",
        prix_ht=400.0,
        data_quality="ESTIME",
        profil=ProfilDemo(femme=0.60, homme=0.40, age_25_49=0.70, csp_plus=0.25),
        metrics=ItemMetrics(audience_brute=50000),
        ciblage=ItemCiblage(tags=["JEUNE", "FAMILLE", "SOCIAL"])
    ))
    
    catalogue.append(MediaItem(
        id="pack_proxi",
        nom="Pack Proxi (Print + Web Locale)",
        type="PACK",
        format="Pack",
        prix_ht=900.0,
        data_quality="ESTIME",
        profil=ProfilDemo(femme=0.50, homme=0.50, age_25_49=0.40, csp_plus=0.20),
        metrics=ItemMetrics(audience_brute=70000),
        ciblage=ItemCiblage(tags=["LOCAL", "TPE"])
    ))

    return catalogue