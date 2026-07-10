
export enum NotifType {
  NOUVELLE = 'nouvelle',          // agent — nouvelle réclamation déposée
  REPONSE_CLIENT = 'reponse_client', // agent — le client a répondu
  SLA = 'sla',                     // agent — délai de traitement proche
  REPONSE_AGENT = 'reponse_agent', // client — l'agent a répondu
  CHANGEMENT_ETAT = 'changement_etat' // client — résolue / rejetée / clôturée
}