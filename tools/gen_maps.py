#!/usr/bin/env python3
"""Genera los mapas en formato JSON de Tiled a partir de pantallas en ASCII.

Cada pantalla mide 20 x 12 tiles. El script resuelve los autotiles (bordes de
camino, agua y bosque; cara frontal de los muros), rellena la capa 'solid'
con bloqueos invisibles y crea la capa de objetos con sus propiedades.

    python3 tools/gen_maps.py            -> assets/maps/*.json
    python3 tools/gen_maps.py --preview  -> además tools/preview_*.png

Los JSON resultantes se pueden abrir y editar con Tiled.
"""
import json, os, random, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
MAPS = os.path.join(HERE, '..', 'assets', 'maps')
META = json.load(open(os.path.join(HERE, 'tiles_index.json')))
IDX = META['index']
TS, SW, SH = 64, 20, 12
BITS = dict(N=1, E=2, S=4, W=8, NE=16, SE=32, SW=64, NW=128)
NB = dict(N=(0, -1), E=(1, 0), S=(0, 1), W=(-1, 0), NE=(1, -1), SE=(1, 1), SW=(-1, 1), NW=(-1, -1))


def canon(m):
    for dg, a, b in (('NE', 'N', 'E'), ('SE', 'S', 'E'), ('SW', 'S', 'W'), ('NW', 'N', 'W')):
        if m & BITS[dg] and (m & BITS[a] or m & BITS[b]):
            m &= ~BITS[dg]
    return m


# ------------------------------------------------------------------ leyenda
TERRAIN = {'.': 'base', ',': 'fgrass', ':': 'path', '~': 'water', '_': 'flag', '#': 'wall', 'X': 'cwall',
           '>': 'stairs_down', '<': 'stairs_up', 'r': 'dred', 'p': 'pit', 'x': 'pit', 'G': 'cwall', 'A': 'flag',
           'k': 'sky', '{': 'tstairs_up', '}': 'stairs_down', 'O': 'base'}
WALK = {'grass', 'fgrass', 'path', 'flag', 'dfloor', 'dred', 'tfloor'}
# objetos de escenario: (tipo, sprite, sólido)
SCENERY = {'R': 'rock', 'S': 'stump', 'F': 'fence', 'W': 'well', 'C': 'column', 'j': 'column_broken'}
SOLID_CHARS = set('TtRSFWCjUHhGAaO')
SIMPLE = {'b': 'bush', 'z': 'bramble', 'f': 'fog', 'o': 'pot', 'B': 'block', 'L': 'plate', 'Y': 'crystal',
          'c': 'chest', 's': 'sign', '@': 'post'}
ENEMY = {'m': 'slime', 'v': 'bat', 'K': 'knight', 'g': 'gargoyle', 'w': 'wisp'}


# ------------------------------------------------------------------ SUPRAMUNDO
OVERWORLD = dict(
    name='overworld', kind='overworld', cols=4, rows=3,
    screens={
        (0, 0): dict(base='grass', trees=('tree_oak', 'tree_dark'), rows=[
            "TTTTTTTTTTTTTTTTTTTT",
            "T..................T",
            "T...C....aa....C...T",
            "T......i.c..i......T",
            "T...U....__....U...T",
            "T.......____.......T",
            "T...C...____...C...T",
            "T........__........T",
            "T..T.....::.....T..T",
            "T........::........T",
            "T....b...::...b....T",
            "TTTTTTTTT::TTTTTTTTT"],
            props={'c': dict(id='egida', item='egida', ox=32, appears_on='torches:santuario'), 'i': dict(group='santuario')}),
        (1, 0): dict(base='grass', trees=('tree_oak', 'tree_dead'), rows=[
            "XXXXXXXXXXXXXXXXXXXX",
            "XXXXXXXXXXXXXXXXXXXX",
            "XXXXXXXXXXXXXXXXXXXX",
            "XXXXXXXXGGGGXXXXXXXX",
            "t..U____________U..t",
            "t...____________...t",
            "t.t.__K______K__.t.t",
            "t...____________...t",
            "t.....t..::..t.....t",
            "t..t.....::.....t..t",
            "t........::........t",
            "ttttttttt::ttttttttt"]),
        (2, 0): dict(base='fgrass', trees=('tree_dark', 'tree_pine'), rows=[
            "TTTTTTTTTTTTTTTTTTTT",
            "T,,#####AAA######,,T",
            "T,,_j___AAA____C_,,T",
            "T,,C____A>A_____j,,T",
            "T,,______Q_______,,T",
            "T,,__K________K__,,T",
            "T,,j_____::_____C,,T",
            "T,,,,,___::___,,,,,T",
            "T,t,,,,,,::,,,,,,t,T",
            "T,,,,b,,,::,,,U,,,,T",
            "T,,,,,,,,::,,,,,,,,T",
            "TTTTTTTTT::TTTTTTTTT"],
            props={'Q': dict(name='from_cripta')}),
        (0, 1): dict(base='grass', trees=('tree_oak', 'tree_dead'), rows=[
            "ttttttttt::ttttttttt",
            "t.......tfft.......t",
            "t..t.....::....t...t",
            "t........::........t",
            "t....m...::....K...t",
            "t........:::::::::::",
            "t..R.....:::::::::::",
            "t........::........t",
            "t.tn.m...::...t....t",
            "t........::....b...t",
            "t...t....::........t",
            "TTTTTTTTT::TTTTTTTTT"],
            props={'n': dict(id='lv3', group='vigilia')}),
        (1, 1): dict(base='grass', trees=('tree_oak', 'tree_dark'), rows=[
            "TTTTTTTTT::TTTTTTTTT",
            "T........::....T...T",
            "T..T.....::........T",
            "T........::...R....T",
            "T.....s..::5.......T",
            ":::::::::::........T",
            ":::::::::::..m.....T",
            "T........::......T.T",
            "T..b..m..::........T",
            "T........::..b.....T",
            "T.T......::........T",
            "TTTTTTTTT::TTTTTTTTT"],
            props={'s': dict(text='sign_cruce'), '5': dict(type='npc', who='tobias', ground='grass')}),
        (2, 1): dict(base='fgrass', trees=('tree_dark', 'tree_pine'), rows=[
            "TTTTTTTTT::TTTTTTTTT",
            "T,,,,,,,,::,,,,t,,,T",
            "T,t,,v,,,::,,,,,,,,T",
            "T,,,,,,,,::,,,S4,,,T",
            "T,,T,,,,,::,,,,,,t,T",
            "T,,,,,,t,::::::::f::",
            "T,m,,,,,,::::::::f::",
            "Tbbbbt,,,::,,,,,m,,T",
            "Tbdb,,,,,::,,,,,,,,T",
            "Tbbb,,b,,::,b,,,t,,T",
            "T,,,,,,,,::,,,,,,,,T",
            "TTTTTTTTT::TTTTTTTTT"],
            props={'4': dict(type='npc', who='oswin'), 'd': dict(item='muneca')}),
        (0, 2): dict(base='grass', trees=('tree_oak', 'tree_dark'), rows=[
            "TTTTTTTTT::TTTTTTTTT",
            "T........::........T",
            "T.~~~~~~.::...T....T",
            "T~~~~~~~~::........T",
            "T~~~7~~~~::....m...T",
            "T~~~.~~~~:::::::::::",
            "T~~~.~~~~:::::::::::",
            "T.~~.~~~.....s.....T",
            "T........b.........T",
            "T..m.........T..b..T",
            "T.....n..T.........T",
            "TTTTTTTTTTTTTTTTTTTT"],
            props={'7': dict(type='chest', id='lago', item='piece', hidden=True, ground='grass'), 'n': dict(id='lv2', group='vigilia'),
                   's': dict(text='sign_lago')}),
        (1, 2): dict(base='grass', trees=('tree_oak', 'tree_oak'), rows=[
            "TTTTTTTTT::TTTTTTTTT",
            "T........::........T",
            "T........::........T",
            "T.Hhhh...::..Hhhh..T",
            "T.hhhh...::..hhhh..T",
            "::::1:::::::::2:::z:",
            "::::::::::::::::::z:",
            "T.....W..::...3....T",
            "T........P:.FFFFFF.T",
            "T.Hhhh...::...bb.F.T",
            "T.hhhh.s.::.FFFFFF.T",
            "TTTTTTTTTTTTTTTTTTTT"],
            props={'1': dict(type='npc', who='maelis'), '2': dict(type='npc', who='bruna'),
                   '3': dict(type='npc', who='lina'), 's': dict(text='sign_brezal'), 'P': dict(name='start')}),
        (2, 2): dict(base='fgrass', trees=('tree_dark', 'tree_pine'), rows=[
            "TTTTTTTTT::TTTTTTTTT",
            "T,,,t,,,,::,,,,T,,,T",
            "T,T,,,m,,::,,,,,,t,T",
            "T,,,,T,,,::,,t,,,,,T",
            "T,,,,,,,,::,,,,,m,,T",
            "::::::::::::,,,,,T,T",
            ":::::::::::,,,b,,,,T",
            "T,,,,,,,,,,,,,,zzz,T",
            "T,,n,,m,,S,,,t,z7z,T",
            "T,T,,,,,,,,b,,,zzz,T",
            "T,,,,t,,T,,,,,,T,,,T",
            "TTTTTTTTTTTTTTTTTTTT"],
            props={'n': dict(id='lv1', group='vigilia'), '7': dict(type='chest', id='zarzal', item='piece', ground='fgrass')}),

        (3, 0): dict(base='grass', trees=('tree_pine', 'tree_dead'), rows=[
            "kkk######OOOO#######",
            "kkk#,,,,,OOOO,,,,,,#",
            "kkk#,,t,,OOOO,,,t,,#",
            "kkk#,,,,,OOOO,,,,,,#",
            "kkk#,,,,,OOOO,,,,,,#",
            "kkk#,,,,,OOOO,,g,,,#",
            "kkk#,,U,,OOOO,,U,,,#",
            "kkk#,,,,,>>>>,,,,,,#",
            "kkk#,,,,,_Q__,,,,,,#",
            "kkk#,R,,,::,,,,t,,,#",
            "kkk#,,,,,::,,,,,,,,#",
            "kkk######::#########"],
            props={'>': dict(to='torre', spawn='entry', arch=False), 'Q': dict(name='from_torre')}),
        (3, 1): dict(base='grass', trees=('tree_pine', 'tree_dead'), rows=[
            "#########::#########",
            "#.....R..::..g..kkkk",
            "#........::.....kkkk",
            "#..t.....::.....kkkk",
            "#........::......kkk",
            "::::::::::::.....kkk",
            "::::::::::::....kkkk",
            "#....R...::...t..kkk",
            "#..t.....::.....kkkk",
            "#........::..R..kkkk",
            "#....t...::.....kkkk",
            "#########::#########"],
            objs=[dict(type='wind', x=3, y=1, w=13, h=4, dir='right', strength=150)]),
        (3, 2): dict(base='grass', trees=('tree_pine', 'tree_dead'), rows=[
            "#########::#########",
            "#,,,,,,,,::,,,,,,,,#",
            "#,,t,,,,,::,,,,,t,,#",
            "#,,,,,,,,::,,,,,,,,#",
            "#,,,R,,,,::kkkkkkkk#",
            "#,,,,,,,,::kkkkkkkk#",
            "#,,,,,,,,::kk,,@,kk#",
            "#,,m,,,,@::kk,7,,kk#",
            "#,,,,,,,,::kkkkkkkk#",
            "#,,,,,,,,::kkkkkkkk#",
            "#,,t,,g,,::,,,,,R,,#",
            "####################"],
            props={'7': dict(type='chest', id='ladera', item='piece', ground='fgrass')}),
    })

# ------------------------------------------------------------------ CRIPTA
# 4 x 4 salas (la de abajo a la derecha es roca). Primera mitad con Brasa y
# espada; el Carcelero guarda el Vendaval, que abre la segunda mitad (muros de
# llamas, niebla, molinos y llamas errantes).
W20 = "#" * 20


def mills_room():
    rows = [list("#" + "." * 18 + "#") for _ in range(12)]
    rows[0] = list("#########33#########")
    rows[11] = list("#########..#########")
    for y in (2, 3, 4):
        rows[y] = list("#ppppppppxxpppppppp#")
    rows[7][12] = 'w'
    for y in (8, 9, 10):
        rows[y][3] = 'C'; rows[y][16] = 'C'
    rows[9][2] = 'M'; rows[9][17] = 'M'
    rows[6][9] = 'I'
    return ["".join(r) for r in rows]


CRIPTA = dict(
    name='cripta', kind='dungeon', cols=4, rows=4,
    screens={
        # ---- fila 0
        (0, 0): dict(base='dfloor', rows=[
            W20,
            "#..I.....c..M...I..#",
            "#..................#",
            "#pppppppppppppxxppp#",
            "#pppppppppppppxxppp#",
            "#pppppppppppppxxppp#",
            "#pppppppppppppxxppp#",
            "#..................#",
            "#....o...w....o....#",
            "#..................#",
            "#......w...........#",
            "#########..#########"],
            props={'c': dict(id='c2_key3', item='key'), 'x': dict(id='c2_b_molino', opens_on='mill:c2_m1'),
                   'M': dict(id='c2_m1')}),
        (1, 0): dict(base='dred', rows=[
            W20,
            "#rrrrrrrrrrrrrrrrrr#",
            "#rIrrrrrrrrrrrrrrIr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrrrrrrZrrrrrrrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rIrrrrrrrrrrrrrrIr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#########66#########"],
            props={'6': dict(type='door', kind='bars', ambush=True)}),
        (2, 0): dict(base='dfloor', rows=[
            W20,
            "#..................#",
            "#.I......c.......I.#",
            "#..................#",
            "#...C..........C...#",
            "#..................#",
            "#..................#",
            "#.........Z........#",
            "#...C..........C...#",
            "#..................#",
            "#.I..............I.#",
            "#########55#########"],
            props={'c': dict(id='c2_vendaval', item='vendaval', appears_on='clear:cripta:2,0'),
                   'Z': dict(kind='carcelero'), '5': dict(type='door', kind='bars', ambush=True)}),
        (3, 0): dict(base='dred', rows=[
            W20,
            "#rrrrrrrrrrrrrrrrrr#",
            "#rIrrrrrrcrrrrrrrIr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrCrrrrrrrrCrrrr#",
            "#rrrrrrrwrrrrrrrrrr#",
            "#rrrrrrrrrrKrrrrrrr#",
            "#rrrrCrrrrrrrrCrrrr#",
            "#rrrwrrrrrrrrrrrwrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#rrrrrrrrrrrrrrrrrr#",
            "#########55#########"],
            props={'c': dict(id='c2_bosskey', item='bossKey', appears_on='clear:cripta:3,0'),
                   '5': dict(type='door', kind='bars', ambush=True)}),
        # ---- fila 1
        (0, 1): dict(base='dfloor', rows=[
            "#########11#########",
            "#..................#",
            "#..............i...#",
            "#.....C........C...#",
            "#.fff..............#",
            "#.fif.......w.......",
            "#.fff...............",
            "#..............C...#",
            "#..................#",
            "#.........i........#",
            "#..o............o..#",
            W20],
            props={'1': dict(type='door', kind='bars', opens_on='torches:c2_niebla'),
                   'i': dict(group='c2_niebla', timer=7000)}),
        (1, 1): dict(base='dfloor', rows=[
            "#########22#########",
            "#..................#",
            "#..I....U......I...#",
            "#.....C......C.....#",
            "#..................#",
            "7..................8",
            "7..................8",
            "#..................#",
            "#.....C......C.....#",
            "#..o............o..#",
            "#..................#",
            "#########..#########"],
            props={'2': dict(type='door', kind='boss'), 'U': dict(text='llamas'),
                   '7': dict(type='flamewall', id='c2_fw_oeste'), '8': dict(type='flamewall', id='c2_fw_atajo')}),
        (2, 1): dict(base='dfloor', rows=[
            "#########33#########",
            "#..................#",
            "#.I..............I.#",
            "#..pp..........pp..#",
            "#..pp....K.....pp..#",
            "8..................#",
            "8..................#",
            "#..pp..........pp..#",
            "#..pp.....K....pp..#",
            "#..................#",
            "#..o............o..#",
            "#########..#########"],
            props={'3': dict(type='door', kind='lock', id='c2_lock2'),
                   '8': dict(type='flamewall', id='c2_fw_atajo')}),
        (3, 1): dict(base='dfloor', rows=mills_room(),
                     props={'3': dict(type='door', kind='lock', id='c2_lock3'),
                            'x': dict(id='c2_b_gemelos', opens_on='mills:c2_gemelos'),
                            'M': dict(group='c2_gemelos', timer=6000)}),
        # ---- fila 2
        (0, 2): dict(base='dfloor', rows=[
            W20,
            "#..................#",
            "#..####......C.....#",
            "#..#c.4............#",
            "#..####....CC......#",
            "#..........B........",
            "#......L............",
            "#....C.........C...#",
            "#..................#",
            "#.I.....K.......I..#",
            "#..................#",
            W20],
            props={'c': dict(id='c2_key2', item='key'), 'L': dict(id='c2_p1'),
                   '4': dict(type='door', kind='bars', opens_on='plate:c2_p1')}),
        (1, 2): dict(base='dfloor', rows=[
            "#########..#########",
            "#..................#",
            "#..I....U.......I..#",
            "#..................#",
            "#....C........C....#",
            "...................3",
            "...................3",
            "#....C........C....#",
            "#.......K..........#",
            "#..o............o..#",
            "#..................#",
            "#########..#########"],
            props={'3': dict(type='door', kind='lock', id='c2_lock1'), 'U': dict(text='edric')}),
        (2, 2): dict(base='dfloor', rows=[
            "#########..#########",
            "#..............Y...#",
            "#ppppppppxxpppppppp#",
            "#ppppppppxxpppppppp#",
            "#..................#",
            "...................9",
            "...................9",
            "#....o.............#",
            "#.....v.......v....#",
            "#..I............I..#",
            "#..................#",
            W20],
            props={'Y': dict(id='c2_c1'), 'x': dict(id='c2_b_cristal', opens_on='crystal:c2_c1'),
                   '9': dict(type='flamewall', id='c2_fw_este')}),
        (3, 2): dict(base='dfloor', rows=[
            "#########66#########",
            "#..................#",
            "#.I..............I.#",
            "#..................#",
            "#....C........C....#",
            "..........w........#",
            "..............w....#",
            "#....C........C....#",
            "#....w.............#",
            "#..o............o..#",
            "#..................#",
            W20],
            props={'6': dict(type='door', kind='bars', opens_on='clear:cripta:3,2')}),
        # ---- fila 3
        (0, 3): dict(base='dfloor', rows=[
            W20,
            "#..................#",
            "#.I..C......C...I..#",
            "#.......v..........#",
            "#..o...........m...#",
            "#...................",
            "#....c..............",
            "#..........v.......#",
            "#..m...............#",
            "#..C......o...C....#",
            "#..................#",
            W20],
            props={'c': dict(id='c2_map', item='map', appears_on='clear:cripta:0,3')}),
        (1, 3): dict(base='dfloor', rows=[
            "#########11#########",
            "#..................#",
            "#.I..............I.#",
            "#.....i......i.....#",
            "#..................#",
            "....................",
            "....................",
            "#..................#",
            "#..o............o..#",
            "#........P.........#",
            "#........<<........#",
            W20],
            props={'1': dict(type='door', kind='bars', opens_on='torches:vest'), 'i': dict(group='vest'),
                   'P': dict(name='entry')}),
        (2, 3): dict(base='dfloor', rows=[
            W20,
            "#........U.........#",
            "#..i...............#",
            "#..................#",
            "#...pppp....pppp...#",
            "....pppp....pppp...#",
            "....pppp..c.pppp.i.#",
            "#...pppp....pppp...#",
            "#..................#",
            "#..o.....i......o..#",
            "#..m...........m...#",
            W20],
            props={'i': dict(group='c2_fugaz', timer=10000), 'U': dict(text='fugaz'),
                   'c': dict(id='c2_key1', item='key', appears_on='torches:c2_fugaz')}),
        (3, 3): dict(base='dwall', rows=[W20] * 12),
    })

# ------------------------------------------------------------------ TORRE DEL VENDAVAL
# 3 x 4 salas: cada fila es un piso (abajo la planta baja, arriba la cima).
# Los pisos solo se comunican por escaleras ({ sube, } baja).
TW = "####################"
TORRE = dict(
    name='torre', kind='dungeon', cols=3, rows=4, wall='twall', pit='sky',
    screens={
        # ---------------- Planta baja
        (0, 3): dict(base='tfloor', rows=[
            TW,
            "#..c.............M.#",
            "#..................#",
            "#..................#",
            "#....v.............#",
            "#...................",
            "#...................",
            "#..................#",
            "#kkkkkkkkkkkkkkk...#",
            "#kkkkkkkkkkkkkkk...#",
            "#kkkkkkkkkkkkkkk...#",
            TW],
            props={'c': dict(id='t_key1', item='key'), 'M': dict(id='t_m1')},
            objs=[dict(type='wind', x=1, y=1, w=15, h=7, dir='down', strength=230, off_on='mill:t_m1')]),
        (1, 3): dict(base='tfloor', rows=[
            TW,
            "#..I............I..#",
            "#..................#",
            "#......U...........#",
            "#..................#",
            "....................",
            "....................",
            "#..................#",
            "#..o............o..#",
            "#........P.........#",
            "#........<<........#",
            TW],
            props={'U': dict(text='torre_intro'), 'P': dict(name='entry'), '<': dict(spawn='from_torre')},
            objs=[dict(type='wind', x=12, y=1, w=6, h=8, dir='down', strength=110)]),
        (2, 3): dict(base='tfloor', rows=[
            TW,
            "#.........#.......{#",
            "#.........#.......P#",
            "#..m......#........#",
            "#.........#........#",
            "..........3........#",
            "..........3........#",
            "#.........#........#",
            "#..o......#........#",
            "#.........#..o..o..#",
            "#.....m...#........#",
            TW],
            props={'3': dict(type='door', kind='lock', id='t_d1'), '{': dict(spawn='f1_up'), 'P': dict(name='f0_back')}),
        # ---------------- Planta 1
        (0, 2): dict(base='tfloor', rows=[
            TW,
            "#..{......@........#",
            "#..P...............#",
            "#kkkkkkkkkkkkkkkkkk#",
            "#kkkkkkkkkkkkkkkkkk#",
            "#..................5",
            "#.......c..........5",
            "#....@.............#",
            "#..g...K.......g...#",
            "#..................#",
            "#..o............o..#",
            TW],
            props={'{': dict(spawn='f2_up'), 'P': dict(name='f1_back'),
                   'c': dict(id='t_gancho', item='gancho', appears_on='clear:torre:0,2'),
                   '5': dict(type='door', kind='bars', ambush=True)}),
        (1, 2): dict(base='tfloor', rows=[
            TW,
            "#.....kkkkkk.......#",
            "#.....kkkkkk....c..#",
            "#...Y.kkkkkk.......#",
            "#.....kkkkkk.......#",
            "......xxxxxx........",
            "......xxxxxx........",
            "#.....kkkkkk.......#",
            "#..o..kkkkkk...m...#",
            "#..g..kkkkkk.......#",
            "#.....kkkkkk.......#",
            TW],
            props={'Y': dict(id='t_c1'), 'x': dict(id='t_puente', opens_on='crystal:t_c1'),
                   'c': dict(id='t_map', item='map')}),
        (2, 2): dict(base='tfloor', rows=[
            TW,
            "#..................#",
            "#..g...........g...#",
            "#..................#",
            "#.......o..o.......#",
            "...................#",
            "...................#",
            "#..................#",
            "#....m.........m...#",
            "#................P.#",
            "#.................}#",
            TW],
            props={'P': dict(name='f1_up'), '}': dict(spawn='f0_back')}),
        # ---------------- Planta 2
        (0, 1): dict(base='tfloor', rows=[
            TW,
            "#..}kkkkkkkkkkk....#",
            "#..P.kkk..@kkkk....#",
            "#....kkk...kkkk.@..#",
            "#....kkkkkkkkkk....#",
            "#....kkkkkkkkkk.....",
            "#....kkkkkkkkkk.....",
            "#....kkkkkkkkkk....#",
            "#..o.kkkkkkkkkk.g..#",
            "#....kkkkkkkkkk....#",
            "#....kkkkkkkkkk....#",
            TW],
            props={'}': dict(spawn='f1_back'), 'P': dict(name='f2_up')},
            objs=[dict(type='wind', x=8, y=2, w=3, h=2, dir='down', strength=80)]),
        (1, 1): dict(base='tfloor', rows=[
            TW,
            "#..................#",
            "#..g...............#",
            "#....kkkkkkkkkk....#",
            "#....kkkkkkkkkk....#",
            ".....kkk.c..kkk.@..4",
            ".....kkk....kkk....4",
            "#....kkkkkkkkkk....#",
            "#....kkkkkkkkkk....#",
            "#..................#",
            "#..o...........g...#",
            TW],
            props={'c': dict(id='t_key2', item='key'), '4': dict(type='door', kind='lock', id='t_d2')}),
        (2, 1): dict(base='tfloor', rows=[
            TW,
            "#kkkkkkkkkkkkk....{#",
            "#kkkkkkkkkkkkk....P#",
            "#kkkkkkkkkkkkk.....#",
            "#..............c...#",
            ".......@....@......#",
            "...................#",
            "#..................#",
            "#kkkkkkkkkkkkk.....#",
            "#kkkkkkkkkkkkk.....#",
            "#kkkkkkkkkkkkk.....#",
            TW],
            props={'c': dict(id='t_bosskey', item='bossKey'), '{': dict(spawn='f3_up'), 'P': dict(name='f2_back')},
            objs=[dict(type='wind', x=0, y=4, w=11, h=4, dir='left', strength=190)]),
        # ---------------- Cima
        (0, 0): dict(base='tfloor', rows=[TW] * 12),
        (1, 0): dict(base='tfloor', rows=[
            TW,
            "#kkkkkkkkkkkkkkkkkk#",
            "#k................k#",
            "#k..@..........@..k#",
            "#k................k#",
            "#k.......Z.........6",
            "#k.................6",
            "#k................k#",
            "#k..@..........@..k#",
            "#k................k#",
            "#kkkkkkkkkkkkkkkkkk#",
            TW],
            props={'Z': dict(kind='grifo'), '6': dict(type='door', kind='bars', ambush=True)}),
        (2, 0): dict(base='tfloor', rows=[
            TW,
            "#..............P.}.#",
            "#..g...............#",
            "#..................#",
            "#..................#",
            "2..................#",
            "2..................#",
            "#..................#",
            "#kkkkk.......kkkkkk#",
            "#kkkkk...g...kkkkkk#",
            "#kkkkk.......kkkkkk#",
            TW],
            props={'2': dict(type='door', kind='boss', id='t_boss'), 'P': dict(name='f3_up'), '}': dict(spawn='f2_back')},
            objs=[dict(type='wind', x=6, y=3, w=7, h=5, dir='down', strength=120)]),
    })


# ------------------------------------------------------------------ construcción
def build(spec):
    rng = random.Random(hash(spec['name']) & 0xffff if False else len(spec['name']) * 97)
    W, H = spec['cols'] * SW, spec['rows'] * SH
    dungeon = spec['kind'] == 'dungeon'
    ch = [[' '] * W for _ in range(H)]
    scr = {}
    for (sc, sr), s in spec['screens'].items():
        assert len(s['rows']) == SH, (spec['name'], sc, sr, len(s['rows']))
        for j, row in enumerate(s['rows']):
            assert len(row) == SW, (spec['name'], sc, sr, j, len(row), row)
            for i, c in enumerate(row):
                ch[sr * SH + j][sc * SW + i] = c
    def S(x, y):
        return spec['screens'][(x // SW, y // SH)]

    def inb(x, y):
        return 0 <= x < W and 0 <= y < H

    # --- terreno por celda
    ter = [[None] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            c, s = ch[y][x], S(x, y)
            t = TERRAIN.get(c)
            if t == 'base': t = s['base']
            if t == 'wall' and dungeon: t = spec.get('wall', 'dwall')
            if t == 'pit' and spec.get('pit') == 'sky': t = 'sky'
            ter[y][x] = t
    for y in range(H):
        for x in range(W):
            if ter[y][x] is not None: continue
            c, s = ch[y][x], S(x, y)
            pr = s.get('props', {}).get(c, {})
            if 'ground' in pr:
                ter[y][x] = pr['ground']
            elif c in SOLID_CHARS:
                ter[y][x] = s['base']
            else:
                cnt = Counter()
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if inb(x + dx, y + dy) and ter[y + dy][x + dx] in WALK:
                        cnt[ter[y + dy][x + dx]] += 1
                ter[y][x] = cnt.most_common(1)[0][0] if cnt else s['base']

    def mask(x, y, other):
        m = 0
        for k, (dx, dy) in NB.items():
            if inb(x + dx, y + dy) and other(ter[y + dy][x + dx]):
                m |= BITS[k]
        return canon(m)

    ground = [0] * (W * H)
    for y in range(H):
        for x in range(W):
            t = ter[y][x]
            if t == 'grass':
                name = rng.choices(['grass0', 'grass1', 'grass2', 'grass3'], [5, 4, 4, 1])[0]
            elif t == 'fgrass':
                m = mask(x, y, lambda o: o == 'grass')
                name = f'fgrass_g:{m}' if m else rng.choice(['fgrass0', 'fgrass1', 'fgrass2'])
            elif t == 'path':
                m = mask(x, y, lambda o: o in ('grass', 'fgrass', 'water'))
                nf = sum(1 for dx, dy in NB.values() if inb(x + dx, y + dy) and ter[y + dy][x + dx] == 'fgrass')
                ng = sum(1 for dx, dy in NB.values() if inb(x + dx, y + dy) and ter[y + dy][x + dx] == 'grass')
                name = f"path_{'f' if nf > ng else 'g'}:{m}"
            elif t == 'water':
                name = f"water_g:{mask(x, y, lambda o: o != 'water')}"
            elif t == 'flag':
                name = rng.choices(['flag0', 'flag1', 'flag2'], [5, 3, 2])[0]
            elif t in ('wall', 'cwall', 'dwall', 'twall'):
                below = ter[y + 1][x] if inb(x, y + 1) else t
                name = t + ('_top' if below == t else '_front')
            elif t == 'tfloor':
                name = rng.choices(['tfloor0', 'tfloor1', 'tfloor2'], [5, 4, 1])[0]
            elif t == 'sky':
                above = ter[y - 1][x] if inb(x, y - 1) else 'sky'
                name = rng.choice(['sky', 'sky1']) if above == 'sky' else 'sky_edge'
            elif t == 'dfloor':
                name = rng.choices(['dfloor0', 'dfloor1', 'dfloor2'], [5, 4, 1])[0]
            elif t == 'dred':
                name = 'dfloor3'
            elif t == 'pit':
                name = 'pit' if (inb(x, y - 1) and ter[y - 1][x] == 'pit') else 'pit_edge'
            else:
                name = t   # stairs_down / stairs_up
            ground[y * W + x] = IDX[name] + 1

    # --- objetos y capa sólida
    solid = [0] * (W * H)
    objs = []
    BL = IDX['blocker'] + 1

    def add(typ, x, y, w=1, h=1, name='', **props):
        o = dict(id=len(objs) + 1, name=name, type=typ, x=x * TS, y=y * TS, width=w * TS, height=h * TS,
                 rotation=0, visible=True)
        pl = []
        for k, v in props.items():
            if v is None: continue
            pt = 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) else 'float' if isinstance(v, float) else 'string'
            pl.append(dict(name=k, type=pt, value=v))
        if pl: o['properties'] = pl
        objs.append(o)

    seen = set()

    def group(x, y, c):
        """Celdas contiguas con el mismo carácter -> rectángulo."""
        x1 = x
        while inb(x1 + 1, y) and ch[y][x1 + 1] == c and (x1 + 1) // SW == x // SW: x1 += 1
        y1 = y
        while inb(x, y1 + 1) and ch[y1 + 1][x] == c and (y1 + 1) // SH == y // SH: y1 += 1
        for yy in range(y, y1 + 1):
            for xx in range(x, x1 + 1):
                seen.add((xx, yy))
        return x1 - x + 1, y1 - y + 1

    for y in range(H):
        for x in range(W):
            c, s = ch[y][x], S(x, y)
            if c in SOLID_CHARS: solid[y * W + x] = BL
            if (x, y) in seen or c in TERRAIN and c not in '><xGA{}O': continue
            pr = dict(s.get('props', {}).get(c, {}))
            pr.pop('ground', None)
            uid = f"{spec['name']}:{x},{y}"
            if c in 'Tt':
                add('tree', x, y, sprite=s['trees'][0 if c == 'T' else 1])
            elif c in SCENERY:
                add('deco', x, y, sprite=SCENERY[c])
            elif c == 'U':
                if 'text' in pr: add('sign', x, y, sprite='statue', text=pr['text'])
                else: add('deco', x, y, sprite='statue')
            elif c == 'H':
                add('house', x, y, 4, 2, sprite='house_a' if (x + y) % 2 == 0 else 'house_b')
            elif c == 'G':
                w, h = group(x, y, 'G')
                add('gate', x, y, w, h, sprite='gate', text='gate')
            elif c == 'a':
                w, h = group(x, y, 'a')
                add('deco', x, y, w, h, sprite='altar')
            elif c == '>':      # entrada a una mazmorra (por defecto, la Cripta bajo el arco)
                if pr.get('arch', True): add('arch', x - 1, y - 2, 3, 3, sprite='arch')
                add('warp', x, y, to=pr.get('to', 'cripta'), spawn=pr.get('spawn', 'entry'))
            elif c == '<':      # salida de la mazmorra al supramundo
                w, h = group(x, y, '<')
                add('warp', x, y, w, h, to='overworld', spawn=pr.get('spawn', 'from_cripta'))
            elif c in '{}':     # escaleras entre pisos del mismo mapa
                add('warp', x, y, to=pr.get('to', spec['name']), spawn=pr['spawn'])
            elif c == 'O':      # edificio grande (la torre del supramundo)
                w, h = group(x, y, 'O')
                add('deco', x, y, w, h, sprite=pr.get('sprite', 'tower'))
            elif c == 'x':
                w, h = group(x, y, 'x')
                add('bridge', x, y, w, h, **pr)
            elif c in 'PQ':
                add('spawn', x, y, name=pr.get('name', 'start'))
            elif c in ENEMY:
                add('enemy', x, y, kind=ENEMY[c])
            elif c == 'Z':
                add('boss', x, y, kind=pr.get('kind', 'boss'))
            elif c in 'iI':
                add('torch', x, y, id=pr.get('id', uid), lit=(c == 'I'), group=pr.get('group'), timer=pr.get('timer'))
            elif c == 'n':      # farolillo de la Vigilia (se enciende con Brasa)
                add('torch', x, y, id=pr.get('id', uid), lit=False, group=pr.get('group'), sprite='lantern')
            elif c == 'M':      # molino de viento (interruptor de Vendaval)
                add('windmill', x, y, id=pr.get('id', uid), group=pr.get('group'), timer=pr.get('timer'))
            elif c == 'd':      # objeto de misión tirado en el suelo
                add('qitem', x, y, id=pr.get('id', uid), item=pr.get('item'))
            elif c in SIMPLE:
                pr.setdefault('id', uid)
                add(SIMPLE[c], x, y, **pr)
            elif c.isdigit():
                typ = pr.pop('type')
                w, h = group(x, y, c) if typ in ('door', 'flamewall') else (1, 1)
                pr.setdefault('id', uid)
                add(typ, x, y, w, h, **pr)
            elif c in 'hA':
                pass
            else:
                raise SystemExit(f'carácter desconocido {c!r} en {uid}')

    # Objetos extra definidos por rectángulo (corrientes de viento...), en casillas de la pantalla
    for (sc, sr), s in spec['screens'].items():
        for ob in s.get('objs', []):
            ob = dict(ob)
            typ, ox, oy = ob.pop('type'), ob.pop('x'), ob.pop('y')
            w, h = ob.pop('w', 1), ob.pop('h', 1)
            ob.setdefault('id', f"{spec['name']}:{sc * SW + ox},{sr * SH + oy}")
            add(typ, sc * SW + ox, sr * SH + oy, w, h, **ob)

    tiles = [dict(id=int(k), properties=[dict(name=n, type='bool', value=v) for n, v in pr.items()])
             for k, pr in META['props'].items()]
    def layer(i, name, data):
        return dict(id=i, name=name, type='tilelayer', width=W, height=H, x=0, y=0, opacity=1, visible=True, data=data)

    m = dict(type='map', version='1.10', tiledversion='1.10.2', orientation='orthogonal', renderorder='right-down',
             width=W, height=H, tilewidth=TS, tileheight=TS, infinite=False, compressionlevel=-1,
             nextlayerid=4, nextobjectid=len(objs) + 1,
             properties=[dict(name='kind', type='string', value=spec['kind']),
                         dict(name='screen_w', type='int', value=SW), dict(name='screen_h', type='int', value=SH)],
             tilesets=[dict(firstgid=1, name='tiles', image='../tilesets/tiles.png', imagewidth=META['width'],
                            imageheight=META['height'], tilewidth=TS, tileheight=TS, margin=META['margin'],
                            spacing=META['spacing'], columns=META['columns'], tilecount=META['count'], tiles=tiles)],
             layers=[layer(1, 'ground', ground), layer(2, 'solid', solid),
                     dict(id=3, name='objects', type='objectgroup', draworder='topdown', x=0, y=0, opacity=1,
                          visible=True, objects=objs)])
    os.makedirs(MAPS, exist_ok=True)
    with open(os.path.join(MAPS, spec['name'] + '.json'), 'w') as f:
        json.dump(m, f, separators=(',', ':'))
    print(spec['name'], f'{W}x{H}', len(objs), 'objetos')
    return m


def preview(m, name):
    from PIL import Image
    sheet = Image.open(os.path.join(HERE, '..', 'assets', 'tilesets', 'tiles.png'))
    W, H = m['width'], m['height']
    im = Image.new('RGB', (W * TS, H * TS))
    for i, g in enumerate(m['layers'][0]['data']):
        t = g - 1
        sx, sy = 1 + (t % 16) * 66, 1 + (t // 16) * 66
        im.paste(sheet.crop((sx, sy, sx + TS, sy + TS)), ((i % W) * TS, (i // W) * TS))
    spr = os.path.join(HERE, '..', 'assets', 'sprites')
    FR = dict(enemy=(64, 64), torch=(64, 96), chest=(64, 64), crystal=(64, 64), plate=(64, 64), fog=(64, 64), npc=(96, 96))
    objs = sorted(m['layers'][2]['objects'], key=lambda o: o['y'] + o['height'])
    for o in objs:
        p = {q['name']: q['value'] for q in o.get('properties', [])}
        key = p.get('sprite') or {'enemy': p.get('kind'), 'npc': 'npc_' + p.get('who', ''), 'door': {'bars': 'bars', 'lock': 'lockdoor', 'boss': 'bossdoor'}.get(p.get('kind'))}.get(o['type'], o['type'])
        fn = os.path.join(spr, f'{key}.png')
        if not os.path.exists(fn) or p.get('hidden') or o['type'] in ('bridge',): continue
        s = Image.open(fn)
        fw, fh = FR.get(o['type'], s.size)
        if o['type'] == 'torch' and p.get('lit'): s = s.crop((fw, 0, fw * 2, fh))
        else: s = s.crop((0, 0, fw, fh))
        if o['type'] == 'door':
            for yy in range(o['height'] // TS):
                for xx in range(o['width'] // TS):
                    im.paste(s, (o['x'] + xx * TS, o['y'] + yy * TS), s)
            continue
        x = o['x'] + o['width'] // 2 - fw // 2
        y = o['y'] + o['height'] - fh + (12 if o['type'] in ('tree',) else 0)
        im.paste(s, (x, y), s)
    im.save(os.path.join(HERE, f'preview_{name}.png'))


if __name__ == '__main__':
    for spec in (OVERWORLD, CRIPTA, TORRE):
        m = build(spec)
        if '--preview' in sys.argv:
            preview(m, spec['name'])
