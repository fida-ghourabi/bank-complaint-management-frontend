import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MessageService {

private apiUrl =
environment.apiUrl + '/messages';



constructor(
private http:HttpClient
){}




createMessage(
complaintId:string,
text:string,
files:File[]
):Observable<any>{



const formData =
new FormData();



formData.append(
'Text',
text
);



files.forEach(file=>{

formData.append(
'Attachments',
file
);

});



return this.http.post(
`${this.apiUrl}/${complaintId}`,
formData
);



}


}
