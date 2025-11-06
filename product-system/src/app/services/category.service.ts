import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Category {
  id : number;
  uniqueId?: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly BACKEND_URL = environment.apiUrl + '/categories';

  constructor(private http: HttpClient) { }

  getAll(): Observable<Category[]> {
    return this.http.get<Category[]>(this.BACKEND_URL + '/category', { withCredentials: true });
  }

  create(category: Category): Observable<Category> {
    return this.http.post<Category>(this.BACKEND_URL + '/category', category, { withCredentials: true });
  }

  update(id: number, category: Category): Observable<Category> {
    return this.http.put<Category>(`${this.BACKEND_URL + '/category'}/${id}`, category, { withCredentials: true });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BACKEND_URL + '/category'}/${id}`, { withCredentials: true });
  }
}
