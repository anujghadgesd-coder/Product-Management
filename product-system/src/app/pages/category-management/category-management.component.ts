import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoryService, Category } from '../../services/category.service';

@Component({
  selector: 'app-category-management',
  templateUrl: './category-management.component.html',
  styleUrls: ['./category-management.component.css'],
})
export class CategoryManagementComponent implements OnInit {
  categories: Category[] = [];
  form: FormGroup;
  editingId: number | null = null;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private categoryService: CategoryService) {
    this.form = this.fb.group({
      name: ['', Validators.required],
    });
  }

  loadCategories() {
    this.loading = true;
    this.categoryService.getAll().subscribe({
      next: (res : any) => {
        this.categories = res.data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load categories.';
      },
    });
  }

  submitForm() {
    if (this.form.invalid) return;
    const data = this.form.value as Category;

    if (this.editingId) {
      // update existing
      this.categoryService.update(this.editingId, data).subscribe({
        next: () => {
          this.loadCategories();
          this.cancelEdit();
        },
        error: () => (this.error = 'Update failed.'),
      });
    } else {
      // create new
      this.categoryService.create(data).subscribe({
        next: () => {
          this.loadCategories();
          this.form.reset();
        },
        error: () => (this.error = 'Create failed.'),
      });
    }
  }

  editCategory(cat: Category) {
    this.editingId = cat.id;
    this.form.patchValue({ name: cat.name });
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset();
  }

  deleteCategory(id: number) {
    if (!confirm('Delete this category?')) return;
    this.categoryService.delete(id).subscribe({
      next: () => this.loadCategories(),
      error: () => (this.error = 'Delete failed.'),
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }
}
