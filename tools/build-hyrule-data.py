"""Build server/public/js/activities/hyruleData.json for the Hyrule Tracker activity.

Ship of Harkinian's co-op messages (through our Anchor server) name everything by number:
randomizer checks, items, scenes. This reads the numbers' meanings from SoH's own source, for
exactly the version everyone plays (the numbers shift between versions):

    python tools/build-hyrule-data.py <Shipwright checkout at the release tag> [version]

A sparse checkout is enough: soh/include, soh/soh/util.cpp and soh/soh/Enhancements/randomizer.
"""
import json
import os
import re
import sys

SRC = sys.argv[1] if len(sys.argv) > 1 else None
VERSION = sys.argv[2] if len(sys.argv) > 2 else '9.3.2'
if not SRC:
    sys.exit(__doc__)
R = os.path.join(SRC, 'soh', 'soh', 'Enhancements', 'randomizer')
OUT = os.path.join(os.path.dirname(__file__), '..', 'server', 'public', 'js', 'activities', 'hyruleData.json')


def read(*parts):
    with open(os.path.join(SRC, *parts), encoding='utf-8') as f:
        return f.read()


def rando_enum(file, name):
    """RANDO_ENUM_BEGIN(name) ... RANDO_ENUM_ITEM(X) ... : the item names, in order."""
    text = read('soh', 'soh', 'Enhancements', 'randomizer', 'randomizerEnums', file)
    body = text.split(f'RANDO_ENUM_BEGIN({name})', 1)[1].split('RANDO_ENUM_END', 1)[0]
    items = re.findall(r'RANDO_ENUM_ITEM\((\w+)\s*(?:,\s*([^)]+))?\)', body)
    assert all(not v for _, v in items), f'{name} has explicit values; update the parser'
    return [k for k, _ in items]


def c_enum(text, closing):
    """A plain C enum ending in `} closing;`: the names, in order (no explicit values allowed)."""
    body = text.split('} ' + closing + ';', 1)[0].rsplit('typedef enum', 1)[1]
    names = []
    for line in body.splitlines():
        line = re.sub(r'/\*.*?\*/|//.*', '', line).strip()
        m = re.match(r'(\w+)\s*(=\s*([^,]+))?,?$', line)
        if not m or m.group(1) in ('{',):
            continue
        if m.group(2):
            val = int(m.group(3), 0)
            assert val >= len(names), f'{closing}: {m.group(1)} = {val} goes backwards'
            names.extend([None] * (val - len(names)))  # e.g. ITEM_NONE = 0xFF after a gap
        names.append(m.group(1))
    return names


def string_array(text, name):
    """std::vector<std::string> name = { "a", "b", ... }; or std::array<...> name = {...};"""
    body = re.search(r'\b' + name + r'\s*=\s*\{(.*?)\n\};', text, re.S).group(1)
    return re.findall(r'"((?:[^"\\]|\\.)*)"', body)


def humanize(ident, prefix):
    return ident[len(prefix):].replace('_', ' ').title()


util = read('soh', 'soh', 'util.cpp')
z64item = read('soh', 'include', 'z64item.h')

# ---- areas ----
areas_enum = rando_enum('RandomizerMiscEnums.h', 'RandomizerCheckArea')
area_index = {a: i for i, a in enumerate(areas_enum)}
plando = read('soh', 'soh', 'Enhancements', 'randomizer', 'Plandomizer.cpp')
area_names = dict(re.findall(r'\{\s*(RCAREA_\w+),\s*"([^"]+)"\s*\}', plando))
prefixes = string_array(util, 'rcareaPrefixes')
areas = [area_names.get(a, humanize(a, 'RCAREA_')) for a in areas_enum if a != 'RCAREA_INVALID']

# ---- scenes ----
scene_ids = re.findall(r'DEFINE_SCENE\(\s*\w+\s*,\s*\w+\s*,\s*(SCENE_\w+)', read('soh', 'include', 'tables', 'scene_table.h'))
scene_names = string_array(util, 'sceneNames')
assert len(scene_names) >= len(scene_ids), 'sceneNames is shorter than the scene table'
loc_cpp = read('soh', 'soh', 'Enhancements', 'randomizer', 'location.cpp')
area_fn = loc_cpp.split('RandomizerCheckArea GetAreaFromScene', 1)[1].split('\n}\n', 1)[0]
scene_area = {}
pending = []
for tok in re.findall(r'case\s+(SCENE_\w+)\s*:|return\s+(RCAREA_\w+)', area_fn):
    if tok[0]:
        pending.append(tok[0])
    else:
        for s in pending:
            scene_area[s] = area_index[tok[1]]
        pending = []
scenes = [[scene_names[i], scene_area.get(s, -1)] for i, s in enumerate(scene_ids)]
scene_index = {s: i for i, s in enumerate(scene_ids)}

# ---- randomizer checks ----
checks_enum = rando_enum('RandomizerCheck.h', 'RandomizerCheck')
types_enum = rando_enum('RandomizerMiscEnums.h', 'RandomizerCheckType')
type_index = {t: i for i, t in enumerate(types_enum)}
locs = {}
for fname in sorted(os.listdir(R)):
    if not fname.endswith('.cpp'):
        continue
    text = open(os.path.join(R, fname), encoding='utf-8').read()
    for m in re.finditer(r'locationTable\[(RC_\w+)\]\s*=\s*Location::(\w+)\((.*?)\);\s*$', text, re.M):
        rc, kind, args = m.groups()
        strings = re.findall(r'"((?:[^"\\]|\\.)*)"', args)
        tokens = re.findall(r'\b(RCAREA_\w+|SCENE_\w+|RCTYPE_\w+|RCQUEST_\w+|RHT_\w+)\b', args)
        if not strings:
            continue
        area = next((area_index[t] for t in tokens if t.startswith('RCAREA_')), None)
        if area is None:
            scene = next((t for t in tokens if t.startswith('SCENE_')), None)
            area = scene_area.get(scene, -1)
        ctype = next((t for t in tokens if t.startswith('RCTYPE_')), None)
        if ctype is None:  # Location::Chest, ::Collectable etc. imply their own type
            ctype = {'Chest': 'RCTYPE_STANDARD'}.get(kind, 'RCTYPE_STANDARD')
        quest = next((t for t in tokens if t.startswith('RCQUEST_')), 'RCQUEST_BOTH')
        # Two names: short + spoiler. One: the spoiler name is "<area prefix> <short>".
        before_hint = args.split('RHT_', 1)[0]
        names = re.findall(r'"((?:[^"\\]|\\.)*)"', before_hint) or strings[:1]
        short = names[0]
        spoiler = names[1] if len(names) > 1 else (f'{prefixes[area]} {short}' if 0 <= area < len(prefixes) else short)
        locs[rc] = [short, area, type_index.get(ctype, 0), {'RCQUEST_VANILLA': 1, 'RCQUEST_MQ': 2}.get(quest, 0), spoiler]
checks = []
missing = 0
for rc in checks_enum:
    if rc in locs:
        checks.append(locs[rc])
    else:
        missing += 1
        checks.append([humanize(rc, 'RC_'), -1, 0, 0, None])

# ---- items ----
rg_enum = rando_enum('RandomizerGet.h', 'RandomizerGet')
item_list = read('soh', 'soh', 'Enhancements', 'randomizer', 'item_list.cpp')
rg_names = dict(re.findall(r'itemTable\[(RG_\w+)\]\s*=\s*Item\(\s*\w+\s*,\s*Text\{\s*"((?:[^"\\]|\\.)*)"', item_list))
rg = [rg_names.get(r, humanize(r, 'RG_')) for r in rg_enum]
gi = [humanize(g, 'GI_') if g else None for g in c_enum(z64item, 'GetItemID')]
item_enum = c_enum(z64item, 'ItemID')
item_names = string_array(util, 'itemNamesEng')
items = [None if not n else item_names[i] if i < len(item_names) and item_names[i] else humanize(n, 'ITEM_')
         for i, n in enumerate(item_enum)]

data = {
    'version': VERSION,
    'areas': areas,
    'types': [humanize(t, 'RCTYPE_') for t in types_enum],
    # [short name, area, type, quest (0 both, 1 vanilla, 2 MQ), spoiler name], indexed by check number
    'checks': checks,
    'statusDone': [rando_enum('RandomizerMiscEnums.h', 'RandomizerCheckStatus').index(s) for s in ('RCSHOW_COLLECTED', 'RCSHOW_SAVED')],
    'rg': rg,
    'gi': gi,
    'items': items,
    'itemNone': 255,
    'scenes': scenes,  # [name, area]
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
print(f'hyrule data {VERSION}: {len(checks)} checks ({missing} without a location entry), {len(areas)} areas, '
      f'{len(rg)} rando items, {len(gi)} get-items, {len(items)} inventory items, {len(scenes)} scenes '
      f'-> {os.path.relpath(OUT)} ({os.path.getsize(OUT) // 1024} KB)')
