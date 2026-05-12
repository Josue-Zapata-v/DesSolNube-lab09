const API = 'http://localhost:3000';

const MAX_SIZE_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const fileInput = document.getElementById('file');
const uploadBtn = document.getElementById('uploadBtn');
const statusText = document.getElementById('status');
const gallery = document.getElementById('gallery');

/* SUBIR */
uploadBtn.addEventListener('click', async () => {
  const file = fileInput.files[0];

  if (!file) {
    alert('Selecciona una imagen');
    return;
  }

  if (!ALLOWED.includes(file.type)) {
    alert('Tipo no permitido');
    return;
  }

  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    alert('Archivo supera 5 MB');
    return;
  }

  try {
    statusText.textContent = 'Generando URL segura...';

    const res = await fetch(`${API}/api/upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        sizeBytes: file.size
      })
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    statusText.textContent = 'Subiendo a Amazon S3...';

    await fetch(data.uploadUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': file.type,
            'x-amz-server-side-encryption': 'AES256'
        },
        body: file
    });

    statusText.textContent = '✅ Imagen subida correctamente';

    fileInput.value = '';
    loadGallery();

  } catch (error) {
    console.log(error);
    statusText.textContent = '❌ Error al subir';
  }
});

/* LISTAR */
async function loadGallery() {
  try {
    const res = await fetch(`${API}/api/images`);
    const items = await res.json();

    gallery.innerHTML = '';

    if (items.length === 0) {
      gallery.innerHTML = '<p>No hay imágenes.</p>';
      return;
    }

    items.forEach(item => {
      gallery.innerHTML += `
        <div class="card">
          <img src="${item.url}" alt="">
          <div class="card-body">
            <small>${item.key}</small>
            <button class="delete-btn"
              onclick="deleteImage('${encodeURIComponent(item.key)}')">
              Eliminar
            </button>
          </div>
        </div>
      `;
    });

  } catch (error) {
    console.log(error);
  }
}

/* ELIMINAR */
async function deleteImage(key) {
  const ok = confirm('¿Eliminar imagen?');

  if (!ok) return;

  await fetch(`${API}/api/images/${key}`, {
    method: 'DELETE'
  });

  loadGallery();
}

loadGallery();