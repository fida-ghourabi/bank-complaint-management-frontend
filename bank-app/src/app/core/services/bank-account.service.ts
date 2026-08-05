import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { BankAccount } from '../../features/complaints/models/bankaccount';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class BankAccountService {
private apiUrl = environment.apiUrl + '/bank-accounts';

  constructor(private http: HttpClient) { }

   getMyAccounts(): Observable<BankAccount[]> {

    return this.http.get<BankAccount[]>(
      `${this.apiUrl}/my-accounts`
    );

  }
  
}
