import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorEditPost } from './author-edit-post';

describe('AuthorEditPost', () => {
  let component: AuthorEditPost;
  let fixture: ComponentFixture<AuthorEditPost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthorEditPost],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthorEditPost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
