import { Component, OnInit } from "@angular/core";
import { ProductService, Product } from "../../services/product.service";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
  selector: "app-product-management",
  templateUrl: "./product-management.component.html",
  styleUrls: ["./product-management.component.css"],
})
export class ProductManagementComponent implements OnInit {
  products: Product[] = [];
  page = 1;
  totalPages = 1;
  sort = "asc";
  search = "";

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService
      .getAll({ page: this.page, sort: this.sort, search: this.search })
      .subscribe((res) => {
        this.products = res.data;
        this.totalPages = res.totalPages;
      });
  }

  toggleSort() {
    this.sort = this.sort === "asc" ? "desc" : "asc";
    this.loadProducts();
  }

  deleteProduct(id: number) {
    if (!confirm("Delete product?")) return;
    this.productService.delete(id).subscribe(() => this.loadProducts());
  }

  onImport(e: any) {
    const file = e.target.files[0];
    if (!file) return;
    this.productService.bulkImport(file).subscribe(() => this.loadProducts());
  }

  exportReport() {
    this.productService.exportReport().subscribe((blob) => {
      const fileName = 'products_report.xlsx';
      const a = document.createElement('a');
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(objectUrl);
    });
  }

  openAdd() {
    this.router.navigate(["/management/product/add"]);
  }

  editProduct(id: number) {
    this.router.navigate([`/management/product/edit/${id}`]);
  }

  onImageError(event: any) {
    event.target.src = "assets/no-image.jpg";
  }
}
