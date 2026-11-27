import json
FACE=(420,300,720,680)  # x1,y1,x2,y2 dans l'espace 1333x2000
W,H=1080,1350
crops={
 'full':(0,150,1333),
 'faceleft':(333,200,1000),
 'faceright':(0,200,900),
 'tight':(170,250,1000),
}
def face_out(c):
    x0,y0,w=c; s=W/w
    return [(FACE[0]-x0)*s,(FACE[1]-y0)*s,(FACE[2]-x0)*s,(FACE[3]-y0)*s]
# (crop, card box x,y,w,h, style, tag, text html)
slides=[
 ('full',(60,800,960,430),'petrol','MON MOOD QUAND…',"Je prends deux secondes pour réaliser tout ce que j'ai accompli <span class='y'>ces derniers jours…</span>"),
 ('faceleft',(480,640,550,560),'white','BUSINESS',"Quand je vois mon activité prendre <b>une nouvelle dimension</b> et mes projets prendre forme."),
 ('tight',(60,820,960,400),'petrol','AFTERWORK',"Quand je réunis des femmes ambitieuses et que je vois <span class='y'>les connexions se créer.</span>"),
 ('faceright',(40,600,420,640),'yellow','VENTE',"Quand un prospect LinkedIn devient client <b>dès le premier rendez-vous.</b> 🥊"),
 ('full',(60,820,960,400),'white','AUDIT',"Quand je réalise que mon expertise a de la valeur et que j'ose enfin <b>la vendre à sa juste place.</b>"),
 ('faceleft',(480,640,550,520),'petrol','MES GARÇONS',"Quand je retrouve mes garçons et que je me rappelle <span class='y'>pourquoi je construis tout ça.</span>"),
 ('faceright',(40,640,420,560),'yellow','CONFIANCE',"Quand je doute encore de moi, mais que <b>je fonce quand même.</b>"),
 ('tight',(60,820,960,400),'yellow','PERSO',"Quand je prends aussi le temps de créer, de rire et de profiter, <b>sans objectif à atteindre.</b>"),
 ('full',(60,720,960,520),'petrol','ET FINALEMENT…',"Quand je réalise que je construis une vie qui me ressemble.<div class='sub'>Et que, malgré les doutes, je n'ai pas fini de surprendre <span class='y'>la personne que je deviens.</span></div>"),
]
def inter(a,b,m=30):
    return not (a[2]+m<b[0] or b[2]+m<a[0] or a[3]+m<b[1] or b[3]+m<a[1])
out=[]
for i,(c,(x,y,w,h),st,tag,txt) in enumerate(slides,1):
    f=face_out(crops[c]); card=(x,y-70,x+w,y+h)  # inclut l'étiquette au-dessus
    assert not inter(f,card), f'slide {i} touche le visage {f} {card}'
    x0,y0,cw=crops[c]; s=W/cw
    bg=f"background-image:url('photo_hd.jpg');background-size:{1333*s:.0f}px {2000*s:.0f}px;background-position:{-x0*s:.0f}px {-y0*s:.0f}px"
    fs = 46 if w<500 else (50 if w<600 else 56)
    if i==1: fs=66
    out.append(f"""<div id="c{i}" class="frame" style="{bg}"><div class="shade"></div>
 <div class="card {st}" style="left:{x}px;top:{y}px;width:{w}px;font-size:{fs}px"><div class="tag {st}">{tag}</div>{txt}</div>
 <div class="num">{i}/9</div>{'<div class="swipe">→</div>' if i<9 else '<div class="swipe" style="font-size:26px;width:auto;padding:0 22px;border-radius:30px">@PUNCHTAVISIBILITE</div>'}</div>""")
html=open('tpl.html').read().replace('%%SLIDES%%','\n'.join(out))
open('carrousel.html','w').write(html); print('ok, aucun texte sur le visage')
