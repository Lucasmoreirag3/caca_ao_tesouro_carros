/**
 * Módulo de Geolocalização (SeaWeb Radar & GPS da Rota 66)
 * Atende ao Conteúdo Formativo do SENAI: "Geolocalização"
 * Integra navigator.geolocation e calcula distâncias reais usando a fórmula de Haversine.
 */

// Coordenadas reais de Radiator Springs (baseada em Peach Springs, Rota 66, Arizona)
export const RADIATOR_SPRINGS_COORDS = {
  lat: 35.5327,
  lng: -113.4326,
  name: "Radiator Springs (Peach Springs, Arizona - Rota 66)"
};

class GeolocationManager {
  constructor() {
    this.userCoords = null;
    this.simulatedCoords = { ...RADIATOR_SPRINGS_COORDS };
    this.isWatching = false;
    this.watchId = null;
    this.statusMessage = "GPS em espera";
    this.hasPermission = false;
  }

  // Obter localização real do usuário
  async requestUserLocation() {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        this.statusMessage = "Geolocalização não suportada neste navegador.";
        resolve({ success: false, message: this.statusMessage });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: Math.round(position.coords.accuracy)
          };
          this.hasPermission = true;
          this.statusMessage = "Sinal GPS SeaWeb conectado com sucesso!";
          resolve({
            success: true,
            coords: this.userCoords,
            distanceToRadiatorKm: this.calculateDistanceKm(
              this.userCoords.lat,
              this.userCoords.lng,
              RADIATOR_SPRINGS_COORDS.lat,
              RADIATOR_SPRINGS_COORDS.lng
            )
          });
        },
        (error) => {
          let errText = "Acesso à localização negado.";
          if (error.code === error.TIMEOUT) errText = "Tempo limite de resposta do GPS excedido.";
          else if (error.code === error.POSITION_UNAVAILABLE) errText = "Sinal de satélite GPS indisponível.";
          this.statusMessage = errText;
          resolve({ success: false, message: errText });
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    });
  }

  // Fórmula de Haversine para cálculo de distância em km
  calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  // Retorna coordenadas ativas (reais ou simuladas de Radiator Springs)
  getActiveCoordinates() {
    if (this.userCoords) {
      return {
        isReal: true,
        lat: this.userCoords.lat.toFixed(4),
        lng: this.userCoords.lng.toFixed(4),
        accuracy: `${this.userCoords.accuracy}m`,
        distanceTo66: `${this.calculateDistanceKm(this.userCoords.lat, this.userCoords.lng, RADIATOR_SPRINGS_COORDS.lat, RADIATOR_SPRINGS_COORDS.lng)} km`
      };
    }
    return {
      isReal: false,
      lat: RADIATOR_SPRINGS_COORDS.lat.toFixed(4),
      lng: RADIATOR_SPRINGS_COORDS.lng.toFixed(4),
      accuracy: "Simulado Rota 66",
      distanceTo66: "0 km (Você está no coração de Radiator Springs!)"
    };
  }
}

export const geoManager = new GeolocationManager();
