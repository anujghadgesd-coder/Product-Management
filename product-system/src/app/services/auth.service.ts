import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly BACKEND_URL = environment.apiUrl + '/auth';

  constructor(private http : HttpClient) { }

  signUp(data : {email : string, password: string}){
    return this.http.post(this.BACKEND_URL + '/sign-up', data)
  }

  login(data: { email: string, password: string }) {
    return this.http.post(`${this.BACKEND_URL}/login`, data, { withCredentials: true });
  }

  logout(){
    return this.http.post(`${this.BACKEND_URL}/logout`,{}, { withCredentials: true });
  }
}
