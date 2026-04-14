import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorCreatePost } from './author-create-post';

describe('AuthorCreatePost', () => {
  let component: AuthorCreatePost;
  let fixture: ComponentFixture<AuthorCreatePost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthorCreatePost],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthorCreatePost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
