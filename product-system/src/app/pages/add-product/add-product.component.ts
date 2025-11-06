import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { CategoryService, Category } from "../../services/category.service";
import { ProductService } from "../../services/product.service";
import * as XLSX from "xlsx";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
  selector: "app-add-product",
  templateUrl: "./add-product.component.html",
  styleUrls: ["./add-product.component.css"],
})
export class AddProductComponent implements OnInit {
  form: FormGroup;
  categories: Category[] = [];
  mode: "form" | "excel" = "form";
  imagePreview: string | ArrayBuffer | null = null;
  excelData: any[] = [];
  selectedFile: File | null = null;
  loading = false;
  successMsg = "";
  errorMsg = "";
  productId: string | null = null;
  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      name: ["", Validators.required],
      price: ["", Validators.required],
      categoryId: ["", Validators.required],
      image: [null],
    });
  }

  ngOnInit(): void {
    this.loadCategories();

    this.productId = this.route.snapshot.paramMap.get("id");
    if (this.productId) {
      this.isEditMode = true;
      this.loadProduct(parseInt(this.productId));
    }
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.categories = res.data || res;
      },
      error: () => (this.errorMsg = "Failed to load categories"),
    });
  }

  /** 🔁 Toggle between modes */
  setMode(value: "form" | "excel") {
    this.mode = value;
    this.resetMessages();
  }

  /** 🖼️ Handle image upload */
  onImageSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.form.patchValue({ image: file });
      const reader = new FileReader();
      reader.onload = () => (this.imagePreview = reader.result);
      reader.readAsDataURL(file);
    }
  }

  /** 🧾 Handle Excel file upload */
  onExcelSelect(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const wb = XLSX.read(e.target.result, { type: "binary" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      this.excelData = XLSX.utils.sheet_to_json(sheet);
    };
    reader.readAsBinaryString(file);
  }

  /** 📤 Upload Excel data to backend */
  uploadExcelToServer() {
    if (!this.selectedFile) return;
    this.loading = true;
    this.productService.bulkImport(this.selectedFile).subscribe({
      next: () => {
        this.successMsg = "Products uploaded successfully!";
        this.loading = false;
        this.excelData = [];
        this.selectedFile = null;
      },
      error: () => {
        this.errorMsg = "Excel upload failed";
        this.loading = false;
      },
    });
  }

  /** 🧩 Submit single product */
  submitForm() {
    if (this.form.invalid) return;

    const formData = new FormData();
    Object.entries(this.form.value).forEach(([key, value]) => {
      if (value) formData.append(key, value as any);
    });

    this.loading = true;

    if (this.isEditMode && this.productId) {
      // ✅ Update product
      this.productService.update(this.productId, formData).subscribe({
        next: () => {
          this.successMsg = "Product updated successfully!";
          this.loading = false;
          setTimeout(() => this.router.navigate(["/management/product-management"]));
        },
        error: () => {
          this.errorMsg = "Failed to update product";
          this.loading = false;
        },
      });
    } else {
      this.productService.create(formData).subscribe({
        next: () => {
          this.successMsg = "Product created successfully!";
          this.loading = false;
          this.form.reset();
          this.imagePreview = null;
          setTimeout(() => this.router.navigate(["/management/product-management"]));
        },
        error: () => {
          this.errorMsg = "Failed to create product";
          this.loading = false;
        },
      });
    }
  }

  resetMessages() {
    this.successMsg = "";
    this.errorMsg = "";
  }

  loadProduct(id: number) {
    this.productService.getById(id).subscribe({
      next: (res: any) => {
        const product = res.data || res;
        this.form.patchValue({
          name: product.name,
          price: product.price,
          categoryId: product.categoryId,
        });
        if (product.image) {
          this.imagePreview = `http://localhost:8080/uploads/${product.image}`;
        }
      },
      error: () => (this.errorMsg = "Failed to load product data"),
    });
  }
}
