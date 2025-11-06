import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from './category.service';
import { environment } from 'src/environments/environment';

export interface Product {
  id: number;
  uniqueId?: string;
  name: string;
  price: number;
  category: Category;
  categoryId: string;
  image?: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly BACKEND_URL = environment.apiUrl + '/products';

  constructor(private http: HttpClient) { }

  getAll(params: any): Observable<any> {
    const queryParams = new HttpParams({ fromObject: params });
    return this.http.get(`${this.BACKEND_URL}/product`, {
      params: queryParams,
      withCredentials: true,
    });
  }

  create(formData: FormData): Observable<any> {
    return this.http.post(`${this.BACKEND_URL}/product`, formData, {
      withCredentials: true,
    });
  }

  update(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.BACKEND_URL}/product/${id}`, formData, {
      withCredentials: true,
    });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.BACKEND_URL}/product/${id}`, {
      withCredentials: true,
    });
  }

  getById(id: number): Observable<any> {
    return this.http.get(`${this.BACKEND_URL}/product/${id}`, {
      withCredentials: true,
    });
  }

  bulkImport(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.BACKEND_URL}/bulk-import`, formData, {
      withCredentials: true,
    });
  }

  exportReport(): Observable<Blob> {
    return this.http.get(`${this.BACKEND_URL}/export`, {
      responseType: 'blob',
      withCredentials: true,
    });
  }
}
