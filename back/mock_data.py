# mock_data.py
from models import MediaItem, ProfilDemo, ItemMetrics, ItemCiblage

def get_mock_catalogue() -> list[MediaItem]:
    """
    Catalogue simulé basé sur les fichiers réels de l'offre Corse-Matin 2025.
    Contient ~35 références variées pour tester tous les cas de figure de l'algo.
    """
    items = []

    # =========================================================================
    # 1. VERSION FEMINA (Cible : Femmes, CSP+, Mode/Déco)
    # Source : TARIFS CMP...FEMINA_*.csv
    # =========================================================================
    base_femina = ProfilDemo(femme=0.78, homme=0.22, age_25_49=0.45, csp_plus=0.55)
    
    items.append(MediaItem(
        id="femina_fp", nom="Version Femina - Pleine Page", type="MAGAZINE", format="Pleine Page",
        prix_ht=2500.0, data_quality="REEL", profil=base_femina,
        metrics=ItemMetrics(audience_brute=45000, cpm_estime=55.0),
        ciblage=ItemCiblage(tags=["FEMME", "MODE", "LIFESTYLE"])
    ))
    items.append(MediaItem(
        id="femina_demi", nom="Version Femina - 1/2 Page", type="MAGAZINE", format="Demi-Page",
        prix_ht=1400.0, data_quality="REEL", profil=base_femina,
        metrics=ItemMetrics(audience_brute=45000, cpm_estime=31.0),
        ciblage=ItemCiblage(tags=["FEMME", "MODE"])
    ))
    items.append(MediaItem(
        id="femina_jaquette", nom="Version Femina - Jaquette (Sur-couverture)", type="MAGAZINE", format="Jaquette Event",
        prix_ht=8000.0, data_quality="REEL", profil=base_femina,
        metrics=ItemMetrics(audience_brute=45000, cpm_estime=177.0),
        ciblage=ItemCiblage(tags=["PREMIUM", "IMPACT", "LUXE"])
    ))
    items.append(MediaItem(
        id="femina_encart", nom="Version Femina - Encart Jete", type="MAGAZINE", format="Encart",
        prix_ht=1800.0, data_quality="REEL", profil=base_femina,
        metrics=ItemMetrics(audience_brute=45000, cpm_estime=40.0),
        ciblage=ItemCiblage(tags=["ECHANTILLON", "FEMME"])
    ))

    # =========================================================================
    # 2. DIVERTO (Cible : Famille, TV, Grand Public)
    # Source : TARIFS CMP...DIVERTO_*.csv
    # =========================================================================
    base_diverto = ProfilDemo(femme=0.52, homme=0.48, age_25_49=0.30, csp_plus=0.25)

    items.append(MediaItem(
        id="diverto_fp", nom="Diverto (Mag TV) - Pleine Page", type="MAGAZINE", format="Pleine Page",
        prix_ht=2100.0, data_quality="REEL", profil=base_diverto,
        metrics=ItemMetrics(audience_brute=110000, cpm_estime=19.0),
        ciblage=ItemCiblage(tags=["FAMILLE", "TV", "MASSE"])
    ))
    items.append(MediaItem(
        id="diverto_bandeau", nom="Diverto - Bandeau TV", type="MAGAZINE", format="Bandeau",
        prix_ht=600.0, data_quality="REEL", profil=base_diverto,
        metrics=ItemMetrics(audience_brute=110000, cpm_estime=5.4),
        ciblage=ItemCiblage(tags=["FAMILLE", "TV", "ECONOMIQUE"])
    ))
    items.append(MediaItem(
        id="diverto_panoramique", nom="Diverto - Sur-Couv Panoramique", type="MAGAZINE", format="Panoramique",
        prix_ht=5000.0, data_quality="REEL", profil=base_diverto,
        metrics=ItemMetrics(audience_brute=110000, cpm_estime=45.0),
        ciblage=ItemCiblage(tags=["IMPACT", "LANCEMENT", "MASSE"])
    ))

    # =========================================================================
    # 3. SETTIMANA (Cible : Décideurs, Culture, CSP+)
    # Source : TARIFS CMP...SETTIMANA.csv
    # =========================================================================
    base_settimana = ProfilDemo(femme=0.45, homme=0.55, age_25_49=0.40, csp_plus=0.65)

    items.append(MediaItem(
        id="settimana_fp", nom="Settimana (Vendredi) - Page", type="MAGAZINE", format="Pleine Page",
        prix_ht=1600.0, data_quality="REEL", profil=base_settimana,
        metrics=ItemMetrics(audience_brute=35000, cpm_estime=45.0),
        ciblage=ItemCiblage(tags=["CSP+", "CULTURE", "POLITIQUE"])
    ))

    # =========================================================================
    # 4. CORSE-MATIN QUOTIDIEN (Le Socle)
    # Source : TITRE.csv, PRIVILEGE_CM.csv
    # =========================================================================
    base_cm = ProfilDemo(femme=0.48, homme=0.52, age_25_49=0.25, csp_plus=0.30)

    items.append(MediaItem(
        id="cm_der", nom="Corse-Matin - La DER (Dernière page)", type="PRINT", format="Premium",
        prix_ht=3500.0, data_quality="REEL", profil=base_cm,
        metrics=ItemMetrics(audience_brute=139000, cpm_estime=25.0),
        ciblage=ItemCiblage(tags=["NOTORIETE", "NEWS", "PREMIUM"])
    ))
    items.append(MediaItem(
        id="cm_une", nom="Corse-Matin - Pavé de Une", type="PRINT", format="Pavé Une",
        prix_ht=2000.0, data_quality="REEL", profil=base_cm,
        metrics=ItemMetrics(audience_brute=139000, cpm_estime=14.0),
        ciblage=ItemCiblage(tags=["VISIBILITE", "RAPIDE", "NEWS"])
    ))
    items.append(MediaItem(
        id="cm_fp", nom="Corse-Matin - Page Intérieure", type="PRINT", format="Pleine Page",
        prix_ht=2200.0, data_quality="REEL", profil=base_cm,
        metrics=ItemMetrics(audience_brute=139000, cpm_estime=15.8),
        ciblage=ItemCiblage(tags=["NEWS", "LOCAL"])
    ))
    items.append(MediaItem(
        id="cm_demi", nom="Corse-Matin - 1/2 Page", type="PRINT", format="Demi-Page",
        prix_ht=1200.0, data_quality="REEL", profil=base_cm,
        metrics=ItemMetrics(audience_brute=139000, cpm_estime=8.6),
        ciblage=ItemCiblage(tags=["NEWS", "LOCAL", "STANDARD"])
    ))
    items.append(MediaItem(
        id="cm_pave", nom="Corse-Matin - Pavé Standard", type="PRINT", format="Pavé",
        prix_ht=600.0, data_quality="REEL", profil=base_cm,
        metrics=ItemMetrics(audience_brute=139000, cpm_estime=4.3),
        ciblage=ItemCiblage(tags=["ECONOMIQUE", "FREQUENCE"])
    ))

    # =========================================================================
    # 5. DIGITAL & SOCIAL (Performance)
    # Source : corsematin.com, RS
    # =========================================================================
    base_web = ProfilDemo(femme=0.50, homme=0.50, age_25_49=0.55, csp_plus=0.40)
    base_social = ProfilDemo(femme=0.60, homme=0.40, age_25_49=0.70, csp_plus=0.30)

    items.append(MediaItem(
        id="web_habillage", nom="Web - Habillage Homepage (Semaine)", type="DIGITAL", format="Habillage",
        prix_ht=3500.0, data_quality="ESTIME", profil=base_web,
        metrics=ItemMetrics(audience_brute=400000, cpm_estime=8.75),
        ciblage=ItemCiblage(tags=["IMPACT", "DIGITAL", "NOTORIETE"])
    ))
    items.append(MediaItem(
        id="web_pave", nom="Web - Grand Angle (Pavé)", type="DIGITAL", format="Pavé",
        prix_ht=500.0, data_quality="ESTIME", profil=base_web,
        metrics=ItemMetrics(audience_brute=50000, cpm_estime=10.0),
        ciblage=ItemCiblage(tags=["TRAFIC", "VOLUME"])
    ))
    items.append(MediaItem(
        id="social_post", nom="Social - Post Sponsorisé FB/Insta", type="SOCIAL", format="Post",
        prix_ht=400.0, data_quality="ESTIME", profil=base_social,
        metrics=ItemMetrics(audience_brute=45000, cpm_estime=8.8),
        ciblage=ItemCiblage(tags=["JEUNE", "ENGAGEMENT", "SOCIAL"])
    ))
    items.append(MediaItem(
        id="social_story", nom="Social - Story Instagram (24h)", type="SOCIAL", format="Story",
        prix_ht=300.0, data_quality="ESTIME", profil=ProfilDemo(femme=0.65, homme=0.35, age_25_49=0.80, csp_plus=0.25),
        metrics=ItemMetrics(audience_brute=25000, cpm_estime=12.0),
        ciblage=ItemCiblage(tags=["JEUNE", "INSTANTANE", "MODE"])
    ))
    items.append(MediaItem(
        id="social_reel", nom="Social - Réel Vidéo Viral", type="SOCIAL", format="Reel Video",
        prix_ht=800.0, data_quality="ESTIME", profil=base_social,
        metrics=ItemMetrics(audience_brute=60000, cpm_estime=13.0),
        ciblage=ItemCiblage(tags=["VIDEO", "VIRAL", "JEUNE"])
    ))

    # =========================================================================
    # 6. PACKS & SOLUTIONS METIERS (Stratégie Glouton)
    # Source : BI_MEDIA.csv, PACK_PROXI_*.csv, IMMO_MOTEURS.csv
    # =========================================================================
    items.append(MediaItem(
        id="pack_proxi_corse", nom="Pack Proxi Corse (Print 1/4 + Web)", type="PACK", format="Pack Local",
        prix_ht=750.0, data_quality="ESTIME", profil=base_cm,
        metrics=ItemMetrics(audience_brute=150000, cpm_estime=5.0),
        ciblage=ItemCiblage(tags=["LOCAL", "TPE", "COMMERCE"])
    ))
    items.append(MediaItem(
        id="pack_bi_media_full", nom="Pack Bi-Média Puissance (1/2 Page + Habillage)", type="PACK", format="Pack Premium",
        prix_ht=4000.0, data_quality="ESTIME", profil=base_web,
        metrics=ItemMetrics(audience_brute=500000, cpm_estime=8.0),
        ciblage=ItemCiblage(tags=["IMPACT", "LANCEMENT", "MIXTE"])
    ))
    items.append(MediaItem(
        id="pack_auto", nom="Pack Auto (Supplément Moteurs + Web)", type="PACK", format="Pack Sectoriel",
        prix_ht=1500.0, data_quality="ESTIME", profil=ProfilDemo(femme=0.30, homme=0.70, age_25_49=0.50, csp_plus=0.40),
        metrics=ItemMetrics(audience_brute=65000, cpm_estime=23.0),
        ciblage=ItemCiblage(tags=["AUTO", "HOMME", "SECTORIEL"])
    ))
    items.append(MediaItem(
        id="pack_immo", nom="Pack Immo (Supplément Immo + Web)", type="PACK", format="Pack Sectoriel",
        prix_ht=1200.0, data_quality="ESTIME", profil=ProfilDemo(femme=0.55, homme=0.45, age_25_49=0.60, csp_plus=0.50),
        metrics=ItemMetrics(audience_brute=60000, cpm_estime=20.0),
        ciblage=ItemCiblage(tags=["IMMO", "PROJET", "CSP+"])
    ))
    items.append(MediaItem(
        id="pack_emploi", nom="Pack Emploi/Formation", type="PACK", format="Pack Sectoriel",
        prix_ht=900.0, data_quality="ESTIME", profil=ProfilDemo(femme=0.50, homme=0.50, age_25_49=0.70, csp_plus=0.20),
        metrics=ItemMetrics(audience_brute=40000, cpm_estime=22.5),
        ciblage=ItemCiblage(tags=["EMPLOI", "JEUNE", "FORMATION"])
    ))

    return items