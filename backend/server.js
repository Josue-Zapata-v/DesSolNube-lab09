require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command
} = require('@aws-sdk/client-s3');

const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const app = express();
app.use(cors());
app.use(express.json());

const s3 = new S3Client({
  region: process.env.AWS_REGION
});

const BUCKET = process.env.S3_BUCKET;

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;

app.get('/', (req, res) => {
  res.send('API funcionando');
});

/* SUBIR */
app.post('/api/upload-url', async (req, res) => {
  try {
    const { filename, contentType, sizeBytes } = req.body;

    if (!ALLOWED_TYPES.includes(contentType)) {
      return res.status(400).json({ error: 'Tipo no permitido' });
    }

    if (sizeBytes > MAX_SIZE_MB * 1024 * 1024) {
      return res.status(400).json({ error: 'Archivo supera 5MB' });
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');

    const key = `originales/${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}`;

    const cmd = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
      ServerSideEncryption: 'AES256'
    });

    const uploadUrl = await getSignedUrl(s3, cmd, {
      expiresIn: 300
    });

    res.json({ uploadUrl, key });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error interno' });
  }
});

/* LISTAR */
app.get('/api/images', async (req, res) => {
  try {
    const data = await s3.send(new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: 'originales/'
    }));

    const items = await Promise.all(
      (data.Contents || [])
        .filter(obj => obj.Key !== 'originales/' && obj.Size > 0)
        .map(async obj => {

        const url = await getSignedUrl(
          s3,
          new GetObjectCommand({
            Bucket: BUCKET,
            Key: obj.Key
          }),
          { expiresIn: 900 }
        );

        return {
          key: obj.Key,
          size: obj.Size,
          lastModified: obj.LastModified,
          url
        };
      })
    );

    res.json(items);

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error al listar' });
  }
});

/* ELIMINAR */
app.delete('/api/images/:key', async (req, res) => {
  try {
    const key = decodeURIComponent(req.params.key);

    await s3.send(new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key
    }));

    res.json({ deleted: true });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Servidor activo en puerto ${process.env.PORT}`);
});