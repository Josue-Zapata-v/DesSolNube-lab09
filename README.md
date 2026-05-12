# Laboratorio 09 - Gestión Segura de Imágenes con Amazon S3

Repositorio oficial del laboratorio del curso **Desarrollo de Soluciones en la Nube**.

**Alumno:** Josué Zapata
**Tecnologías usadas:** Node.js, Express, Amazon S3, AWS IAM, Presigned URLs, HTML, CSS, JavaScript.

Repositorio: [DesSolNube-lab09](https://github.com/Josue-Zapata-v/DesSolNube-lab09?utm_source=chatgpt.com)

---

# 📌 Objetivo del laboratorio

Diseñar e implementar una aplicación web segura para la gestión de imágenes en la nube utilizando Amazon S3 como almacenamiento privado.

La solución permite:

* Subir imágenes directamente desde el navegador a S3.
* Listar imágenes almacenadas.
* Visualizar imágenes privadas mediante URLs temporales.
* Eliminar imágenes.
* Mantener credenciales AWS protegidas (nunca expuestas al frontend).

---

# 🏗 Arquitectura implementada

```text
Frontend (HTML/CSS/JS)
        |
        | POST /api/upload-url
        v
Backend Node.js (Express)
        |
        | Genera Presigned URL
        v
Amazon S3 (Bucket privado)

Luego:

Frontend ---- PUT directo ----> Amazon S3
```

---

# 🔐 Seguridad aplicada

## Bucket privado

Se mantuvo activado:

* Block all public access

## IAM mínimo privilegio

Usuario creado:

```text
app-imagenes-user
```

Permisos únicamente para:

* Listar bucket
* Subir objetos
* Descargar objetos
* Eliminar objetos

## HTTPS obligatorio

Bucket Policy configurada para negar conexiones inseguras:

```json
aws:SecureTransport = false
```

## Cifrado en reposo

Se activó:

```text
SSE-S3 (AES-256)
```

---

# 🪣 Bucket utilizado

```text
lab-imagenes-zapata-11052026
```

Región:

```text
us-east-1
(N. Virginia)
```

---

# ⚙ Tecnologías utilizadas

## Backend

* Node.js 18+
* Express
* dotenv
* cors
* AWS SDK v3

## Frontend

* HTML5
* CSS3
* JavaScript Vanilla

## Cloud

* Amazon S3
* AWS IAM

---

# 📂 Estructura del proyecto

```text
lab-s3-app/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── .gitignore
│
└── frontend/
    ├── index.html
    ├── styles.css
    └── app.js
```
---
Para ejecutar este proyecto se requiere reemplazar las variables .env
por un bucket S3 y credenciales propias de AWS.
---

# 🚀 Instalación del proyecto

## 1. Clonar repositorio

```bash
git clone https://github.com/Josue-Zapata-v/DesSolNube-lab09.git
cd DesSolNube-lab09
```

---

## 2. Instalar dependencias backend

```bash
cd backend
npm install
```

---

## 3. Crear archivo .env

```env
AWS_REGION=us-east-1
S3_BUCKET=lab-imagenes-zapata-11052026
AWS_ACCESS_KEY_ID=TU_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=TU_SECRET_KEY
PORT=3000
```

---

## 4. Ejecutar backend

```bash
node server.js
```

Resultado esperado:

```text
Servidor activo en puerto 3000
```

---

## 5. Ejecutar frontend

Abrir carpeta `frontend/`

Usar extensión Live Server en Visual Studio Code.

Ejemplo:

```text
http://127.0.0.1:5500/frontend/
```

---

# 📌 Funcionalidades implementadas

## Subir imagen

* JPG
* PNG
* WEBP
* máximo 5 MB

## Listar imágenes

Se muestran imágenes almacenadas en S3 usando URLs prefirmadas.

## Eliminar imágenes

Botón eliminar por cada imagen.

## Visualización segura

Cada imagen usa URL temporal de 15 minutos.

---

# 🧪 Pruebas realizadas

## ✅ 1. Subida correcta de imagen JPG

Resultado:

* imagen subida correctamente
* visible en galería
* almacenada en S3

---

## ✅ 2. Bloqueo de archivos no permitidos

Pruebas:

```text
.pdf
.exe
```

Resultado:

```text
Tipo no permitido
```

---

## ✅ 3. Bloqueo por tamaño mayor a 5 MB

Resultado esperado:

```text
Archivo demasiado grande
```

---

## ✅ 4. Expiración de URL temporal

Después de 16 minutos:

```xml
<Code>AccessDenied</Code>
<Message>Request has expired</Message>
```

---

## ✅ 5. Verificación de seguridad frontend

Se inspeccionó código fuente del navegador.

Resultado:

* No existen credenciales AWS visibles.

---

## ✅ 6. Archivo sube directo a S3

En pestaña Network se comprobó:

```text
POST /api/upload-url
PUT https://bucket.s3.amazonaws.com/...
```

Conclusión:

El archivo no pasa por backend.

---

# 📌 Endpoints API

## POST /api/upload-url

Genera URL temporal de carga.

## GET /api/images

Lista imágenes con URL temporal.

## DELETE /api/images/:key

Elimina imagen seleccionada.

---

# 🔐 Buenas prácticas aplicadas

* Bucket privado
* URLs temporales
* IAM mínimo privilegio
* Validación frontend y backend
* Nombres sanitizados
* HTTPS obligatorio
* Cifrado AES-256
* Sin credenciales en frontend

---

# 💡 Mejoras futuras

* Login de usuarios
* Miniaturas automáticas con Lambda
* Rate limiting
* Antivirus de archivos
* CloudFront CDN
* Responsive design avanzado

---

# 🧹 Limpieza recomendada al finalizar laboratorio

Para evitar costos:

1. Vaciar bucket S3.
2. Eliminar bucket.
3. Desactivar usuario IAM.
4. Eliminar Access Keys.
5. Rotar credenciales.
6. Verificar recursos activos.

---

# 👨‍💻 Autor

Josué Zapata

Curso: Desarrollo de Soluciones en la Nube
Laboratorio 09 - Amazon S3
