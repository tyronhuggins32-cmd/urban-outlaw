from pathlib import Path
import struct,json
expected={'Idle','Walk','Run','Jump','Land','Ready','Light','Cross','Heavy','Kick','Sweep','Guard','Dodge','Slip','Parry','Hit'}
for f in [Path('assets/fighters/ember.glb'),Path('assets/fighters/earth.glb')]:
    b=f.read_bytes()
    magic,version,size=struct.unpack_from('<4sII',b)
    assert magic==b'glTF' and version==2 and size==len(b)
    assert 100000 < size < 35000000
    n,k=struct.unpack_from('<II',b,12)
    assert k==0x4e4f534a
    j=json.loads(b[20:20+n])
    assert j.get('skins') and len(j['skins'][0]['joints'])>=24
    assert j.get('images') and all('uri' not in x for x in j['images'])
    assert all('uri' not in x for x in j['buffers'])
    assert expected=={a['name'] for a in j['animations']}
    assert any('JOINTS_0' in p['attributes'] and 'WEIGHTS_0' in p['attributes'] for m in j['meshes'] for p in m['primitives'])
    print(f,'validated',len(b),'bytes',len(j['images']),'textures',len(j['skins'][0]['joints']),'joints')
