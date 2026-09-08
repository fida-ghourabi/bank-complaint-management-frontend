import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplaintDetailsComponent } from './complaint-details.component';
import { AttachmentService } from '../../services/attachment.service';
import { MessageService } from '../../services/message.service';
import { ComplaintStatus } from '../../../../shared/enums/complaint-status.enum';
import { Complaint } from '../../../../shared/models/complaint.model';

describe('ComplaintDetailsComponent', () => {

  let component: ComplaintDetailsComponent;
  let fixture: ComponentFixture<ComplaintDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ComplaintDetailsComponent
      ],
      providers: [
        {
          provide: AttachmentService,
          useValue: {}
        },
        {
          provide: MessageService,
          useValue: {}
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ComplaintDetailsComponent);
    component = fixture.componentInstance;
  });

  it('should build the correct steps for a rejected complaint', () => {

    const complaint = {
      status: ComplaintStatus.REJETEE
    } as Complaint;

    const steps = component.getStepsFor(complaint);

    expect(steps.length).toBe(3);

    expect(steps[0]).toEqual({
      label: 'Réclamation ouverte',
      done: true,
      current: false,
      rejected: false
    });

    expect(steps[1]).toEqual({
      label: 'Prise en charge',
      done: true,
      current: false,
      rejected: false
    });

    expect(steps[2]).toEqual({
      label: 'Rejetée',
      done: false,
      current: true,
      rejected: true
    });
  });

});