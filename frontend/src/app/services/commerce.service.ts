import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Commerce } from '../models/commerce';

@Injectable({ providedIn: 'root' })
export class CommerceService {
  private url = '/api/commerces';

  constructor(private http: HttpClient) {}

  getCommerces(): Observable<Commerce[]> {
    return this.http.get<Commerce[]>(this.url);
  }
}
