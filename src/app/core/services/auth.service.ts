import { Injectable } from '@angular/core';
import { environment } from '../../environments/environments';
import { BehaviorSubject, catchError, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly baseUrl: string = environment.baseUrl;
  private LOGIN_URL = `${this.baseUrl}/auth/login`;
  private tokenKey = 'authToken';

  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private httpClient: HttpClient, private router: Router) { }

  // Iniciar sesión
  login(username: string, password: string): Observable<any> {
    // Mostrar loading antes de iniciar la petición
    Swal.fire({
      title: 'Iniciando sesión...',
      text: 'Por favor, espera un momento',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
      timer: 30000,
      timerProgressBar: true
    });

    // Cambio clave aquí: enviar nombreUsuario en lugar de username
    return this.httpClient.post<any>(this.LOGIN_URL, {
      nombreUsuario: username,
      password
    }, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      tap((response) => {
        if (response.accessToken) {
          this.setToken(response.accessToken);
          const decodedToken = this.decodeToken(response.accessToken);
          this.currentUserSubject.next(decodedToken);
          Swal.close();
          Swal.fire({
            icon: 'success',
            title: '¡Inicio de sesión exitoso!',
            text: `¡Bienvenido, ${this.getUsername()}!`,
            showConfirmButton: false,
            timer: 3000
          });

          // Redirigir después de un pequeño retraso
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1500);
        }
      }),
      catchError((error) => {
        Swal.close();
        console.error('Error en el inicio de sesión:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error en el inicio de sesión',
          text: 'Verifica tus credenciales.',
          showConfirmButton: true
        });
        throw error;
      })
    );
  }

  // Guardar token en localStorage
  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  // Obtener token
  public getToken(): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    } else {
      return localStorage.getItem(this.tokenKey);
    }
  }

  // Obtener información del usuario desde el token
  private decodeToken(token: string): any {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch (error) {
      console.error('Error al decodificar el token:', error);
      return null;
    }
  }

  getUsername(): string {
    const token = this.getToken();
    if (!token) return '';
    const decodedToken = this.decodeToken(token);
    return decodedToken?.sub || '';
  }

  getRoles(): string[] {
    const token = this.getToken();
    if (!token) return [];
    const decodedToken = this.decodeToken(token);
    return decodedToken?.roles || [];
  }

  getUserId(): number | null {
    const token = this.getToken();
    if (!token) return null;
    const decodedToken = this.decodeToken(token);
    return decodedToken?.id || null;
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const decodedToken = this.decodeToken(token);
    const exp = decodedToken?.exp * 1000;
    return exp ? exp > Date.now() : false;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }
}
