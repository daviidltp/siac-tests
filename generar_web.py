"""Genera la web de tests (GitHub Pages) desde ../parcial2/test_*.json. Solo modo estudio, 20 preguntas por intento."""
import json, html
from pathlib import Path
H = Path(__file__).parent; SRC = H.parent / 'parcial2'
tpl = (H / 'plantilla_web.html').read_text()
def dump(o): return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
def page(d, name):
    (H / name).write_text(tpl.replace('__DATA__', dump(d)).replace('__TITLE__', html.escape('SIAC · ' + d['titulo'])))
T = [('t06','Envenenamiento de datos y puertas traseras'),('t07','Defensas frente a ataques adversarios'),
     ('t08','Robo de modelos, inversión e inferencia de pertenencia'),('t09','Verificación, validación adversaria y red teaming'),
     ('t10','Sesgo y métricas de equidad'),('t11','Calibración y ampliación de datos'),('t12','Privacidad diferencial'),
     ('t13','IA explicable'),('t14_15','Auditoría y gobernanza, sin normativa ni lo que sale en otros temas'),
     ('t14','Auditoría y aseguramiento, con normativa'),('t15','Gobernanza, con normativa')]
P = [('p03','BadNets, Poison Frogs y Neural Cleanse'),('p04','Inferencia de pertenencia y robo de modelos'),
     ('p05','Sesgo y equidad en Adult'),('p06','LIME y SHAP'),('p07','Aprendizaje federado y agregación robusta')]
data = {k: json.loads((SRC / f'test_{k}.json').read_text()) for k, _ in T + P}
for k in data:
    d = dict(data[k]); d.pop('n', None); page(d, f'temas/{k}.html')
# Simulación: 15 de teoría (T06-T13 y T14-15) y 15 de prácticas.
SIM_T = ['t06','t07','t08','t09','t10','t11','t12','t13','t14_15']
grupos, qs = [], []
for k in SIM_T: grupos.append({'id':k,'tipo':'t','base':2 if k=='t14_15' else 1})
for k,_ in P: grupos.append({'id':k,'tipo':'p','base':3})
for g in grupos: qs += [dict(q, g=g['id']) for q in data[g['id']]['preguntas']]
page({'titulo':'Simulación de examen','sobre':'30 preguntas: 15 de teoría (de una a dos por tema, de T06 a T15) y 15 de prácticas (unas tres por práctica), al azar en cada intento.',
      'preguntas':qs,'grupos':grupos,'extraT':5,'total':30}, 'simulacro.html')
def li(href,a,b,n=None):
    c = f'<span class="n">{n}</span>' if n else ''
    return f'<li><a href="{href}"><b>{a}</b><span class="d">{b}</span>{c}</a></li>'
def name(k): return data[k]['titulo']
def cnt(k): x=len(data[k]['preguntas']); return f'20 de {x} preguntas' if x>20 else f'{x} preguntas'
teo = ''.join(li(f'temas/{k}.html', name(k), b, cnt(k)) for k,b in T)
pra = ''.join(li(f'temas/{k}.html', name(k), b, cnt(k)) for k,b in P)
p1 = ''.join(li(f'temas/{k}.html', f'Tema {k[2]}', b) for k,b in [('t02','¿Qué es un SIAC?'),('t03','Ciclo de vida'),('t04','Superficie de ataque y fronteras de confianza'),('t05','Modelo adversario y evasión')]) + li('parcial1/index.html','T02–T07 y P01–P04','Banco completo del primer parcial')
css = (H/'index.css').read_text()
(H/'index.html').write_text(f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SIAC · Tests</title><style>{css}</style></head><body>
<div class="eyebrow">Sistemas de IA Ciberseguros · Parcial 2</div><h1>Tests</h1><p class="lede">Cada intento saca 20 preguntas al azar del banco del tema, con tres opciones. Al pulsar una se corrige al momento y sale la explicación.</p>
<h2>Teoría</h2><ul>{teo}</ul><h2>Prácticas</h2><ul>{pra}</ul>
<h2>Simulación de examen</h2><ul>{li('simulacro.html','30 preguntas','15 de teoría y 15 de prácticas, repartidas entre todos los temas y prácticas')}</ul>
<h2>Parcial 1</h2><ul>{p1}</ul></body></html>''')
print('ok', len(qs))
