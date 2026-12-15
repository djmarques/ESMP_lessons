"""Turn the Human Reference Atlas «Skin, Male» reference organ into a small mesh for the lesson site.

   Source: https://cdn.humanatlas.io/digital-objects/ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb
   Segmented from the Visible Human Male. Licence: Creative Commons Attribution 4.0.

   Usage: python3 -I corpo_build.py <input.glb> <output.js> [triangles]
   Writes a plain script that sets window.CORPO_MALHA, so the page also works from a local file
   (fetch() does not, from file://).
"""
import base64, json, struct, sys
import numpy as np
import fast_simplification

src, out = sys.argv[1], sys.argv[2]
alvo = int(sys.argv[3]) if len(sys.argv) > 3 else 12000

raw = open(src, 'rb').read()
assert struct.unpack('<I', raw[:4])[0] == 0x46546C67, 'not a GLB'
off, chunks = 12, []
while off < len(raw):
    clen, ctype = struct.unpack('<II', raw[off:off + 8])
    chunks.append((ctype, off + 8, clen)); off += 8 + clen
gltf = json.loads(raw[chunks[0][1]:chunks[0][1] + chunks[0][2]])
BIN = raw[chunks[1][1]:chunks[1][1] + chunks[1][2]]

DT = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(i):
    acc = gltf['accessors'][i]
    bv = gltf['bufferViews'][acc['bufferView']]
    start = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    n, nc = acc['count'], NC[acc['type']]
    a = np.frombuffer(BIN, dtype=np.dtype('<' + DT[acc['componentType']]), count=n * nc, offset=start)
    return a.reshape(n, nc) if nc > 1 else a

prim = gltf['meshes'][0]['primitives'][0]
pos = read(prim['attributes']['POSITION']).astype(np.float64)
idx = read(prim['indices']).astype(np.int64).reshape(-1, 3)
print('source: %d vertices, %d triangles' % (len(pos), len(idx)))

# weld vertices that sit in the same place, so the decimator sees one surface and not loose triangles
key = np.round(pos / 1e-6).astype(np.int64)
_, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
pos_w = pos[first]
idx_w = inv[idx.ravel()].reshape(-1, 3)
idx_w = idx_w[(idx_w[:, 0] != idx_w[:, 1]) & (idx_w[:, 1] != idx_w[:, 2]) & (idx_w[:, 0] != idx_w[:, 2])]
print('welded: %d vertices, %d triangles' % (len(pos_w), len(idx_w)))

v, f = fast_simplification.simplify(pos_w.astype(np.float32), idx_w.astype(np.int32),
                                    target_reduction=1 - alvo / len(idx_w))
v = v.astype(np.float64)
print('simplified: %d vertices, %d triangles' % (len(v), len(f)))

lo, hi = v.min(axis=0), v.max(axis=0)
size = hi - lo
print('bounding box (source units): lo %s  hi %s  size %s' % (np.round(lo, 3), np.round(hi, 3), np.round(size, 3)))
up = int(np.argmax(size))                                   # the tallest direction is the body's height
print('tallest axis:', 'xyz'[up])

# the scene wants: y up, feet on y = 0, the body 5.84 units tall, facing +z, centred on x = 0
ALTURA = 5.84
order = {0: (1, 0, 2), 1: (0, 1, 2), 2: (0, 2, 1)}[up]       # move the tall axis into y
v = v[:, list(order)]
f = f[:, [0, 2, 1]] if up != 1 else f                        # swapping two axes flips the winding
lo, hi = v.min(axis=0), v.max(axis=0)
k = ALTURA / (hi[1] - lo[1])
v = (v - np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])) * k
print('scaled by %.5f; new size %s' % (k, np.round(v.max(axis=0) - v.min(axis=0), 3)))

# which way does it face? the nose and the toes stick out further on the front side than the heels
y = v[:, 1]
cabeca = v[(y > ALTURA * 0.88)]
print('head slab z range %.3f .. %.3f, mean %.3f' % (cabeca[:, 2].min(), cabeca[:, 2].max(), cabeca[:, 2].mean()))
pes = v[y < ALTURA * 0.04]
print('foot slab z range %.3f .. %.3f, mean %.3f' % (pes[:, 2].min(), pes[:, 2].max(), pes[:, 2].mean()))

i32 = len(v) > 65535
payload = {
    'n': int(len(v)), 'tri': int(len(f)), 'altura': ALTURA, 'i32': bool(i32),
    'pos': base64.b64encode(v.astype('<f4').tobytes()).decode(),
    'idx': base64.b64encode(f.astype('<u4' if i32 else '<u2').tobytes()).decode(),
}
js = ('/* The body of «O que a varíola fazia a uma pessoa», for variola3d.js.\n'
      '   Human Reference Atlas, 3D reference organ «Skin, Male» v1.4, segmented from the Visible Human\n'
      '   Male. Licence: Creative Commons Attribution 4.0 (https://humanatlas.io/3d-reference-library).\n'
      '   Simplified from %d to %d triangles by pipeline/corpo_build.py, then scaled so the body is\n'
      '   %.2f units tall with the feet on y = 0. Positions are base64 Float32, indices base64 %s.\n'
      '   Do not edit by hand: run the script again. */\n'
      'window.CORPO_MALHA = %s;\n') % (len(idx), len(f), ALTURA, 'Uint32' if i32 else 'Uint16',
                                       json.dumps(payload, separators=(',', ':')))
open(out, 'w', encoding='utf-8').write(js)
print('wrote %s (%.0f KB)' % (out, len(js) / 1024))
