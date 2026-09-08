import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { AuthService } from './auth.service';
import { LoginRequest } from '../../features/auth/models/login-request.model';
import { LoginResponse } from '../../features/auth/models/login-response.model';

describe('AuthService', () => {

  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        AuthService
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1 : connexion réussie
  it('should login successfully', () => {

    const request: LoginRequest = {
      email: 'test@test.com',
      password: 'Password123!'
    };

    const response: LoginResponse = {
      token: 'access-token',
      refreshToken: 'refresh-token',
      role: 'Client',
      userId: '1',
      fullName: 'Test User',
      email: 'test@test.com',
      expiration: '2026-12-31T23:59:59'
    };

    service.login(request).subscribe(result => {
      expect(result).toEqual(response);
    });

    const req = httpMock.expectOne(
      `${service['apiUrl']}/login`
    );

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(response);
  });

  // Test 2 : connexion échouée
  it('should handle login error', () => {

    const request: LoginRequest = {
      email: 'wrong@test.com',
      password: 'WrongPassword'
    };

    const errorResponse = {
      status: 401,
      statusText: 'Unauthorized'
    };

    service.login(request).subscribe({
      next: () => {
        fail('The login request should have failed');
      },
      error: (error) => {
        expect(error.status).toBe(401);
      }
    });

    const req = httpMock.expectOne(
      `${service['apiUrl']}/login`
    );

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(null, errorResponse);
  });

});

