import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs/internal/Observable';
import { RegisterClientRequest } from '../models/register-request.model';

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {

 
  private apiUrl = `${environment.apiUrl}/clients`;


  constructor(private http: HttpClient) {}

   register(
    request: RegisterClientRequest
  ): Observable<any> {

    return this.http.post(
      `${this.apiUrl}/register`,
      request
    );
  console.log('Register request sent', request);
  }
}
