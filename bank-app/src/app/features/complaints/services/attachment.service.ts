import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AttachmentService {

  private apiUrl = environment.apiUrl + '/attachments';

  constructor(private http: HttpClient) { }


  download(id: string): Observable<Blob> {

    return this.http.get(
        `${this.apiUrl}/${id}/download`,
        {
            responseType: 'blob'
        }
    );

}
}
