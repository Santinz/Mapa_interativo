document.addEventListener('DOMContentLoaded', () => {
  const map = L.map('map').setView([-5.5, -45.5], 6); // Centro aproximado do Maranhão

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const pinForm = document.getElementById('pin-form');
  const pinImage = document.getElementById('pin-image');
  const addPinBtn = document.getElementById('add-pin-btn');
  const cancelPinBtn = document.getElementById('cancel-pin-btn');

  const exportPinsBtn = document.getElementById('export-pins-btn');
  const importPinsBtn = document.getElementById('import-pins-btn');
  const importPinsFile = document.getElementById('import-pins-file');

  let currentLatLng = null;
  let pins = [];

  // Função para criar marcador e configurar evento para mostrar modal lateral
  function createMarker(pin) {
    // Usar ícone padrão do Leaflet com tamanho fixo para evitar escala no zoom
    const defaultIconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png';

    const customIcon = L.icon({
      iconUrl: defaultIconUrl,
      iconSize: [25, 41], // tamanho fixo padrão do ícone Leaflet
      iconAnchor: [12, 41], // ponto do ícone que corresponde à posição do marcador
      popupAnchor: [1, -34],
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      shadowSize: [41, 41]
    });

    const marker = L.marker(pin.latlng, { icon: customIcon }).addTo(map);

    // Evento para abrir modal lateral com detalhes do pin
    marker.on('click', () => {
      const modal = document.getElementById('pin-details-modal');
      const contentDiv = document.getElementById('pin-details-content');

      let html = `<p><strong>Nome Local:</strong> ${pin.name || ''}</p>`;
      html += `<p><strong>Tipo de Economia Azul:</strong> ${pin.blueEconomy || ''}</p>`;
      html += `<p><strong>Descrição:</strong> ${pin.description || ''}</p>`;
      if (pin.image) {
        html += `<img src="${pin.image}" alt="Imagem do pin" style="max-width:100%; max-height:200px;" />`;
      }

      contentDiv.innerHTML = html;
      modal.style.display = 'block';
    });
  }

  // Carregar pins salvos (se houver)
  function loadPins(pinsData) {
    pins = pinsData || [];
    pins.forEach(pin => {
      createMarker(pin);
    });
  }

  // Mostrar formulário ao clicar no mapa
  map.on('click', (e) => {
    currentLatLng = e.latlng;
    pinForm.style.display = 'block';
  });

  // Adicionar pin ao mapa
  addPinBtn.addEventListener('click', () => {
    if (!currentLatLng) return;

    const name = document.getElementById('pin-name').value.trim();
    const blueEconomy = document.getElementById('pin-blue-economy').value.trim();
    const description = document.getElementById('pin-description').value.trim();
    const fileInput = pinImage;
    const file = fileInput.files[0];

    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const imageData = e.target.result;
        const pin = {
          latlng: currentLatLng,
          name: name,
          blueEconomy: blueEconomy,
          description: description,
          image: imageData
        };
        pins.push(pin);
        createMarker(pin);
        pinForm.style.display = 'none';
        currentLatLng = null;
      };
      reader.readAsDataURL(file);
    } else {
      const pin = {
        latlng: currentLatLng,
        name: name,
        blueEconomy: blueEconomy,
        description: description,
        image: null
      };
      pins.push(pin);
      createMarker(pin);
      pinForm.style.display = 'none';
      currentLatLng = null;
    }
  });

  // Fechar modal lateral
  const closeModalBtn = document.getElementById('close-pin-details');
  closeModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('pin-details-modal');
    modal.style.display = 'none';
  });

  // Cancelar adição de pin
  cancelPinBtn.addEventListener('click', () => {
    pinForm.style.display = 'none';
    currentLatLng = null;
  });

  // Exportar pins para arquivo JSON
  exportPinsBtn.addEventListener('click', () => {
    const dataStr = JSON.stringify(pins, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pins.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Importar pins de arquivo JSON
  importPinsBtn.addEventListener('click', () => {
    importPinsFile.click();
  });

  importPinsFile.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const importedPins = JSON.parse(e.target.result);
        // Limpar marcadores antigos
        map.eachLayer(layer => {
          if (layer instanceof L.Marker) {
            map.removeLayer(layer);
          }
        });
        loadPins(importedPins);
      } catch (err) {
        alert('Erro ao importar arquivo JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
    importPinsFile.value = '';
  });

  // Inicializar pins vazios ao carregar a página
  loadPins([]);
});

