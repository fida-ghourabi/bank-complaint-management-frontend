import { ComplaintCategory } from '../../../shared/enums/complaint-category.enum';

export const SUBCATEGORY_MAP: Record<
  ComplaintCategory,
  string[]
> = {

  [ComplaintCategory.CARD]: [
    'Carte bloquée',
    'Carte avalée',
    'Paiement refusé',
    'Retrait impossible',
    'Débit non autorisé'
  ],

  [ComplaintCategory.ACCOUNT]: [
    'Solde incorrect',
    'Opération non reconnue',
    'Blocage de compte',
    'Frais non justifiés'
  ],

  [ComplaintCategory.TRANSFER]: [
    'Virement non reçu',
    'Virement rejeté',
    'Montant incorrect',
    'Virement non exécuté',
    'Bénéficiaire erroné'
  ],

  [ComplaintCategory.CREDIT]: [
    'Problème de remboursement',
    'Échéance incorrecte',
    'Taux appliqué erroné',
    'Demande de report'
  ],

  [ComplaintCategory.PAYMENT]: [
    'Paiement refusé en ligne',
    'Double débit',
    'Remboursement non reçu',
    'Erreur de montant'
  ],

  [ComplaintCategory.DIGITAL]: [
    'Application inaccessible',
    'Erreur de connexion',
    'Bug fonctionnel',
    'Notification erronée'
  ],

  [ComplaintCategory.AGENCY]: [
    'Accueil insatisfaisant',
    'Délai d’attente excessif',
    'Renseignement incorrect',
    'Document non remis'
  ],

  [ComplaintCategory.OTHER]: [
    'Autre demande'
  ]
};