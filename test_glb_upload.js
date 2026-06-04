import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const base = 'http://localhost:5000';
const creds = { email: 'owner@demo.com', password: 'password123' };

const run = async () => {
  const loginRes = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(creds),
  });
  const loginJson = await loginRes.json().catch(() => null);
  console.log('login', loginRes.status, loginJson);
  if (!loginRes.ok) return;
  const token = loginJson.token;
  const filePath = path.resolve(__dirname, 'temp_test_model.glb');
  if (!fs.existsSync(filePath)) {
    const modelRes = await fetch('https://modelviewer.dev/shared-assets/models/Astronaut.glb');
    const buffer = await modelRes.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(buffer));
  }
  console.log('GLB size', fs.statSync(filePath).size);
  const form = new FormData();
  form.append('model', fs.createReadStream(filePath), 'Astronaut.glb');
  const uploadRes = await fetch(`${base}/api/upload/model`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const uploadJson = await uploadRes.json().catch(() => null);
  console.log('upload', uploadRes.status, uploadJson);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
