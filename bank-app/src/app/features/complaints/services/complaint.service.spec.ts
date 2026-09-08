import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { ComplaintService } from './complaint.service';
import { ComplaintApiDto } from '../../../shared/models/api/complaint-api.model';
import { ComplaintStatus } from '../../../shared/enums/complaint-status.enum';
import { ComplaintPriority } from '../../../shared/enums/complaint-priority.enum';
import { ComplaintCategory } from '../../../shared/enums/complaint-category.enum';

describe('ComplaintService', () => {

  let service: ComplaintService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        ComplaintService
      ]
    });

    service = TestBed.inject(ComplaintService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should retrieve my complaints', () => {

    const apiResponse: ComplaintApiDto[] = [
      {
        id: '1',
        referenceNumber: 'REC-001',
        category: ComplaintCategory.CARD,
        subCategory: 'Carte bancaire',
        subject: 'Carte bloquée',
        description: 'Ma carte est bloquée.',
        priority: ComplaintPriority.URGENT,
        status: ComplaintStatus.OUVERTE,
        slaDueDate: '2026-09-10T12:00:00',
        clientId: 'client-1',
        clientName: 'Test Client',
        assignedAgentId: 'agent-1',
        assignedAgentName: 'Test Agent',
        createdAt: '2026-09-05T10:00:00',
        updatedAt: '2026-09-05T11:00:00',
        unread: true
      }
    ];

    service.getMyComplaints().subscribe(complaints => {

      expect(complaints.length).toBe(1);

      expect(complaints[0].id).toBe('1');
      expect(complaints[0].reference).toBe('REC-001');
      expect(complaints[0].subject).toBe('Carte bloquée');
      expect(complaints[0].description).toBe('Ma carte est bloquée.');
      expect(complaints[0].clientId).toBe('client-1');
      expect(complaints[0].clientName).toBe('Test Client');
      expect(complaints[0].assignedAgentId).toBe('agent-1');
      expect(complaints[0].assignedTo).toBe('Test Agent');
      expect(complaints[0].unread).toBeTrue();

      expect(complaints[0].dateCreated).toEqual(
        new Date('2026-09-05T10:00:00')
      );

      expect(complaints[0].slaDueDate).toEqual(
        new Date('2026-09-10T12:00:00')
      );
    });

    const req = httpMock.expectOne(
      `${service['apiUrl']}/my`
    );

    expect(req.request.method).toBe('GET');

    req.flush(apiResponse);
  });

});