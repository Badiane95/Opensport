# OpenSport - TODO

## Architecture & Modèles de Données
- [x] Concevoir le schéma de base de données complet
- [x] Créer les tables pour utilisateurs, équipements, réservations, tarification
- [x] Implémenter les migrations Drizzle ORM
- [x] Ajouter les helpers de requête en base de données

## Interfaces Utilisateur - Authentification & Navigation
- [x] Créer la page d'accueil avec présentation de la plateforme
- [x] Implémenter le système d'authentification OAuth
- [x] Développer la navigation adaptée par profil utilisateur
- [x] Créer les layouts pour scolaires, particuliers et mairie

## Système de Réservation - Scolaires
- [x] Créer l'interface de réservation annuelle pour établissements scolaires
- [x] Implémenter le choix de 2 créneaux fixes par semaine (lundi, mardi, mercredi matin)
- [x] Développer le calendrier annuel pour les scolaires
- [x] Ajouter la validation des réservations scolaires

## Système de Réservation - Particuliers & Entreprises
- [x] Créer l'interface de réservation ponctuelle
- [x] Implémenter la réservation à l'heure et demi-journée
- [x] Développer l'affichage des créneaux disponibles
- [x] Ajouter la gestion des annulations et propositions alternatives

## Calendrier Numérique Partagé
- [x] Développer le calendrier avec affichage des créneaux bloqués (scolaires)
- [x] Afficher les créneaux libres pour particuliers/entreprises
- [x] Implémenter la vue par équipement
- [x] Ajouter les filtres et recherches

## Gestion des Équipements
- [x] Créer l'interface de gestion des équipements (gymnases, piscines, terrains, etc.)
- [x] Implémenter l'ajout/modification/suppression d'équipements
- [x] Ajouter les horaires d'ouverture par équipement
- [x] Implémenter les capacités et caractéristiques des équipements

## Tableau de Bord Mairie - Indicateurs Environnementaux
- [x] Créer le dashboard mairie avec indicateurs clés
- [x] Implémenter le calcul du taux d'occupation
- [x] Ajouter le suivi de la consommation électrique
- [x] Ajouter le suivi de la consommation d'eau
- [x] Implémenter le calcul de l'impact CO2 estimé
- [x] Ajouter les alertes de surconsommation

## Tableau de Bord Mairie - Visualisations
- [x] Créer les graphiques de taux d'occupation
- [x] Développer les graphiques de consommation énergétique
- [x] Ajouter les graphiques de consommation d'eau
- [x] Implémenter les tableaux de données détaillées
- [x] Ajouter les exports de données

## Interface d'Administration Mairie
- [x] Créer le panel d'administration complet
- [x] Implémenter la gestion des utilisateurs
- [x] Ajouter le contrôle des réservations
- [x] Implémenter l'arbitrage des priorités
- [x] Ajouter la gestion des tarifs

## Système de Tarification
- [x] Implémenter les tarifs pour scolaires (annuel)
- [x] Ajouter les tarifs pour particuliers (à l'heure/demi-journée)
- [x] Implémenter les tarifs pour entreprises
- [x] Créer l'interface de gestion des tarifs (mairie)

## Système de Notifications
- [ ] Implémenter les rappels de réservation
- [ ] Ajouter les alertes d'annulation
- [ ] Développer la proposition automatique de créneaux alternatifs
- [ ] Créer le centre de notifications utilisateur

## Tests & Déploiement
- [x] Écrire les tests unitaires (Vitest)
- [x] Tester les workflows de réservation
- [x] Valider les calculs environnementaux
- [x] Effectuer les tests d'intégration
- [ ] Créer le checkpoint final

## Pages Supplémentaires
- [x] Créer la page de planification des maintenances
- [x] Créer la page d'ajustement des tarifs
- [x] Ajouter une navigation complète sur tous les fichiers
- [x] Intégrer la navigation dans toutes les pages
