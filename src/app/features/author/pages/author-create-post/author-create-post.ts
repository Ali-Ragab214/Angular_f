import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BlogService } from '../../../../features/blog/services/blog.service';
import { sanitizeApiMessage } from '../../../../core/http/api-error.util';

@Component({
  selector: 'app-author-create-post',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './author-create-post.html',
  styleUrl: './author-create-post.css',
})
export class AuthorCreatePost implements OnDestroy {
  private fb = inject(FormBuilder);
  private blog = inject(BlogService);
  private router = inject(Router);

  readonly form = this.fb.group({
    title: ['', Validators.required],
    content: ['', Validators.required],
    tags: [''],
  });

  selectedImage: File | null = null;
  imagePreviewUrl: string | null = null;

  isSubmitting = false;
  serverError = '';
  successMessage = '';

  onImageSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.revokePreview();
    this.selectedImage = file;
    if (file) {
      this.imagePreviewUrl = URL.createObjectURL(file);
    }
  }

  clearImage(input: HTMLInputElement): void {
    input.value = '';
    this.revokePreview();
    this.selectedImage = null;
  }

  private revokePreview(): void {
    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
      this.imagePreviewUrl = null;
    }
  }

  private parseTags(raw: string): string[] {
    return raw
      .split(/[,#\n]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }

  private buildFormData(published: boolean): FormData {
    const { title, content, tags } = this.form.getRawValue();
    const fd = new FormData();
    fd.append('title', title?.trim() ?? '');
    fd.append('content', content ?? '');
    fd.append('published', published ? 'true' : 'false');
    for (const tag of this.parseTags(tags ?? '')) {
      fd.append('tags', tag);
    }
    if (this.selectedImage) {
      fd.append('image', this.selectedImage, this.selectedImage.name);
    }
    return fd;
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  submit(published: boolean): void {
    this.serverError = '';
    this.successMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = this.buildFormData(published);

    this.blog.createPost(formData).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.successMessage = res.message?.trim() || 'Post created.';
        const slug = res.post?.slug;
        if (slug) {
          void this.router.navigate(['/post', slug]);
        }
      },
      error: (err: unknown) => {
        this.isSubmitting = false;
        let raw: unknown;
        if (err instanceof HttpErrorResponse) {
          raw = err.error?.['message'] ?? err.error?.['error'] ?? err.message;
        } else if (err instanceof Error) {
          raw = err.message;
        } else {
          raw = err;
        }
        this.serverError = sanitizeApiMessage(typeof raw === 'string' ? raw : String(raw));
      },
    });
  }
}
