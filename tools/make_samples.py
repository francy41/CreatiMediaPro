"""Genera las muestras visuales (SVG) de cada servicio con marcas ficticias. Uso: python tools/make_samples.py"""
import math, random
random.seed(3)
F="Inter,'Segoe UI',Roboto,Arial,sans-serif"
W,H=900,600
def T(x,y,s,t,fill="#fff",w=800,a="start",ls=0,op=1,extra=""): return f'<text x="{x}" y="{y}" font-family="{F}" font-size="{s}" font-weight="{w}" fill="{fill}" text-anchor="{a}" letter-spacing="{ls}" opacity="{op}" {extra}>{t}</text>'
def R(x,y,w,h,fill,rx=0,extra=""): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" {extra}/>'
def C(x,y,r,fill,extra=""): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {extra}/>'
def svg(body,defs="",w=W,h=H,bg="#0f0636"): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}<linearGradient id="gy" x1="0" x2="1"><stop offset="0" stop-color="#ff3d8b"/><stop offset="1" stop-color="#ffc21a"/></linearGradient></defs><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>'
def LG(i,a,b,x2=1,y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
def wave(x,y,n,step,maxh,fill,seed=1,w=None):
    random.seed(seed); w=w or step*.6
    return "".join(R(x+i*step,y-h/2,w,h,fill,w/2) for i in range(n) for h in [maxh*(.15+.85*abs(math.sin(i*.31+seed)*math.cos(i*.13)))*random.uniform(.7,1)])
def browser(x,y,w,h,inner,url="cafeaurora.com",bg="#fff"):
    return R(x,y,w,h,bg,16)+R(x,y,w,34,"#e8e4f5",16)+R(x,y+20,w,14,"#e8e4f5")+C(x+20,y+17,5,"#ff5f57")+C(x+38,y+17,5,"#ffbd2e")+C(x+56,y+17,5,"#28c840")+R(x+80,y+8,w-110,18,"#fff",9)+T(x+94,y+21,11,url,"#6b5a99",600)+f'<g transform="translate({x} {y+34})">{inner}</g>'
def phone(x,y,w,h,inner,bg="#120a3a"):
    return R(x,y,w,h,"#05010f",40)+f'<clipPath id="ph{x}"><rect x="{x+8}" y="{y+8}" width="{w-16}" height="{h-16}" rx="32"/></clipPath><g clip-path="url(#ph{x})"><rect x="{x+8}" y="{y+8}" width="{w-16}" height="{h-16}" fill="{bg}"/><g transform="translate({x+8} {y+8})">{inner}</g></g>'+R(x+w/2-34,y+14,68,8,"#05010f",4)
S={}
# 1 LOGO
d=LG("a","#ff8a3d","#ffd23f")
def mark(cx,cy,r,main,acc):
    return C(cx,cy,r,main)+f'<path d="M{cx-r*.55} {cy+r*.1}h{r*1.1}v{r*.1}a{r*.55} {r*.55} 0 0 1 -{r*1.1} 0z" fill="{acc}"/>'+f'<path d="M{cx+r*.55} {cy+r*.2}h{r*.28}a{r*.18} {r*.18} 0 0 1 0 {r*.36}h-{r*.28}" fill="none" stroke="{acc}" stroke-width="{r*.1}"/>'+C(cx,cy-r*.42,r*.3,acc)+"".join(f'<path d="M{cx+i*r*.22} {cy-r*.05}q-{r*.1} -{r*.14} 0 -{r*.28}" fill="none" stroke="{acc}" stroke-width="{r*.06}" stroke-linecap="round"/>' for i in (-1,0,1))
b=R(0,0,W,H,"#fff7ec")+T(450,56,16,"IDENTIDAD VISUAL · CAFÉ AURORA","#a0561a",800,"middle",4)
b+=R(40,90,520,300,"#fff",24,'stroke="#f0e0c8"')+mark(190,240,80,"#c8501b","#fff3df")+T(300,225,64,"Aurora","#3b1d0a",900)+T(302,275,17,"CAFÉ DE ESPECIALIDAD","#c8501b",700,"start",3)
b+=R(580,90,280,140,"#3b1d0a",24)+mark(660,160,44,"#ffb347","#3b1d0a")+T(715,172,34,"Aurora","#fff3df",900)
b+=R(580,250,280,140,"#c8501b",24)+mark(660,320,44,"#fff3df","#c8501b")+T(715,332,34,"Aurora","#fff3df",900)
for i,(c,n_) in enumerate([("#c8501b","Terracota"),("#3b1d0a","Espresso"),("#ffb347","Ámbar"),("#fff3df","Crema")]): b+=R(40+i*215,420,195,110,c,18,'stroke="#f0e0c8"')+T(56+i*215,512,16,n_,"#fff" if i<2 else "#3b1d0a",800)
b+=T(450,570,13,"Logo principal · versiones · paleta · tipografías · manual de uso","#a0561a",600,"middle")
S["logo"]=svg(b)
# 2 FLYER (animado)
d=LG("fb","#2a0a6e","#07021a",0,1)
flyer=R(0,0,600,600,"url(#fb)")+"".join(f'<rect x="-40" y="-8" width="760" height="6" fill="{c}" opacity=".55" transform="rotate({a} 300 300)"><animateTransform attributeName="transform" type="rotate" from="{a} 300 300" to="{a+360} 300 300" dur="{dur}s" repeatCount="indefinite"/></rect>' for a,dur,c in [(20,9,"#ff3d8b"),(80,13,"#ffc21a"),(140,11,"#6ee7ff")])
flyer+=C(300,250,150,"none",'stroke="#ff3d8b" stroke-width="3"><animate attributeName="r" values="120;190;120" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="3s" repeatCount="indefinite"/></circle><circle cx="300" cy="250" r="95" fill="#ff3d8b" opacity=".9"/><circle cx="300" cy="250" r="95" fill="none" stroke="#ffc21a" stroke-width="3" transform="scale(1)"').replace('transform="scale(1)"','')
flyer+=T(300,282,92,"NEON","#fff",900,"middle",-3)+T(300,372,92,"NIGHT","#ffc21a",900,"middle",-3)
flyer+=f'<g><animate attributeName="opacity" values="1;.55;1;1;.7;1" dur="2.4s" repeatCount="indefinite"/>'+T(300,420,20,"SÁB 14 FEB · 23:00 H","#fff",800,"middle",6)+'</g>'
flyer+=R(110,452,380,56,"#ffc21a",28)+T(300,488,26,"DJ KAIROS + INVITADOS","#1a0a5e",900,"middle")+T(300,548,16,"SALA ECLIPSE · ENTRADA GRATIS ANTES DE 00:30","#c9b8ff",700,"middle",1)
b=R(0,0,W,H,"#07021a")+f'<g transform="translate(150 0)">{flyer}</g>'+T(60,300,13,"MUESTRA","#ffc21a",800,"start",4,1,'transform="rotate(-90 60 300)"')+T(850,300,13,"ANIMADA · 24 H","#ff7ab5",800,"start",4,1,'transform="rotate(90 850 300)"')
S["flyer"]=svg(b,d)
# 3 MUSICA
b=R(0,0,W,H,"#12063f")+C(180,150,260,"#ff3d8b",'opacity=".12"')+R(70,90,760,420,"#1d0b66",30,'stroke="#fff" stroke-opacity=".15"')
b+=R(110,130,180,180,"url(#cv)",24)+T(200,225,64,"♫","#fff",900,"middle")+T(320,170,15,"MÚSICA PERSONALIZADA","#ffc21a",800,"start",4)+T(320,215,44,"Pop veraniego","#fff",900)+T(320,248,18,"Para el spot de Heladería Lola · 112 BPM","#c9b8ff",600)
b+=wave(110,390,60,12.5,120,"#ff7ab5",2)+R(110,380,380,20,"#12063f",0,'opacity="0"')+f'<rect x="110" y="320" width="3" height="140" fill="#ffc21a"/>'
b+=R(110,470,660,6,"#ffffff22",3)+R(110,470,260,6,"url(#gy)",3)+C(370,473,8,"#fff")+T(110,500,13,"0:07","#c9b8ff",600)+T(770,500,13,"0:18","#c9b8ff",600,"end")
b+=C(700,200,38,"url(#gy)")+'<path d="M690 182v36l30-18z" fill="#1a0a5e"/>'
S["musica"]=svg(b,LG("cv","#ff3d8b","#6a3cf0"))
# 4 SPOT
b=R(0,0,W,H,"#1a0836")+C(180,300,190,"#ff3d8b",'opacity=".18"')+R(120,150,120,210,"#ffc21a",60)+R(150,375,60,10,"#ffc21a")+R(165,385,30,60,"#ffc21a")+R(110,440,160,14,"#ffc21a",7)+"".join(R(135,170+i*26,90,6,"#1a0836",3) for i in range(6))
b+=R(116,98,128,34,"#e11d48",17)+T(180,122,20,"ON AIR","#fff",900,"middle",4)
b+=T(330,140,15,"SPOT DE RADIO · 30 S","#ffc21a",800,"start",4)+wave(330,230,40,12,100,"url(#gy)",5)
for i,(t,c) in enumerate([("[0-5 s] Efecto de apertura + voz: «¿Sin plan para el finde?»","#fff"),("[5-20 s] Beneficio: «Helados artesanales, 2x1 los viernes»","#fff"),("[20-30 s] Cierre: «Heladería Lola. Dulce de verdad.»","#ffc21a")]): b+=R(330,300+i*62,500,50,"#ffffff12",12)+T(348,331+i*62,16,t,c,600)
S["spot"]=svg(b)
# 5 WEB
inner=R(0,0,780,400,"#fff7ec")+R(0,0,780,56,"#fff")+mark(40,28,16,"#c8501b","#fff3df")+T(64,34,18,"Aurora","#3b1d0a",900)+"".join(T(430+i*85,34,13,t,"#3b1d0a",700) for i,t in enumerate(["Carta","Reservas","Local","Contacto"]))+R(660,16,90,28,"#c8501b",14)+T(705,35,12,"Reservar","#fff",800,"middle")
inner+=T(50,130,44,"El café que empieza","#3b1d0a",900)+T(50,180,44,"tu mañana.","#c8501b",900)+T(50,214,16,"Tostado artesanal · Desayunos · Brunch de fin de semana","#6b4a30",600)+R(50,236,150,44,"#c8501b",22)+T(125,264,16,"Ver la carta","#fff",800,"middle")+R(212,236,170,44,"#fff",22,'stroke="#c8501b"')+T(297,264,16,"Reservar mesa","#c8501b",800,"middle")
inner+=C(600,170,110,"#ffd9a8")+C(600,170,78,"#c8501b")+C(600,170,52,"#3b1d0a")+C(600,170,40,"#f3c58a")+"".join(R(50+i*245,310,225,70,"#fff",16,'stroke="#f0e0c8"')+T(66+i*245,340,15,t,"#3b1d0a",800)+T(66+i*245,362,12,u,"#6b4a30",600) for i,(t,u) in enumerate([("☕ Café de origen","Desde 2,20 €"),("🥐 Desayunos","Todo el día"),("📍 Calle Sol 12","Lun-Dom 8-20 h")]))
b=R(0,0,W,H,"#1a0a5e")+browser(60,50,780,500,inner)
S["web"]=svg(b)
# 6 AUTO
b=R(0,0,W,H,"#0b0a33")+"".join(C(x,y,2,"#ffffff33") for x in range(30,900,60) for y in range(30,600,60))
nodes=[(120,300,"📝","Cliente rellena\nel formulario","#6a3cf0"),(340,170,"💬","WhatsApp de\nbienvenida","#25d366"),(340,430,"📇","Se guarda en\nel CRM","#ff3d8b"),(570,300,"🏷️","Etiqueta y\nseguimiento","#ffc21a"),(780,300,"📅","Cita agendada\nautomática","#22c55e")]
for (x1,y1,*_),(x2,y2,*_) in [(nodes[0],nodes[1]),(nodes[0],nodes[2]),(nodes[1],nodes[3]),(nodes[2],nodes[3]),(nodes[3],nodes[4])]:
    b+=f'<path d="M{x1+46} {y1} C{(x1+x2)/2} {y1},{(x1+x2)/2} {y2},{x2-46} {y2}" fill="none" stroke="#ffffff55" stroke-width="3" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" from="32" to="0" dur="1.4s" repeatCount="indefinite"/></path>'
for x,y,e,t,c in nodes:
    b+=R(x-46,y-46,92,92,c,26)+T(x,y+14,40,e,"#fff",800,"middle")
    for i,l in enumerate(t.split("\n")): b+=T(x,y+74+i*20,15,l,"#fff",700,"middle")
b+=T(450,60,16,"AUTOMATIZACIÓN · LEAD A CITA EN SEGUNDOS","#ffc21a",800,"middle",4)+T(450,560,14,"Sin tocar nada: responde, clasifica y agenda por ti 24/7","#c9b8ff",600,"middle")
S["auto"]=svg(b)
# 7 PORTADA
covers=[("#ff3d8b","#6a3cf0","MEDIANOCHE","KAIROS"),("#ffc21a","#ff3d8b","VERANO 99","LUNA &amp; MAR"),("#0ea5e9","#1a0a5e","DEEP FOCUS","NODO")]
b=R(0,0,W,H,"#0d0540")
for i,(c1,c2,t,a_) in enumerate(covers):
    x=50+i*285; b+=R(x,110,260,260,f"url(#c{i})",14)+T(x+130,215,30,t,"#fff",900,"middle",-1)+T(x+130,250,13,a_,"#fff",700,"middle",6,.85)+C(x+130,160,0,"#fff")+C(x+210,150,50,"#fff",'opacity=".15"')+R(x+16,330,228,5,"#ffffff55",3)+T(x+16,355,11,"SINGLE · 2026","#fff",700,"start",2,.8)
b+=T(450,60,16,"PORTADAS DE SINGLE / ÁLBUM · 3000×3000 PX","#ffc21a",800,"middle",4)+T(450,440,18,"Listas para Spotify, Apple Music y YouTube","#c9b8ff",600,"middle")+T(450,480,14,"Versión cuadrada, miniatura y story incluidas","#8d7fc4",600,"middle")
S["portada"]=svg(b,"".join(LG(f"c{i}",c1,c2) for i,(c1,c2,*_) in enumerate(covers)))
# 8 BANNERS
b=R(0,0,W,H,"#0d0540")+R(40,50,820,200,"url(#bn)",18)+T(80,140,46,"FIT STUDIO","#fff",900)+T(82,180,19,"Entrena con propósito · Clases en directo","#ffe6a8",700)+R(80,200,170,36,"#ffc21a",18)+T(165,224,15,"Prueba gratis","#1a0a5e",900,"middle")+C(740,150,90,"#fff",'opacity=".12"')+C(690,150,60,"#ffc21a",'opacity=".9"')
b+=R(40,280,500,140,"#ff3d8b",18)+T(70,345,38,"MIRA EL CANAL","#fff",900)+T(72,385,17,"Rutinas nuevas cada martes","#fff",700,"start",0,.9)+R(570,280,290,140,"#ffc21a",18)+T(715,350,34,"2×1","#1a0a5e",900,"middle")+T(715,385,15,"EN TU 1.º MES","#1a0a5e",800,"middle",3)
b+=R(40,450,400,110,"#6a3cf0",18)+T(70,505,26,"Miniatura de video","#fff",900)+R(470,450,390,110,"#0ea5e9",18)+T(500,505,26,"Cabecera de LinkedIn","#fff",900)
S["banners"]=svg(b,LG("bn","#6a3cf0","#ff3d8b"))
# 9 VIDEO (animado)
inner=R(0,0,300,600,"url(#vg)")+C(150,240,110,"#fff",'opacity=".1"')+f'<g><animateTransform attributeName="transform" type="scale" values="1;1.07;1" dur="2s" repeatCount="indefinite" additive="sum"/>'+T(150,230,56,"2×1","#ffc21a",900,"middle")+'</g>'+T(150,285,26,"ESTE VIERNES","#fff",900,"middle",2)
inner+=R(30,440,240,50,"#ffffffee",12)+T(150,472,16,"«Ven con quien quieras»","#1a0a5e",800,"middle")+f'<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" dur="4s" repeatCount="indefinite"/>'+R(60,500,180,32,"#ff3d8b",16)+T(150,522,14,"Subtítulos automáticos","#fff",800,"middle")+'</g>'
inner+=R(20,560,260,4,"#ffffff44",2)+f'<rect x="20" y="560" width="0" height="4" rx="2" fill="#ffc21a"><animate attributeName="width" from="0" to="260" dur="6s" repeatCount="indefinite"/></rect>'
b=R(0,0,W,H,"#0b0a33")+phone(150,10,300,580,inner)+T(520,170,16,"EDICIÓN DE VIDEO Y REELS","#ffc21a",800,"start",4)+T(520,225,40,"Cortes con ritmo,","#fff",900)+T(520,272,40,"textos y música.","#ff7ab5",900)+"".join(T(520,330+i*34,18,"✓ "+t,"#c9b8ff",600) for i,t in enumerate(["Formato vertical 9:16","Subtítulos y efectos","Música libre de derechos","Entrega en MP4 listo para subir"]))
S["video"]=svg(b,LG("vg","#ff3d8b","#6a3cf0",0,1))
# 10 MEZCLA
b=R(0,0,W,H,"#10092f")+T(450,60,16,"MEZCLA Y MASTERING · 6 PISTAS","#ffc21a",800,"middle",4)
ch=["Kick","Bajo","Voz","Guitarra","Synth","Master"]
for i,n_ in enumerate(ch):
    x=90+i*125; b+=R(x,110,70,380,"#1d1450",16)+R(x+32,140,6,270,"#05010f",3)+f'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 {-12+i*5};0 0" dur="{2+i*.4}s" repeatCount="indefinite"/>'+R(x+14,300+(i%3)*18,42,22,"#fff",5)+'</g>'
    b+=T(x+35,520,15,n_,"#c9b8ff",700,"middle")+"".join(R(x+56,140+j*22,7,16,("#22c55e" if j>4 else "#ffc21a" if j>2 else "#ff3d8b"),2,f'opacity=".25"><animate attributeName="opacity" values=".15;1;.15" dur="{.6+((i+j)%4)*.25}s" repeatCount="indefinite"/></rect><rect width="0"').replace('<rect width="0"','') for j in range(11))
S["mezcla"]=svg(b)
# 11 LOCUCION
b=R(0,0,W,H,"#12063f")+C(450,310,240,"#6a3cf0",'opacity=".18"')+R(150,150,110,200,"#ff3d8b",55)+R(115,260,180,110,"none",90,'stroke="#fff" stroke-width="10"')+R(200,370,10,60,"#fff")+R(160,430,90,10,"#fff",5)
b+=wave(320,250,32,13,170,"url(#gy)",9)+T(320,90,15,"LOCUCIÓN PROFESIONAL","#ffc21a",800,"start",4)+R(320,320,520,190,"#ffffff12",20)+T(345,360,14,"GUION · ANUNCIO 20 S · TONO CÁLIDO","#c9b8ff",800,"start",2)
for i,l in enumerate(["«En Heladería Lola creemos que cada tarde merece","un final dulce. Ven este viernes y lleva el segundo","helado gratis. Heladería Lola. Dulce de verdad.»"]): b+=T(345,398+i*30,18,l,"#fff",600)
S["locucion"]=svg(b)
# 12 EPK
b=R(0,0,W,H,"#0d0540")+R(60,40,780,520,"#fff",20)+R(60,40,780,160,"url(#ek)",20)+R(60,160,780,40,"url(#ek)")+C(180,200,70,"#fff")+C(180,200,62,"url(#gy)")+f'<circle cx="180" cy="185" r="22" fill="#fff"/><path d="M135 245q45-50 90 0" fill="#fff"/>'
b+=T(290,110,16,"DOSSIER DE PRENSA 2026","#ffe6a8",800,"start",4)+T(290,160,50,"DJ KAIROS","#fff",900)+T(100,310,15,"BIOGRAFÍA","#6a3cf0",900,"start",3)+"".join(T(100,340+i*24,16,l,"#3b2f66",600) for i,l in enumerate(["DJ y productor de música electrónica con más de 8 años","en cabina. Residente en Sala Eclipse y artista invitado en","festivales de España y Latinoamérica."]))
for i,(n_,l) in enumerate([("120K","Oyentes mensuales"),("85","Shows en 2025"),("12","Lanzamientos")]): b+=R(100+i*235,430,215,90,"#f4f0ff",16)+T(120+i*235,478,36,n_,"#6a3cf0",900)+T(120+i*235,504,14,l,"#3b2f66",700)
S["epk"]=svg(b,LG("ek","#6a3cf0","#ff3d8b"))
# 13 REDES
b=R(0,0,W,H,"#0d0540")+phone(540,10,300,580,R(0,0,300,600,"#fff")+C(50,60,26,"url(#gy)")+T(90,56,15,"@fitstudio.es","#111",900)+T(90,76,12,"Gimnasio · Clases en directo","#666",600)+"".join(R(i%3*100,110+(i//3)*100,98,98,["#6a3cf0","#ff3d8b","#ffc21a","#0ea5e9","#1a0a5e","#ff7ab5","#ffc21a","#6a3cf0","#ff3d8b"][i])+T(i%3*100+49,170+(i//3)*100,26,["💪","2×1","🔥","⏱️","FIT","✨","MIRA","🏋️","-20%"][i],"#fff",900,"middle") for i in range(9)),"#fff")
b+=T(60,200,16,"GESTIÓN DE REDES","#ffc21a",800,"start",4)+T(60,250,36,"Feed con estilo","#fff",900)+T(60,292,36,"y constancia.","#ff7ab5",900)+"".join(T(60,340+i*32,17,"✓ "+t,"#c9b8ff",600) for i,t in enumerate(["Calendario mensual","Diseño de publicaciones","Textos y hashtags","Informe de resultados"]))
S["redes"]=svg(b)
# 14 TICKETS
def ticket(x,y,c1,c2,t,s_):
    return f'<path d="M{x} {y}h480v70a20 20 0 0 0 0 40v70h-480v-70a20 20 0 0 0 0 -40z" fill="url(#{c1})"/><line x1="{x+340}" y1="{y+10}" x2="{x+340}" y2="{y+170}" stroke="#fff" stroke-opacity=".5" stroke-dasharray="6 6" stroke-width="2"/>'+T(x+30,y+60,36,t,"#fff",900)+T(x+30,y+95,15,s_,"#fff",700,"start",2,.9)+T(x+30,y+150,14,"SÁB 14 FEB · 23:00 H · SALA ECLIPSE","#fff",700,"start",1,.9)+"".join(R(x+360+(i*7)%90,y+30+(i*13)%100,3+(i%3),3+(i%2),"#fff") for i in range(80))
b=R(0,0,W,H,"#0b0a33")+ticket(60,70,"t1","t1","NEON NIGHT","ENTRADA GENERAL · Nº 0042")+ticket(180,300,"t2","t2","VIP ACCESS","ZONA VIP · BARRA LIBRE · Nº 0007")+T(450,560,15,"Entradas con QR · control de aforo · venta y reservas online","#c9b8ff",600,"middle")
S["tickets"]=svg(b,LG("t1","#ff3d8b","#6a3cf0")+LG("t2","#ffc21a","#ff3d8b"))
# 15 CARTA
b=R(0,0,W,H,"#1a1208")+phone(70,10,300,580,R(0,0,300,600,"#fff7ec")+R(0,0,300,100,"#3b1d0a")+T(150,48,28,"Café Aurora","#fff3df",900,"middle")+T(150,76,13,"CARTA DIGITAL","#ffb347",800,"middle",4)+("".join(T(20,140+i*58,16,n_,"#3b1d0a",800)+T(280,140+i*58,16,p_,"#c8501b",900,"end")+T(20,160+i*58,12,d_,"#8a6a50",600)+R(20,168+i*58,260,1,"#f0e0c8") for i,(n_,p_,d_) in enumerate([("Tostada de aguacate","6,50 €","Huevo poché y semillas"),("Bowl de frutas","5,90 €","Yogur y granola"),("Café con leche","2,40 €","Grano de origen"),("Brunch Aurora","12,90 €","Para compartir"),("Tarta del día","4,50 €","Casera")]))),"#fff7ec")
b+=R(520,150,260,260,"#fff",24)+"".join(R(540+((i*7)%11)*20,170+((i*5)%11)*20,16,16,"#111",2) for i in range(60))+R(540,170,60,60,"#fff")+R(540,170,60,60,"none",0,'stroke="#111" stroke-width="12"')+T(650,450,22,"Escanea y pide","#fff3df",900,"middle")+T(650,480,14,"Carta siempre actualizada, sin reimprimir","#ffb347",600,"middle")
S["carta"]=svg(b)
# 16 CATALOGO
def page(x,c):
    return R(x,70,360,460,"#fff",12)+R(x,70,360,90,c,12)+R(x,130,360,30,c)+T(x+24,126,24,"Colección 2026","#fff",900)+"".join(R(x+24+(i%2)*165,190+(i//2)*165,150,140,["#f4f0ff","#ffeef6"][(i+i//2)%2],14)+C(x+99+(i%2)*165,245+(i//2)*165,34,[c,"#ffc21a","#ff3d8b","#0ea5e9"][i])+T(x+99+(i%2)*165,320+(i//2)*165,14,["Modelo A","Modelo B","Modelo C","Modelo D"][i],"#1a0a5e",800,"middle")+T(x+99+(i%2)*165,338+(i//2)*165,12,["24 €","29 €","35 €","42 €"][i],"#6b5a99",700,"middle") for i in range(4))
b=R(0,0,W,H,"#d8d2f0")+page(60,"#6a3cf0")+page(480,"#ff3d8b")+T(450,570,14,"Catálogo comercial en PDF y presentación para enviar por WhatsApp","#3b2f66",700,"middle")
S["catalogo"]=svg(b)
# 17 TIENDA
inner=R(0,0,780,400,"#f7f5ff")+R(0,0,780,56,"#1a0a5e")+T(30,36,22,"URBAN KICKS","#fff",900)+"".join(T(330+i*85,36,13,t,"#fff",700) for i,t in enumerate(["Nuevo","Hombre","Mujer","Ofertas"]))+R(690,14,70,30,"#ffc21a",15)+T(725,34,13,"🛒 2","#1a0a5e",900,"middle")
inner+="".join(R(30+i*182,80,165,230,"#fff",14,'stroke="#e5def8"')+R(40+i*182,90,145,140,[ "#6a3cf0","#ff3d8b","#ffc21a","#0ea5e9"][i],10)+T(112+i*182,175,42,"👟","#fff",900,"middle")+T(44+i*182,255,15,["Air Pulse","Neon Run","Street 90","Cloud X"][i],"#1a0a5e",800)+T(44+i*182,277,16,["89 €","79 €","95 €","69 €"][i],"#ff3d8b",900)+R(44+i*182,284,137,18,"#1a0a5e",9)+T(112+i*182,297,11,"Añadir al carrito","#fff",800,"middle") for i in range(4))
inner+=T(30,350,14,"🚚 Envío gratis desde 50 € · 💳 Pago seguro · ↩️ 30 días de devolución","#6b5a99",700)
b=R(0,0,W,H,"#1a0a5e")+browser(60,50,780,500,inner,"urbankicks.shop")
S["tienda"]=svg(b)
# 18 PLANIFICADOR
b=R(0,0,W,H,"#0d0540")+R(40,40,820,520,"#fff",20)+R(40,40,820,70,"#6a3cf0",20)+R(40,90,820,20,"#6a3cf0")+T(70,85,26,"Febrero 2026","#fff",900)+R(660,58,170,34,"#ffc21a",17)+T(745,81,14,"+ Nueva publicación","#1a0a5e",900,"middle")
for i,dn in enumerate(["L","M","X","J","V","S","D"]): b+=T(90+i*115,134,13,dn,"#6b5a99",800,"middle")
col={"IG":"#ff3d8b","TT":"#111","FB":"#0ea5e9"}
for d_ in range(28):
    cx=40+(d_%7)*115+10; cy=146+(d_//7)*100; b+=R(cx,cy,105,92,"#f7f5ff",10)+T(cx+10,cy+20,13,str(d_+1),"#3b2f66",800)
    if d_%3==0: n_="IG" if d_%2==0 else "TT"; b+=R(cx+8,cy+32,89,22,col[n_],6)+T(cx+14,cy+48,11,n_+" · Reel","#fff",800)
    if d_%4==1: b+=R(cx+8,cy+60,89,22,"#ffc21a",6)+T(cx+14,cy+76,11,"FB · Oferta","#1a0a5e",800)
S["planificador"]=svg(b)
# 19 AUDIENCIA
pts=[(80+i*50,470-(20+i*i*0.9+ i*8)) for i in range(15)]
path="M"+" L".join(f"{x} {y:.0f}" for x,y in pts)
b=R(0,0,W,H,"#0d0540")+T(60,70,16,"CRECIMIENTO DE AUDIENCIA REAL · 30 DÍAS","#ffc21a",800,"start",4)+T(60,130,60,"+1.240","#fff",900)+T(300,128,20,"seguidores reales","#c9b8ff",700)
b+="".join(R(60,180+i*70,780,1,"#ffffff22") for i in range(5))+f'<path d="{path} L{pts[-1][0]} 500 L{pts[0][0]} 500Z" fill="url(#ag)" opacity=".35"/><path d="{path}" fill="none" stroke="url(#gy)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1400" stroke-dashoffset="1400"><animate attributeName="stroke-dashoffset" from="1400" to="0" dur="2.5s" fill="freeze"/></path>'
b+="".join(C(x,y,5,"#fff") for x,y in pts[::3])+"".join(R(60+i*270,520,250,50,"#ffffff12",12)+T(80+i*270,552,15,t,"#fff",700) for i,t in enumerate(["📍 Público de tu zona","🎯 Anuncios y contenido","🚫 Sin bots ni comprados"]))
S["audiencia"]=svg(b,LG("ag","#ff3d8b","#ff3d8b00",0,1))
for k,v in S.items(): open(f"samples/img/{k}.svg","w",encoding="utf-8").write(v)
print(len(S),"muestras")
