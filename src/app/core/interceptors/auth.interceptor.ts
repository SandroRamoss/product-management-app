import { HttpInterceptorFn, HttpRequest, HttpEvent, HttpHandlerFn } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const authInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);  // Asegúrate de inyectar el servicio

  const token = authService.getToken();
  // console.log('Interceptor: Token:', token);  // Verifica que el token sea válido

  if (token) {
    const clonedRequest = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
    // console.log('Solicitud clonada con token:', clonedRequest);
    return next(clonedRequest);
  } else {

    return next(request);
  }
};
