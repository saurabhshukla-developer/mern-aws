import express from "express";
import cors from 'cors';

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from 'uuid';
import { connectToDatabase } from './db';
import { Product } from './product-model';

const app = express();
const PORT = 3200;
app.use(cors());
app.use(express.json());

await connectToDatabase();

const client = new S3Client({ 
    region: 'ap-south-1', 
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
 });

const createPresignedUrlWithClient = ({ bucket, key }) => {
    const command = new PutObjectCommand({ Bucket: bucket, Key: key });
    return getSignedUrl(client, command, { expiresIn: 3600 });
};

app.post('/api/get-presigned-url', async (req, res) => {
  const { mimeType } = req.body;
  const fileName = `${uuidv4()}.${mimeType}`;
  const url = await createPresignedUrlWithClient({ 
    bucket : process.env.AWS_BUCKET_NAME,
    key : fileName });
  res.json({ 
    presignedUrl: url,
    fileName: fileName });
});

app.post('/api/products', async (req, res) => {
  const { name, description, price, image } = req.body;
  if(!name || !description || !price || !image) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const product = await Product.create({ name, description, price, image });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.get('/api/products', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});