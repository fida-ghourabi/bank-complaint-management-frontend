import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs'
import { environment } from '../../../../environments/environment';
import { ComplaintCreatedResponse } from '../models/complaint-created-response';
import { ComplaintMapper } from '../../../shared/mappers/complaint.mapper';
import { ComplaintApiDto } from '../../../shared/models/api/complaint-api.model';
import { Complaint } from '../../../shared/models/complaint.model';
import { ComplaintDetailsApiDto } from '../../../shared/models/api/complaint-details-api.model';
import { ComplaintDetailsMapper } from '../../../shared/mappers/complaint-details.mapper';
import { ComplaintStatus } from '../../../shared/enums/complaint-status.enum';
import { ComplaintStatusApi } from '../../../shared/models/api/complaint-status-api';
import { ComplaintPriority } from '../../../shared/enums/complaint-priority.enum';
import { ComplaintTransferService } from '../../../shared/enums/complaint-transfer-service.enum';
@Injectable({
  providedIn: 'root'
})
export class ComplaintService {

    private apiUrl = environment.apiUrl + '/complaints';

  constructor(
    private http: HttpClient
  ) {}

  createComplaint(formData: FormData): Observable<ComplaintCreatedResponse> {

    return this.http.post<ComplaintCreatedResponse>(
      this.apiUrl,
      formData
    );

  }



getMyComplaints():Observable<Complaint[]> {


return this.http
.get<ComplaintApiDto[]>(
`${this.apiUrl}/my`
)
.pipe(

map(response =>
response.map(
item => ComplaintMapper.fromDto(item)
)
)

);


}





getAssignedComplaints(): Observable<Complaint[]> {

  return this.http
    .get<ComplaintApiDto[]>(
      `${this.apiUrl}/assigned`
    )
    .pipe(
      map(items =>
        items.map(x => ComplaintMapper.fromDto(x))
      )
    );
}






getComplaintDetails(id:string): Observable<Complaint>{

return this.http.get<ComplaintDetailsApiDto>(
 `${this.apiUrl}/${id}/details`
).pipe(
      
      map(dto => ComplaintDetailsMapper.fromDto(dto))
    );
}



changeStatus(
  complaintId: string,
  status: ComplaintStatus
) {
  return this.http.patch(
    `${this.apiUrl}/${complaintId}/status`,
    {
      status: ComplaintStatusApi[status]
    }
  );
}


rejectComplaint(
  complaintId: string,
  reason: string
) {
  return this.http.patch<void>(
    `${this.apiUrl}/${complaintId}/reject`,
    {
      reason
    }
  );
}



changePriority(
  complaintId: string,
  priority: ComplaintPriority
): Observable<void> {

  return this.http.patch<void>(
    `${this.apiUrl}/${complaintId}/priority`,
    {
      priority: priority
    }
  );

}


transferComplaint(
  complaintId: string,
  service: ComplaintTransferService
): Observable<void> {


  return this.http.patch<void>(
    `${this.apiUrl}/${complaintId}/transfer`,
    {
      service
    }
  );

}



getAllComplaints(): Observable<Complaint[]> {

 return this.http
 .get<ComplaintApiDto[]>(
    `${this.apiUrl}/all`
 )
 .pipe(
    map(items =>
      items.map(
        item => ComplaintMapper.fromDto(item)
      )
    )
 );

}


assignAgent(
 complaintId:string,
 agentId:string
){

 return this.http.patch(
 `${this.apiUrl}/${complaintId}/assign`,
 {
   agentId
 }
 );

}


}
