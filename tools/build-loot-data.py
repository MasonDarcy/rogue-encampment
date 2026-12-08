"""Build server/public/js/activities/lootData.json for the Loot Forge activity.

Reads the game's item tables, as published as JSON by https://github.com/blizzhackers/d2data,
and keeps only what an item roller needs: base items, item types, magic/rare/auto affixes,
rare names, uniques, sets, quality ratios, superior mods, skill names and mod tooltips.

    python tools/build-loot-data.py [folder with the d2data json files]

With no folder it downloads the files. Data © Blizzard Entertainment; used for a fan tool.
"""
import json
import os
import sys
import urllib.request

FILES = ['magicprefix', 'magicsuffix', 'automagic', 'rareprefix', 'raresuffix', 'weapons', 'armor', 'misc',
         'itemtypes', 'itemratio', 'uniqueitems', 'setitems', 'sets', 'properties', 'localestrings-eng',
         'qualityitems', 'skills']
BASE_URL = 'https://raw.githubusercontent.com/blizzhackers/d2data/master/json/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'server', 'public', 'js', 'activities', 'lootData.json')


def load(src, name):
    if src:
        with open(os.path.join(src, name + '.json'), encoding='utf-8') as f:
            d = json.load(f)
    else:
        with urllib.request.urlopen(BASE_URL + name + '.json', timeout=60) as r:
            d = json.loads(r.read().decode('utf-8'))
    return d


def rows(d):
    return list(d.values()) if isinstance(d, dict) else d


# Standard skill tab ids (the game's own tab strings are stored out of order).
TABS = ['Bow and Crossbow Skills', 'Passive and Magic Skills', 'Javelin and Spear Skills',
        'Fire Skills', 'Lightning Skills', 'Cold Skills',
        'Curses', 'Poison and Bone Skills', 'Summoning Skills',
        'Combat Skills', 'Offensive Auras', 'Defensive Auras',
        'Combat Skills', 'Masteries', 'Warcries',
        'Summoning Skills', 'Shape Shifting Skills', 'Elemental Skills',
        'Traps', 'Shadow Disciplines', 'Martial Arts']
TAB_CLASS = ['ama'] * 3 + ['sor'] * 3 + ['nec'] * 3 + ['pal'] * 3 + ['bar'] * 3 + ['dru'] * 3 + ['ass'] * 3
CLASSES = {'ama': 'Amazon', 'sor': 'Sorceress', 'nec': 'Necromancer', 'pal': 'Paladin', 'bar': 'Barbarian',
           'dru': 'Druid', 'ass': 'Assassin', 'war': 'Warlock'}

# Tooltips the property table gets wrong or leaves out. '#' is the rolled value.
TIP_FIX = {
    'abs-cold': '+# Cold Absorb', 'abs-cold%': 'Cold Absorb #%',
    'abs-fire': '+# Fire Absorb', 'abs-fire%': 'Fire Absorb #%',
    'abs-ltng': '+# Lightning Absorb', 'abs-ltng%': 'Lightning Absorb #%',
    'pierce-mag': '-#% to Enemy Magic Resistance',
    'res-all-max': '+#% to All Maximum Resistances',
    'bar': '+# to Barbarian Skill Levels',
    'dur': '+# Maximum Durability',
    'dmg': 'Damage +#',
    'howl': 'Hit Causes Monster to Flee #%',
    'rep-dur': 'Repairs 1 Durability in # Seconds',
    'pierce': '#% Chance of Piercing Attack',
    'magicarrow': 'Fires Magic Arrows', 'explosivearrow': 'Fires Explosive Arrows or Bolts',
    'reanimate': 'Reanimate As: Returned',
    'skilltab-war': None, 'state': None, 'fade': None, 'bloody': None, 'magdam-rand': None, 'roguesbow-affix1': None,
}
# Codes that only exist to be combined with a partner (cold-len, pois-len) have no line of their own.
SILENT = {'cold-len', 'pois-len'}


def mods(r, code, par, lo, hi, n):
    out = []
    for i in range(1, n + 1):
        c = r.get(code.format(i))
        if not c or str(c).startswith('*'):
            continue
        out.append([c, r.get(par.format(i)), r.get(lo.format(i)), r.get(hi.format(i))])
    return out


def itypes(r, key, n=7):
    return [r[f'{key}{i}'] for i in range(1, n + 1) if r.get(f'{key}{i}')]


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else None
    D = {n: load(src, n) for n in FILES}
    S = D['localestrings-eng']
    tr = lambda k: S.get(k, k) if k else k

    # ---- item types: the equivalence chain decides which affixes fit an item ----
    types = {}
    for t in rows(D['itemtypes']):
        c = t.get('Code')
        if not c:
            continue
        types[c] = {k: v for k, v in {
            'n': t.get('ItemType'),
            'eq': [e for e in (t.get('Equiv1'), t.get('Equiv2')) if e],
            'cls': t.get('Class'),
            'sock': [t.get('MaxSockets1') or 0, t.get('MaxSockets2') or 0, t.get('MaxSockets3') or 0],
            'thr': [t.get('MaxSocketsLevelThreshold1') or 25, t.get('MaxSocketsLevelThreshold2') or 40],
        }.items() if v not in (None, [])}

    # ---- base items ----
    bases = []
    def add_bases(table, cat):
        for b in rows(D[table]):
            if b.get('spawnable') != 1 or not b.get('code') or not b.get('name'):
                continue
            if cat == 'misc' and b.get('type') not in ('ring', 'amul', 'scha', 'mcha', 'lcha', 'jewl'):
                continue
            if cat == 'weapon' and b.get('type') in ('tpot',):
                continue
            code = b['code']
            if tr(b.get('namestr') or code) in (code, b.get('namestr')) and not S.get(b.get('namestr') or code):
                continue  # no English name (items of newer classes the string table lacks)
            tier = 2 if code == b.get('ultracode') else 1 if code == b.get('ubercode') else 0
            e = {
                'c': code, 'n': tr(b.get('namestr') or code), 't': b.get('type'), 'cat': cat,
                'q': b.get('level') or 1, 'rq': b.get('levelreq') or 0, 'rar': b.get('rarity') or 1, 'tier': tier,
                'w': b.get('invwidth') or 1, 'h': b.get('invheight') or 1,
            }
            if cat == 'weapon':
                if b.get('mindam'):
                    e['d1'] = [b['mindam'], b['maxdam']]
                if b.get('2handmindam'):
                    e['d2'] = [b['2handmindam'], b['2handmaxdam']]
                if b.get('minmisdam'):
                    e['dt'] = [b['minmisdam'], b['maxmisdam']]
                e['spd'] = b.get('speed') or 0
                if b.get('2handed') and not b.get('1or2handed'):
                    e['two'] = 1
            if cat == 'armor':
                e['ac'] = [b.get('minac') or 0, b.get('maxac') or 0]
                if b.get('block'):
                    e['blk'] = b['block']
            for k, f in (('dur', 'durability'), ('str', 'reqstr'), ('dex', 'reqdex'), ('sock', 'gemsockets'), ('ml', 'magic lvl')):
                if b.get(f):
                    e[k] = b[f]
            if b.get('auto prefix'):
                e['ap'] = b['auto prefix']
            if b.get('nodurability'):
                e['nodur'] = 1
            bases.append(e)
    add_bases('weapons', 'weapon')
    add_bases('armor', 'armor')
    add_bases('misc', 'misc')
    base_codes = {b['c'] for b in bases}

    # ---- affixes ----
    def affixes(table):
        out = []
        for r in rows(D[table]):
            if r.get('spawnable') != 1 or not r.get('Name') or not (r.get('frequency') or 0) > 0:
                continue
            m = mods(r, 'mod{}code', 'mod{}param', 'mod{}min', 'mod{}max', 3)
            if not m:
                continue
            a = {'n': tr(r['Name']), 'l': r.get('level') or 0, 'rq': r.get('levelreq') or 0, 'f': r['frequency'],
                 'g': r.get('group') or 0, 'it': itypes(r, 'itype'), 'm': m}
            if r.get('maxlevel'):
                a['ml'] = r['maxlevel']
            if r.get('rare') == 1:
                a['r'] = 1
            et = itypes(r, 'etype', 5)
            if et:
                a['et'] = et
            if r.get('classspecific'):
                a['cls'] = r['classspecific']
            if r.get('group') is not None and table == 'automagic':
                a['g'] = r['group']
            out.append(a)
        return out
    prefixes, suffixes, automagic = affixes('magicprefix'), affixes('magicsuffix'), affixes('automagic')

    rare_pre = [{'n': tr(r['name']), 'it': itypes(r, 'itype')} for r in rows(D['rareprefix']) if r.get('name')]
    rare_suf = [{'n': tr(r['name']), 'it': itypes(r, 'itype')} for r in rows(D['raresuffix']) if r.get('name')]

    # ---- uniques and sets ----
    uniques = []
    for r in rows(D['uniqueitems']):
        if r.get('spawnable') != 1 or not r.get('code') or r.get('code') not in base_codes:
            continue
        uniques.append({'n': tr(r['index']), 'c': r['code'], 'l': r.get('lvl') or 1, 'rq': r.get('lvl req') or 0,
                        'rar': r.get('rarity') or 1, 'm': mods(r, 'prop{}', 'par{}', 'min{}', 'max{}', 12)})
    set_items = []
    for r in rows(D['setitems']):
        if r.get('spawnable') != 1 or not r.get('item') or r.get('item') not in base_codes:
            continue
        partial = []
        for i in range(1, 6):
            for ab in 'ab':
                c = r.get(f'aprop{i}{ab}')
                if c and not str(c).startswith('*'):
                    partial.append([i + 1, [c, r.get(f'apar{i}{ab}'), r.get(f'amin{i}{ab}'), r.get(f'amax{i}{ab}')]])
        set_items.append({'n': tr(r['index']), 'set': r.get('set'), 'c': r['item'], 'l': r.get('lvl') or 1,
                          'rq': r.get('lvl req') or 0, 'rar': r.get('rarity') or 1,
                          'm': mods(r, 'prop{}', 'par{}', 'min{}', 'max{}', 9), 'a': partial})
    sets = {}
    for r in rows(D['sets']):
        if not r.get('index'):
            continue
        partial = []
        for i in range(2, 6):
            for ab in 'ab':
                c = r.get(f'PCode{i}{ab}')
                if c and not str(c).startswith('*'):
                    partial.append([i, [c, r.get(f'PParam{i}{ab}'), r.get(f'PMin{i}{ab}'), r.get(f'PMax{i}{ab}')]])
        sets[r['index']] = {'n': tr(r.get('name') or r['index']), 'p': partial,
                            'f': mods(r, 'FCode{}', 'FParam{}', 'FMin{}', 'FMax{}', 8)}
    for s in set_items:
        if s['set'] in sets:
            sets[s['set']].setdefault('items', []).append(s['n'])

    # ---- quality ratios (expansion rows), superior mods ----
    ratio = {}
    for r in rows(D['itemratio']):
        if r.get('Version') != 1:
            continue
        key = 'cls' if r.get('Class Specific') else 'uber' if r.get('Uber') else 'normal'
        ratio[key] = {k: r[k] for k in ('Unique', 'UniqueDivisor', 'UniqueMin', 'Set', 'SetDivisor', 'SetMin', 'Rare',
                                        'RareDivisor', 'RareMin', 'Magic', 'MagicDivisor', 'MagicMin', 'HiQuality',
                                        'HiQualityDivisor', 'Normal', 'NormalDivisor')}
    superior = []
    for r in rows(D['qualityitems']):
        m = mods(r, 'mod{}code', 'mod{}param', 'mod{}min', 'mod{}max', 2)
        if m:
            superior.append({'m': m, 'k': [k for k in ('armor', 'weapon', 'shield', 'scepter', 'wand', 'staff', 'bow', 'boots', 'gloves', 'belt') if r.get(k)]})

    # ---- skills and tooltips ----
    skills = {}
    by_name = {}
    for s in rows(D['skills']):
        if s.get('*Id') is None or not s.get('skill'):
            continue
        skills[s['*Id']] = [s['skill'], s.get('charclass')]
        by_name[s['skill'].lower()] = s['*Id']
    props = {p['code']: p for p in rows(D['properties']) if p.get('code')}
    used = set()
    for group in (prefixes, suffixes, automagic, uniques, set_items):
        for a in group:
            for m in a['m']:
                used.add(m[0])
    for s in set_items:
        for _, m in s['a']:
            used.add(m[0])
    for s in sets.values():
        for m in s['f'] + [p[1] for p in s['p']]:
            used.add(m[0])
    for s in superior:
        for m in s['m']:
            used.add(m[0])
    tips = {}
    for c in sorted(used):
        t = TIP_FIX[c] if c in TIP_FIX else props.get(c, {}).get('*Tooltip')
        if c in SILENT:
            t = ''
        if t is not None:
            tips[c] = t.replace('  ', ' ')
    # Skill params may be names; store ids where we can.
    def norm_params(ms):
        for m in ms:
            if isinstance(m[1], str) and m[1].lower() in by_name:
                m[1] = by_name[m[1].lower()]
    for group in (prefixes, suffixes, automagic, uniques, set_items):
        for a in group:
            norm_params(a['m'])
    for s in set_items:
        norm_params([m for _, m in s['a']])
    for s in sets.values():
        norm_params(s['f'] + [p[1] for p in s['p']])
    used_skills = set()
    def collect(ms):
        for m in ms:
            if isinstance(m[1], int) and m[0] in ('oskill', 'skill', 'aura', 'hit-skill', 'gethit-skill', 'att-skill', 'kill-skill', 'death-skill', 'levelup-skill', 'charged'):
                used_skills.add(m[1])
    for group in (prefixes, suffixes, automagic, uniques, set_items):
        for a in group:
            collect(a['m'])
    for s in set_items:
        collect([m for _, m in s['a']])
    for s in sets.values():
        collect(s['f'] + [p[1] for p in s['p']])
    # skill-rand picks from an id range
    for u in uniques + set_items:
        for m in u['m']:
            if m[0] == 'skill-rand':
                used_skills.update(range(m[2], m[3] + 1))
    skills = {k: v for k, v in skills.items() if k in used_skills}

    out = {
        'source': 'Game data © Blizzard Entertainment, via github.com/blizzhackers/d2data. For a fan tool.',
        'types': types, 'bases': bases, 'prefixes': prefixes, 'suffixes': suffixes, 'automagic': automagic,
        'rarePre': rare_pre, 'rareSuf': rare_suf, 'uniques': uniques, 'setItems': set_items, 'sets': sets,
        'ratio': ratio, 'superior': superior, 'skills': skills, 'tips': tips, 'tabs': TABS, 'tabClass': TAB_CLASS,
        'classes': CLASSES,
    }
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    print(f'wrote {OUT}: {os.path.getsize(OUT) // 1024} KB · {len(bases)} bases, {len(prefixes)}+{len(suffixes)} affixes, '
          f'{len(automagic)} auto, {len(uniques)} uniques, {len(set_items)} set items, {len(sets)} sets, {len(skills)} skills')
    missing = sorted(c for c in used if c not in tips)
    if missing:
        print('no tooltip (hidden):', missing)


if __name__ == '__main__':
    main()
