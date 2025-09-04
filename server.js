const express = require('express');
const axios = require('axios');
const app = express();
const port = 3000;

// Função para buscar dados do OpenMeteo
async function getWeather(city) {
  const baseUrl = 'https://api.open-meteo.com/v1/forecast';
  const params = {
    latitude: city.latitude,
    longitude: city.longitude,
    current_weather: true,
    daily: 'temperature_2m_max,temperature_2m_min,wind_speed_10m_max'
  };
  
  try {
    const response = await axios.get(baseUrl, { params });
    return response.data;
  } catch (error) {
    console.error('Erro ao obter dados:', error);
    return null;
  }
}

// Mapeamento das cidades com suas coordenadas
const cities = {
  saoPaulo: { name: 'São Paulo', latitude: -23.5505, longitude: -46.6333 },
  damasco: { name: 'Damasco', latitude: 33.5128, longitude: 36.2765 },
  dhaka: { name: 'Dhaka', latitude: 23.8103, longitude: 90.4125 }
};

// Rota para exibir o clima das cidades
app.get('/', async (req, res) => {
  let weatherData = {};

  // Busca os dados de clima para todas as cidades
  for (let cityKey in cities) {
    const city = cities[cityKey];
    const data = await getWeather(city);
    if (data) {
      weatherData[city.name] = data;
    }
  }

  // Geração do HTML com os dados
  let htmlContent = `
    <html>
      <head>
        <title>Clima das Cidades</title>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f4f4f9; color: #333; }
          h1 { text-align: center; color: #3498db; }
          .container { display: flex; justify-content: space-around; flex-wrap: wrap; }
          .city { background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); width: 250px; padding: 20px; margin: 10px; }
          .city h2 { text-align: center; color: #2ecc71; }
          .info { margin-bottom: 10px; }
        </style>
      </head>
      <body>
        <h1>Informações de Clima</h1>
        <div class="container">
  `;

  // Adicionando os dados das cidades no HTML
  for (let cityName in weatherData) {
    const cityWeather = weatherData[cityName].current_weather;
    const daily = weatherData[cityName].daily;

    htmlContent += `
      <div class="city">
        <h2>${cityName}</h2>
        <div class="info"><strong>Temperatura Atual:</strong> ${cityWeather.temperature}°C</div>
        <div class="info"><strong>Temperatura Mínima:</strong> ${daily.temperature_2m_min[0]}°C</div>
        <div class="info"><strong>Temperatura Máxima:</strong> ${daily.temperature_2m_max[0]}°C</div>
        <div class="info"><strong>Vento Máximo:</strong> ${daily.wind_speed_10m_max[0]} km/h</div>
      </div>
    `;
  }

  htmlContent += `
        </div>
      </body>
    </html>
  `;

  // Enviando a resposta HTML
  res.send(htmlContent);
});

// Iniciar o servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
