import { Injectable } from '@angular/core';
import { BankCard } from '../../features/complaints/models/bankcard';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BankCardService {


 
  private apiUrl = environment.apiUrl + '/bank-cards';



 constructor(
   private http:HttpClient
 ){}



 getMyCards():Observable<BankCard[]>{

   return this.http.get<BankCard[]>(
      `${this.apiUrl}/my-cards`
   );

 }}
