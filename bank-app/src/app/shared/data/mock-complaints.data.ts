import { ComplaintPriority } from '../enums/complaint-priority.enum';
import { ComplaintCategory } from '../enums/complaint-category.enum';
import { ComplaintStatus } from '../enums/complaint-status.enum';
import { ComplaintChannel } from '../enums/complaint-channel.enum';
import { Complaint } from '../models/complaint.model';
import { SLA_DAYS } from '../../features/complaints/constants/slaDays.constants';
import { ComplaintTransferService } from '../enums/complaint-transfer-service.enum';


const DAY = 86_400_000;

const ago = (days: number): Date =>
  new Date(Date.now() - days * DAY);

const sla = (
    created: Date,
    priority: ComplaintPriority
): Date =>
    new Date(
        created.getTime() +
        SLA_DAYS[priority] * DAY
    );


export const MOCK_COMPLAINTS: Complaint[] = [{
        id: '1', reference: 'REC-2025-847231',numeroClient: 'CC-4587',
        clientName: 'Mohamed Trabelsi',
        cin: 'A1234567', phone: '+216 98 765 432', email: 'mohamed.trabelsi@example.com',
        category: ComplaintCategory.CARD, subcategory: 'Débit non autorisé',
        subject: 'Débit de 89 TND non reconnu sur mon compte',
        description: 'Un débit de 89,000 TND a été prélevé le 22/06 que je ne reconnais pas.',
        priority: ComplaintPriority.CRITICAL, status: ComplaintStatus.ENCOURS,
        channel: ComplaintChannel.MOBILE, account: 'Compte courant ****4587', card: 'Visa Classic ****1234',
        dateCreated: ago(2), dateIncident: ago(3), timeIncident: '14:30',
        slaDueDate: sla(ago(2), ComplaintPriority.CRITICAL),
        files: 2, financialAmount: 89.000, unread: true,
        thread: [
          { isAgent: false, date: ago(2), text: 'Un débit de 89,000 TND a été prélevé le 22/06 que je ne reconnais pas. Je n\'ai effectué aucun achat ce jour-là. Je demande une opposition et un remboursement immédiat.', attachments: [] },
          { isAgent: true,  date: ago(1), text: 'Bonjour, nous avons bien reçu votre réclamation. Une opposition a été émise sur votre carte. Notre service fraude est en cours d\'investigation. Nous reviendrons vers vous sous 48h avec les conclusions.' }
        ],
        assignedTo: 'Sonia Rekik',
        transfertTo: ComplaintTransferService.CardService
      },
      {
        id: '2', reference: 'REC-2025-661034',
        numeroClient: 'CC-4587',
        clientName: 'Fida Ghourabi',
        cin: 'B7890123', phone: '+216 98 765 432', email: 'fida.ghourabi@example.com',
        category: ComplaintCategory.CREDIT, subcategory: 'Double prélèvement',
        subject: 'Échéance crédit prélevée deux fois en juin',
        description: 'L\'échéance de mon crédit (440 TND) a été débitée deux fois le 05/06.',
        priority: ComplaintPriority.URGENT, status: ComplaintStatus.ENCOURS,
        channel: ComplaintChannel.CALL_CENTER, account: 'Compte courant ****4587',
        dateCreated: ago(3), dateIncident: ago(20), timeIncident: '10:00',
        slaDueDate: sla(ago(3), ComplaintPriority.URGENT),
        files: 2, financialAmount: 440.000, unread: true,
        thread: [
          { isAgent: false, date: ago(3), text: 'L\'échéance de mon crédit immobilier (440,000 TND) a été prélevée deux fois le 05/06/2025. Je demande le remboursement immédiat du montant prélevé en double.', attachments: [] },
          { isAgent: true,  date: ago(2), text: 'Nous avons bien reçu votre réclamation et constatons effectivement le double prélèvement. Le remboursement de 440,000 TND sera effectué sous 24 à 48 heures ouvrées.' }
        ],
        assignedTo: 'Fatma Jendoubi',
        transfertTo: ComplaintTransferService.LoanService
      },
      {
        id: '3', reference: 'REC-2025-612048',
        clientName: 'Ghaya Dridi',
        cin: 'C4567890', phone: '+216 98 765 432', email: 'ghaya.dridi@example.com',
        category: ComplaintCategory.TRANSFER, subcategory: 'Virement non reçu',
        subject: 'Virement de 1 250 TND non reçu chez le bénéficiaire',
        description: 'Virement effectué le 20/06, non reçu après 3 jours ouvrés.',
        priority: ComplaintPriority.URGENT, status: ComplaintStatus.OUVERTE,
        channel: ComplaintChannel.WEB, account: 'Compte courant ****4587', numeroClient: 'CC-4587',
        dateCreated: ago(1), dateIncident: ago(5), timeIncident: '15:45',
        slaDueDate: sla(ago(1), ComplaintPriority.URGENT),
        files: 1, financialAmount: 1250.000, unread: false,
        thread: [
          { isAgent: false, date: ago(1), text: 'J\'ai effectué un virement de 1 250,000 TND le 20/06/2025 vers le compte Amen Bank. Le montant a été débité mais le bénéficiaire n\'a rien reçu après 3 jours ouvrés.', attachments: [] }
        ],
        assignedTo: 'Karim Yousfi',
        transfertTo: ComplaintTransferService.TransferService
      },
      {
        id: '4', reference: 'REC-2025-432107',
        clientName: 'Fida Ghourabi',
        cin: 'B7890123', phone: '+216 98 765 432', email: 'fida.ghourabi@example.com',
        category: ComplaintCategory.PAYMENT, subcategory: 'Paiement refusé en ligne',
        subject: 'Paiement en ligne refusé sur plusieurs sites marchands',
        description: 'Carte refusée sur Jumia et Tunisianet depuis 5 jours.',
        priority: ComplaintPriority.NORMAL, status: ComplaintStatus.ENCOURS,
        channel: ComplaintChannel.MOBILE, account: 'Compte courant ****4587', card: 'Visa Classic ****1234', numeroClient: 'CC-4587',
        dateCreated: ago(5), dateIncident: ago(5), timeIncident: '10:00',
        slaDueDate: sla(ago(5), ComplaintPriority.NORMAL),
        files: 1, unread: false,
        thread: [
          { isAgent: false, date: ago(5), text: 'Depuis 5 jours, ma carte est refusée sur tous les sites e-commerce. Le paiement en magasin fonctionne. J\'ai vérifié le plafond internet — il est à jour.' },
          { isAgent: true,  date: ago(4), text: 'Bonjour, il est possible que le service 3D Secure nécessite une mise à jour de votre numéro de téléphone. Pouvez-vous confirmer que votre numéro est actif pour recevoir les OTP ?' },
          { isAgent: false, date: ago(3), text: 'Oui ce numéro est actif, mais je ne reçois aucun SMS de validation lors des achats en ligne.' }
        ],
        assignedTo: 'Sonia Rekik'
      },
      {
        id: '5', reference: 'REC-2025-501837', numeroClient: 'CC-4587',
        clientName: 'Mohamed Trabelsi',
        cin: 'A1234567',
        phone: '+216 98 765 432',
        email: 'mohamed.trabelsi@example.com',
        category: ComplaintCategory.DIGITAL, subcategory: 'Application inaccessible',
        subject: 'Application STB Mobile inaccessible depuis mise à jour',
        description: 'Erreur de certificat SSL depuis la version 4.2.1.',
        priority: ComplaintPriority.NORMAL, status: ComplaintStatus.RESOLUE,
        channel: ComplaintChannel.MOBILE, account: 'Compte courant ****4587',
        dateCreated: ago(7), dateIncident: ago(7), timeIncident: '10:00',
        slaDueDate: sla(ago(7), ComplaintPriority.NORMAL),
        files: 1, unread: false, closed: true,
        thread: [
          { isAgent: false, date: ago(7), text: 'Depuis la mise à jour v4.2.1, impossible de me connecter. Message "Erreur de certificat SSL" à chaque tentative.' },
          { isAgent: true,  date: ago(5), text: 'Nous avons identifié un problème de certificat suite à la mise à jour. Un correctif a été déployé. Pouvez-vous vider le cache et réessayer ?' },
          { isAgent: false, date: ago(4), text: 'Après suppression du cache, l\'application fonctionne à nouveau. Merci !' },
          { isAgent: true,  date: ago(4), text: 'Parfait ! Votre dossier est désormais résolu. N\'hésitez pas à nous recontacter si le problème se reproduit.' }
        ],
        assignedTo: 'Ahmed Ben Ali',
      },
      {
        id: '6', reference: 'REC-2025-398126', numeroClient: 'CC-4587',
        clientName: 'Ghaya Dridi',
        cin: 'C4567890',
        phone: '+216 98 765 432',
        email: 'ghaya.dridi@example.com',
        category: ComplaintCategory.ACCOUNT, subcategory: 'Frais non justifiés',
        subject: 'Frais de tenue de compte prélevés sans notification',
        description: 'Frais de 18,500 TND prélevés sans notification préalable.',
        priority: ComplaintPriority.NORMAL, status: ComplaintStatus.CLOTUREE,
        channel: ComplaintChannel.AGENCY, account: 'Compte courant ****4587',
        dateCreated: ago(14), dateIncident: ago(14), timeIncident: '10:00',
        slaDueDate: sla(ago(14), ComplaintPriority.NORMAL),
        files: 0, financialAmount: 18.500, unread: false, closed: true,
        thread: [
          { isAgent: false, date: ago(14), text: 'Des frais de 18,500 TND ont été prélevés sans notification. Je demande un remboursement.' },
          { isAgent: true,  date: ago(12), text: 'Ces frais correspondent à la révision tarifaire du 01/01/2025. En geste commercial, nous remboursons ce trimestre.' },
          { isAgent: false, date: ago(11), text: 'Merci, j\'ai bien reçu le remboursement.' }
        ],
         assignedTo: 'Ahmed Ben Ali',
      },
      {
        id: '7', reference: 'REC-2025-334512', numeroClient: 'CC-4587',
        clientName: 'Sonia Rekik',
        cin: 'D0123456',
        phone: '+216 98 765 432',
        email: 'sonia.rekik@example.com',
        category: ComplaintCategory.CARD, subcategory: 'Carte avalée',
        subject: 'Carte retenue par le DAB de l\'agence Lac 2',
        description: 'Ma carte a été avalée par le distributeur le 10/06 sans explication.',
        priority: ComplaintPriority.URGENT, status: ComplaintStatus.REJETEE,
        channel: ComplaintChannel.ATM, account: 'Compte courant ****4587', card: 'Visa Classic ****1234',
        dateCreated: ago(15), dateIncident: ago(15), timeIncident: '14:30',
        slaDueDate: sla(ago(15), ComplaintPriority.URGENT),
        files: 0, unread: false, closed: true,
        rejectionReason: 'Après vérification, la carte a été retenue suite à 3 saisies incorrectes du code PIN, conformément aux conditions générales d\'utilisation (art. 12.4). Une nouvelle carte vous a été adressée par courrier le 12/06/2025. Ce dossier ne peut pas faire l\'objet d\'un remboursement.',
        thread: [
          { isAgent: false, date: ago(15), text: 'Ma carte Visa a été avalée par le DAB de l\'agence Lac 2 aujourd\'hui à 14h30. Je n\'ai pas saisi de mauvais code. Merci de me la restituer ou d\'en émettre une nouvelle.' },
          { isAgent: true,  date: ago(13), text: 'Bonjour, nous avons analysé les journaux du distributeur. Il apparaît que 3 saisies incorrectes du code PIN ont déclenché la rétention automatique de la carte. Une nouvelle carte a été émise et vous sera envoyée par courrier sous 5 jours ouvrés. Malheureusement, la réclamation ne peut pas être retenue au motif de dysfonctionnement du DAB.' },
          { isAgent: false, date: ago(12), text: 'Je conteste formellement la saisie de 3 codes incorrects. Je n\'ai saisi qu\'une seule fois.' },
          { isAgent: true,  date: ago(10), text: 'Après révision de votre dossier par notre service clientèle, nous maintenons notre décision. Les journaux techniques indiquent sans équivoque 3 tentatives de saisie PIN erronées. Votre réclamation est rejetée.' }
        ],
        
      }
    ];