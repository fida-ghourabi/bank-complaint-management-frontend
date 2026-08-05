import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Agent } from '../../../shared/models/agent.model';
import { Observable } from 'rxjs/internal/Observable';
import { CreatedAgent } from '../../../shared/models/api/create-agent-response.model';
import { CreateAgentRequest } from '../../../shared/models/api/create-agent-request.model';
import { UserStatus } from '../enums/user-status.enum';

@Injectable({
  providedIn: 'root'
})
export class AgentService {
 private apiUrl = environment.apiUrl + '/agent';

  constructor(private http: HttpClient) {}

  getAllAgents(): Observable<Agent[]> {
    return this.http.get<Agent[]>(this.apiUrl);
  }

  createAgent(
    request: CreateAgentRequest
  ): Observable<CreatedAgent> {

    return this.http.post<CreatedAgent>(
      this.apiUrl,
      request
    );

  }


  updateAgent(id:string,data:any):Observable<void>{

    return this.http.put<void>(
      `${this.apiUrl}/${id}/profile`,
      data
    );

  }
  


updateStatus(
  id: string,
  status: UserStatus
): Observable<void> {

  return this.http.patch<void>(
    `${this.apiUrl}/${id}/status`,
    null,
    {
      params: {
        Status: status
      }
    }
  );
}

}
