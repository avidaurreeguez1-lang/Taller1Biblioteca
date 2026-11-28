// Configuracion de PRODUCCION.
//
// angular.json sustituye environment.ts por este archivo cuando se compila
// con `ng build` / `ng build --configuration production` (fileReplacements).
// Antes de desplegar, cambia apiUrl por la URL publica del backend,
// por ejemplo: 'https://biblioteca.mi-dominio.edu/api'.
export const environment = {
  production: true,
  apiUrl: 'http://localhost:8080'
};
