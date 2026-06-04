import os, requests
base = 'http://localhost:5000'
health = requests.get(base + '/api/health')
print('health', health.status_code, health.json())
creds = {'email':'owner@demo.com','password':'password123'}
login = requests.post(base + '/api/auth/login', json=creds)
print('login', login.status_code, login.json())
if login.status_code != 200:
    raise SystemExit('Login failed')
token = login.json()['token']
headers = {'Authorization': f'Bearer {token}'}
rest_id = '6a20927e806d0571eb41d226'
items = requests.get(base + f'/api/menu/{rest_id}').json()['items']
print('menu count', len(items))
for i,item in enumerate(items):
    print(i, item['_id'], item['name'], 'image=', bool(item.get('image')), 'model3D=', bool(item.get('model3D')))
filepath = 'temp_test_model.glb'
if not os.path.exists(filepath):
    r = requests.get('https://modelviewer.dev/shared-assets/models/Astronaut.glb', stream=True)
    r.raise_for_status()
    with open(filepath, 'wb') as f: f.write(r.content)
print('downloaded glb', os.path.getsize(filepath), 'bytes')
with open(filepath, 'rb') as f:
    files = {'model': ('Astronaut.glb', f, 'model/gltf-binary')}
    upload = requests.post(base + '/api/upload/model', headers=headers, files=files)
print('upload', upload.status_code, upload.json())
if upload.status_code == 200:
    url = upload.json().get('url')
    item_id = items[0]['_id']
    update = requests.put(base + f'/api/menu/{item_id}', json={'model3D': url}, headers=headers)
    print('update', update.status_code, update.json())
    item = requests.get(base + f'/api/menu/item/{item_id}').json()['item']
    print('final item model3D:', item.get('model3D'), 'has3DModel:', item.get('has3DModel'))
