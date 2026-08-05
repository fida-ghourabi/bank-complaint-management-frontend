import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { ClientDetailsDto, ClientListDto } from '../../../shared/models/api/client.model';
import { UserStatus } from '../enums/user-status.enum';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
private apiUrl =
environment.apiUrl+'/clients';


constructor(
private http:HttpClient
){}



// GET ALL CLIENTS

getAllClients(): Observable<ClientListDto[]> {

 return this.http.get<ClientListDto[]>(
    this.apiUrl
 );

}



// GET CLIENT DETAILS
getClientById(id:string){

 return this.http.get<ClientDetailsDto>(
    `${this.apiUrl}/${id}`
 );

}


updateStatus(id: string, status: UserStatus): Observable<void> {
  return this.http.patch<void>(
    `${this.apiUrl}/${id}/status`,
    {
      status: status
    }
  );
}

}
