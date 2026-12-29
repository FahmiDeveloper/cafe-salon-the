import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  get<T>(path: string, params?: Record<string, any>): Observable<T> {
    let p = new HttpParams();
    if (params) {
      Object.keys(params).forEach(k => {
        const v = params[k];
        if (v !== null && v !== undefined && v !== '') p = p.set(k, v);
      });
    }
    return this.http.get<T>(`${API_URL}${path}`, { params: p });
  }
  post<T>(path: string, body: any): Observable<T> { return this.http.post<T>(`${API_URL}${path}`, body); }
  put<T>(path: string, body: any): Observable<T> { return this.http.put<T>(`${API_URL}${path}`, body); }
  patch<T>(path: string, body: any): Observable<T> { return this.http.patch<T>(`${API_URL}${path}`, body); }
  delete<T>(path: string): Observable<T> { return this.http.delete<T>(`${API_URL}${path}`); }

  getBlob(path: string): Observable<Blob> {
    return this.http.get(`${API_URL}${path}`, { responseType: 'blob' });
  }

  download(path: string, filename: string) {
    this.getBlob(path).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
