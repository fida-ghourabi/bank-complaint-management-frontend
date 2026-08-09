import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import {  Observable, tap, catchError, throwError, of } from 'rxjs';
import { LoginRequest } from '../../features/auth/models/login-request.model';
import { LoginResponse } from '../../features/auth/models/login-response.model';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

private apiUrl = environment.apiUrl + '/Auth';
private platformId = inject(PLATFORM_ID);

  constructor(private http:HttpClient) { }

  login(request:LoginRequest):Observable<LoginResponse>{


    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request);


}

private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
}

// ===============================
// Récupérer JWT
// ===============================

getToken():string|null{
    if (!isPlatformBrowser(this.platformId)) {
        return null;
    }

    return localStorage.getItem('access_token');
}





// ===============================
// Récupérer Refresh Token
// ===============================

getRefreshToken():string|null{

    if (!isPlatformBrowser(this.platformId)) {
        return null;
    }

    return localStorage.getItem('refresh_token');
}





// ===============================
// Appel backend refresh-token
// ===============================

refreshToken():Observable<LoginResponse>{


const refreshToken =
this.getRefreshToken();



return this.http.post<LoginResponse>(

`${this.apiUrl}/refresh-token`,

{

refreshToken

}

);


}











logout(): Observable<void>{

const refreshToken =
this.getRefreshToken();

return this.http.post<void>(
`${this.apiUrl}/logout`,
{
refreshToken
});
}



logoutUser(): Observable<any> {

    const refreshToken =
        this.getRefreshToken();


    if (!refreshToken) {

        this.clearStorage ();

        return of(null);

    }


    return this.logout()
    .pipe(

        tap(() => {

            this.clearStorage();

        }),


        catchError(error => {

            this.clearStorage();

            return throwError(() => error);

        })

    );

}

saveAuthentication(
response:LoginResponse
){

 if (!isPlatformBrowser(this.platformId)) {
        return;
    }

localStorage.setItem(
'access_token',
response.token
);



localStorage.setItem(
'refresh_token',
response.refreshToken
);



localStorage.setItem(
'user_role',
response.role
);



localStorage.setItem(
'user_id',
response.userId
);


localStorage.setItem(
'user_full_name',
response.fullName
);

localStorage.setItem(
'user_email',
response.email
);

localStorage.setItem(
'expiration',
response.expiration
);

}








getRole():string|null{


    if (!isPlatformBrowser(this.platformId)) {
        return null;
    }

    return localStorage.getItem('user_role');

}





isAuthenticated():boolean{
  
console.log(this.getToken());


return !!this.getToken();


}







clearStorage(){


 localStorage.removeItem('access_token');

  localStorage.removeItem('refresh_token');

  localStorage.removeItem('user_role');

  localStorage.removeItem('user_id');

  localStorage.removeItem('user_full_name');

  localStorage.removeItem('expiration');

  localStorage.removeItem('user_email');
}

getCurrentUser(){

    return {
        id: localStorage.getItem('user_id'),
        email: localStorage.getItem('user_email'),
        fullName: localStorage.getItem('user_full_name'),
        role: localStorage.getItem('user_role')
    };

}
}
