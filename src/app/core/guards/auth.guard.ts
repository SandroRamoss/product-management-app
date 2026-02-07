import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

export const AuthGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService); // 1. Inyección del servicio de autenticación
  const router = inject(Router); // 2. Inyección del enrutador para la navegación

  // Verificar si el usuario está autenticado
  if (!authService.isAuthenticated()) { // 3
    // console.warn('El usuario no está autenticado. Redirigiendo a /login');
    router.navigate(['/login']); // 5. Redirigir al login
    return false; //  Bloquear acceso a la ruta
  }

  // Verificar si la ruta requiere roles específicos
  const requiredRoles = route.data?.['roles'] as string[]; // 7
  // console.log('Roles requeridos para esta ruta:', requiredRoles); // 8. Mostrar roles requeridos en consola

  // Si se requieren roles y el usuario no tiene los necesarios, redirigir
  if (requiredRoles && !requiredRoles.some(role => authService.hasRole(role))) { // 9
    console.warn('El usuario no tiene los roles requeridos:', requiredRoles); // 10
    router.navigate(['/dashboard']); // 11. Redirigir al dashboard
    return false; // 12. Bloquear acceso a la ruta
  }

  // Si todo es válido, permitir el acceso
  return true; // 13
};
