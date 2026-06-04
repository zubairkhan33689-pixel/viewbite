import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const base = 'http://localhost:5000';
const creds = { email: 'owner@demo.com', password: 'password123' };
const restId = '6a20927e806d0571eb41d226';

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
  const fileBytes = fs.readFileSync(filePath);
  console.log('GLB size', fileBytes.length);
  const form = new FormData();
  form.append('model', new Blob([fileBytes], { type: 'model/gltf-binary' }), 'Astronaut.glb');
  const uploadRes = await fetch(`${base}/api/upload/model`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const uploadJson = await uploadRes.json().catch(() => null);
  console.log('upload', uploadRes.status, uploadJson);
  if (!uploadRes.ok || !uploadJson?.url) return;

  const myRestRes = await fetch(`${base}/api/restaurants/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const myRestJson = await myRestRes.json().catch(() => null);
  console.log('my restaurant', myRestRes.status, myRestJson?.restaurant?._id);
  if (!myRestRes.ok || !myRestJson?.restaurant?._id) {
    console.log('Failed to fetch owner restaurant.');
    return;
  }

  const restaurantId = myRestJson.restaurant._id;
  const itemsRes = await fetch(`${base}/api/menu/${restaurantId}`);
  const itemsJson = await itemsRes.json();
  let firstItem = itemsJson.items?.[0];

  if (!firstItem) {
    console.log('No menu items found for restaurant', restaurantId, '- creating a new one');
    const createRes = await fetch(`${base}/api/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'Test AR Dish', price: 9.99, description: 'Automated test item', isAvailable: true }),
    });
    const createJson = await createRes.json().catch(() => null);
    console.log('create item', createRes.status, createJson);
    if (!createRes.ok || !createJson?.item?._id) return;
    firstItem = createJson.item;
  }

  console.log('updating item', firstItem._id, 'restaurant', firstItem.restaurant);
  const updateRes = await fetch(`${base}/api/menu/${firstItem._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ model3D: uploadJson.url }),
  });
  const updateJson = await updateRes.json().catch(() => null);
  console.log('update', updateRes.status, updateJson);

  const finalRes = await fetch(`${base}/api/menu/item/${firstItem._id}`);
  const finalJson = await finalRes.json().catch(() => null);
  console.log('final item', finalRes.status, finalJson?.item ? { model3D: finalJson.item.model3D, has3DModel: finalJson.item.has3DModel } : finalJson);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
