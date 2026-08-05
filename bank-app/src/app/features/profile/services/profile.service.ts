import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

import { ClientProfile } from '../models/client-profile.model';
import { AgentProfile } from '../models/agent-profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

private apiUrl = environment.apiUrl;



constructor(
 private http:HttpClient
){}



getClientProfile():Observable<any>{

 return this.http.get<any>(
 `${this.apiUrl}/clients/profile`
 );

}



getAgentProfile():Observable<any>{

 return this.http.get<any>(
 `${this.apiUrl}/Agent/profile`
 );

}



updateClientProfile(data:any):Observable<void>{

 return this.http.put<void>(
 `${this.apiUrl}/clients/profile`,
 data
 );

}



updateAgentProfile(
agentId:string,
data:any
):Observable<void>{

 return this.http.put<void>(
 `${this.apiUrl}/Agent/${agentId}/profile`,
 data
 );

}



changeClientPassword(data:any):Observable<void>{

 return this.http.put<void>(
 `${this.apiUrl}/clients/change-password`,
 data
 );

}



changeAgentPassword(data:any):Observable<void>{

 return this.http.put<void>(
 `${this.apiUrl}/Agent/change-password`,
 data
 );

}
}
