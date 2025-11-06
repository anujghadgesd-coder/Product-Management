import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { LoginComponent } from "./pages/login/login.component";
import { SignupComponent } from "./pages/signup/signup.component";
import { CategoryManagementComponent } from "./pages/category-management/category-management.component";
import { ManagementLayoutComponent } from "./layouts/management-layout/management-layout.component";
import { ProductManagementComponent } from "./pages/product-management/product-management.component";
import { AddProductComponent } from "./pages/add-product/add-product.component";

const routes: Routes = [
  { path: "", redirectTo: "login", pathMatch: "full" },
  { path: "login", component: LoginComponent },
  { path: "signup", component: SignupComponent },
  {
    path: "management",
    component: ManagementLayoutComponent,
    children: [
      { path: "category-management", component: CategoryManagementComponent },
      { path: "product-management", component: ProductManagementComponent },
      { path: "product/add", component: AddProductComponent },
      { path: "product/edit/:id", component: AddProductComponent }, // ✅ Edit route
      { path: "", redirectTo: "categories", pathMatch: "full" },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
