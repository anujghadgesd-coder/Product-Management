import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-management-layout',
  templateUrl: './management-layout.component.html',
  styleUrls: ['./management-layout.component.css']
})
export class ManagementLayoutComponent {

  constructor(private authService : AuthService, private router : Router){}

  logout(){
    this.authService.logout().subscribe({
      next : async (res : any) => {
        if(res.success){
          this.router.navigate(['/login'])
        }
      }
    })
  }

}
