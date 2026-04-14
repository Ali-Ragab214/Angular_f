import { TestBed } from '@angular/core/testing';

import { AuthorPosts } from './author-posts';

describe('AuthorPosts', () => {
  let service: AuthorPosts;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthorPosts);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
