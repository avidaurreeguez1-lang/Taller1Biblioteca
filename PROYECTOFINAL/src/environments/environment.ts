// Configuracion de DESARROLLO (valor por defecto; se usa con `ng serve`
// y con `ng build --configuration development`).
//
// Para apuntar a otro backend cambia SOLO apiUrl aqui (o en
// environment.prod.ts para el build de produccion). No hay mas URLs
// de la API escritas a mano en los servicios.
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
