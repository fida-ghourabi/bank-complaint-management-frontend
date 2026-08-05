import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import {inject}from '@angular/core';
import {catchError,switchMap,throwError}from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
 const authService =
inject(AuthService);



// Ne pas intercepter refresh-token

if(
req.url.includes(
'/Auth/refresh-token'
)
){

return next(req);

}





// Récupérer JWT

const token =
authService.getToken();





// Ajouter JWT

let request=req;



if(token){


request =
req.clone({

setHeaders:{


Authorization:
`Bearer ${token}`


}


});


}





return next(request)

.pipe(


catchError(
(error:HttpErrorResponse)=>{


// Si token expiré

if(error.status === 401){



const refreshToken =
authService.getRefreshToken();



// Pas de refresh token

if(!refreshToken){


authService.clearStorage();


return throwError(
()=>error
);


}





// Demander nouveau JWT

return authService.refreshToken()

.pipe(



switchMap(
(response)=>{


// Sauvegarder nouveau JWT

authService.saveAuthentication(
response
);





// Refaire la requête originale

const retryRequest =
req.clone({

setHeaders:{


Authorization:
`Bearer ${response.token}`


}


});



return next(retryRequest);


}

),





catchError(
(refreshError)=>{


authService.clearStorage();


return throwError(
()=>refreshError
);


}

)



);



}



return throwError(
()=>error
);



}

)


);


};
