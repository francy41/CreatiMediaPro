"""Genera los recursos de marca (SVG) de CreatiMediaPro. Uso: python tools/build_brand.py  y luego renderizar a PNG con Edge/Chrome headless."""
import random, math
F="Inter,'Segoe UI',Arial,sans-serif"
YEL="#ffc21a"; PINK="#ff7ab5"; HOT="#ff3d8b"
MARK='''<symbol id="mk" viewBox="0 0 200 200">
<rect width="200" height="200" rx="46" fill="url(#tl)"/><rect width="200" height="200" rx="46" fill="url(#gl)"/>
<rect x="2" y="2" width="196" height="196" rx="44" fill="none" stroke="url(#rim)" stroke-width="3"/>
<path d="M141 62A57 57 0 1 0 141 138" fill="none" stroke="#a3105a" stroke-width="24" stroke-linecap="round" transform="translate(0 6)"/>
<path d="M141 62A57 57 0 1 0 141 138" fill="none" stroke="url(#cg)" stroke-width="24" stroke-linecap="round"/>
<path d="M135 55A57 57 0 0 0 56 82" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" transform="translate(-1 -1)"/>
<g fill="#7a5bd0" transform="translate(0 4)"><rect x="64" y="88" width="10" height="26" rx="5"/><rect x="79" y="70" width="10" height="60" rx="5"/><rect x="94" y="92" width="10" height="20" rx="5"/></g>
<g fill="#fff"><rect x="64" y="86" width="10" height="26" rx="5"/><rect x="79" y="68" width="10" height="60" rx="5"/><rect x="94" y="90" width="10" height="20" rx="5"/></g>
<path d="M113 77V123L151 100Z" fill="#d98a00" stroke="#d98a00" stroke-width="9" stroke-linejoin="round" transform="translate(0 4)"/>
<path d="M113 77V123L151 100Z" fill="url(#pg)" stroke="url(#pg)" stroke-width="9" stroke-linejoin="round"/>
<path d="M166 20C168 34 173 39 187 41 173 43 168 48 166 62 164 48 159 43 145 41 159 39 164 34 166 20Z" fill="#fff"/>
</symbol>'''
DEFS=f'''<defs>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a14b8"/><stop offset=".55" stop-color="#1c0a6b"/><stop offset="1" stop-color="#0b0338"/></linearGradient>
<linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="{HOT}"/><stop offset="1" stop-color="{YEL}"/></linearGradient>
<linearGradient id="v" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="{HOT}"/><stop offset="1" stop-color="{YEL}"/></linearGradient>
<radialGradient id="r1"><stop offset="0" stop-color="{HOT}" stop-opacity=".5"/><stop offset="1" stop-color="{HOT}" stop-opacity="0"/></radialGradient>
<radialGradient id="r2"><stop offset="0" stop-color="#8b5cff" stop-opacity=".6"/><stop offset="1" stop-color="#8b5cff" stop-opacity="0"/></radialGradient>
<linearGradient id="tl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b22e6"/><stop offset="1" stop-color="#1c0a6b"/></linearGradient>
<radialGradient id="gl" cx=".25" cy=".15" r=".8"><stop offset="0" stop-color="{PINK}" stop-opacity=".35"/><stop offset="1" stop-color="{PINK}" stop-opacity="0"/></radialGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{PINK}"/><stop offset="1" stop-color="#7c4dff"/></linearGradient>
<linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".45" stop-color="{YEL}"/><stop offset=".6" stop-color="{PINK}"/><stop offset="1" stop-color="{HOT}"/></linearGradient>
<linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="{YEL}"/></linearGradient>
{MARK}</defs>'''
def sp(x,y,s,o=1): return f'<path transform="translate({x} {y}) scale({s/60})" d="M0-30C2-10 10-2 30 0 10 2 2 10 0 30-2 10-10 2-30 0-10-2-2-10 0-30Z" fill="#fff" opacity="{o}"/>'
def bars(x0,x1,yb,mh,seed,op=.32):
    random.seed(seed); out=[]; step=mh*0.16
    for i in range(int((x1-x0)/step)):
        h=mh*(0.18+0.82*abs(math.sin(i*0.37+seed)*math.cos(i*0.11)))*random.uniform(.7,1)
        out.append(f'<rect x="{x0+i*step:.0f}" y="{yb-h:.0f}" width="{step*0.55:.0f}" height="{h:.0f}" rx="{step*0.27:.0f}" fill="url(#v)" opacity="{op}"/>')
    return ''.join(out)
def logo(x,y,s): return f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 200 200"><use href="#mk"/></svg>'
def word(x,y,s,a="start",dark=False): return f'<text x="{x}" y="{y}" font-family="{F}" font-weight="900" font-size="{s}" letter-spacing="-{s*.03:.1f}" text-anchor="{a}"><tspan fill="{"#1b0f3a" if dark else "#fff"}">Creati</tspan><tspan fill="{"#e89b00" if dark else YEL}">Media</tspan><tspan fill="{HOT if dark else PINK}">Pro</tspan></text>'
def tag(x,y,s,a="start",dark=False): return f'<text x="{x}" y="{y}" font-family="{F}" font-weight="800" font-size="{s}" letter-spacing="{s*.3:.1f}" fill="{"#5b22e6" if dark else "#fff"}" fill-opacity="{1 if dark else .85}" text-anchor="{a}">DISEÑO · VIDEO · MÚSICA · WEB</text>'
def chips(x,y,fs,items,a="start"):
    ws=[len(t)*fs*.62+fs*1.6 for t in items]; tot=sum(ws)+fs*.6*(len(items)-1)
    cx=x if a=="start" else x-tot/2; o=[]
    for t,w in zip(items,ws):
        o.append(f'<rect x="{cx:.0f}" y="{y-fs*1.25:.0f}" width="{w:.0f}" height="{fs*1.9:.0f}" rx="{fs*.95:.0f}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".4"/><text x="{cx+w/2:.0f}" y="{y:.0f}" font-family="{F}" font-weight="800" font-size="{fs}" fill="#fff" text-anchor="middle">{t}</text>'); cx+=w+fs*.6
    return ''.join(o)
def cta(x,y,fs,t,a="start"):
    w=len(t)*fs*.6+fs*2.4; cx=x if a=="start" else x-w/2
    return f'<rect x="{cx:.0f}" y="{y-fs*1.35:.0f}" width="{w:.0f}" height="{fs*2.1:.0f}" rx="{fs*1.05:.0f}" fill="{YEL}"/><text x="{cx+w/2:.0f}" y="{y:.0f}" font-family="{F}" font-weight="900" font-size="{fs}" fill="#1a0a5e" text-anchor="middle">{t}</text>'
def base(w,h,body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{DEFS}<rect width="{w}" height="{h}" fill="url(#b)"/><circle cx="{w*.12}" cy="{h*.1}" r="{max(w,h)*.38}" fill="url(#r1)"/><circle cx="{w*.92}" cy="{h*.95}" r="{max(w,h)*.42}" fill="url(#r2)"/>{body}<rect y="{h-h*.03:.0f}" width="{w}" height="{h*.03:.0f}" fill="url(#g)"/></svg>'
def plain(w,h,body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{DEFS}{body}</svg>'
SV=["Logos","Flyers animados","Video","Música","Webs","Tiendas"]
W=lambda n,s:open(f'assets/{n}.svg','w',encoding='utf-8').write(s)
def hor(w,h,ls,lx,ly,ws,chip=True,seed=2):
    b=bars(w*.36,w*.98,h*.97,h*.45,seed)+sp(w*.9,h*.2,h*.14)+sp(w*.95,h*.42,h*.07,.7)+sp(w*.55,h*.1,h*.05,.6)
    b+=logo(lx,ly,ls)+word(lx+ls+h*.08,ly+ls*.55,ws)+tag(lx+ls+h*.08,ly+ls*.55+ws*.38,ws*.2)
    if chip: b+=chips(lx+ls+h*.08,ly+ls*.55+ws*.38+ws*.55,ws*.17,SV)
    return base(w,h,b)
W('logo-solo',plain(1024,1024,logo(0,0,1024))); W('favicon',plain(64,64,logo(0,0,64)))
W('logo-solo-sin-fondo',plain(1024,1024,f'<g transform="scale(5.12)"><path d="M141 62A57 57 0 1 0 141 138" fill="none" stroke="url(#cg)" stroke-width="24" stroke-linecap="round"/><g fill="#5b22e6"><rect x="64" y="86" width="10" height="26" rx="5"/><rect x="79" y="68" width="10" height="60" rx="5"/><rect x="94" y="90" width="10" height="20" rx="5"/></g><path d="M113 77V123L151 100Z" fill="url(#pg)" stroke="url(#pg)" stroke-width="9" stroke-linejoin="round"/></g>'))
W('logo-horizontal-dark',plain(980,200,logo(0,0,200)+word(236,108,96)+tag(240,160,19)))
W('logo-horizontal',plain(980,200,logo(0,0,200)+word(236,108,96,dark=True)+tag(240,160,19,dark=True)))
W('banner',hor(1500,500,360,80,70,118)); W('banner-facebook',hor(1640,624,430,90,95,138)); W('banner-linkedin',hor(1584,396,290,70,53,100,chip=False,seed=4))
yt=bars(0,2560,1440,380,5)+sp(2150,330,120)+sp(2300,520,60,.7)+sp(420,250,70,.6)+logo(300,420,520)+word(870,690,200)+tag(878,775,40)+chips(878,880,36,SV)+cta(878,1010,40,"Reserva tu videollamada gratis")
W('banner-youtube',base(2560,1440,yt))
po=bars(0,1080,1080,300,6)+sp(930,110,90)+sp(990,260,44,.7)+sp(100,150,50,.6)+logo(190,70,700)+f'<text x="540" y="860" text-anchor="middle" font-family="{F}" font-weight="900" font-size="62" fill="#fff" letter-spacing="-2">¿Y si tu marca</text><text x="540" y="934" text-anchor="middle" font-family="{F}" font-weight="900" font-size="62" fill="{YEL}" letter-spacing="-2">vendiera sola?</text>'+word(540,1010,54,"middle")
W('social-post',base(1080,1080,po))
st=bars(0,1080,1920,520,7)+sp(900,230,110)+sp(980,420,50,.7)+sp(110,330,60,.6)+logo(140,300,800)+f'<text x="540" y="1250" text-anchor="middle" font-family="{F}" font-weight="900" font-size="78" fill="#fff" letter-spacing="-2">Haz que tu marca</text><text x="540" y="1340" text-anchor="middle" font-family="{F}" font-weight="900" font-size="78" fill="{YEL}" letter-spacing="-2">se vea, se oiga y venda</text>'+word(540,1470,76,"middle")+tag(540,1530,26,"middle")+chips(540,1640,28,["Logos","Video","Música","Webs"],"c")+cta(540,1780,34,"Reserva tu videollamada gratis","c")
W('social-story',base(1080,1920,st))
og=bars(560,1200,630,210,8)+sp(1100,110,80)+sp(1150,250,36,.7)+logo(60,100,430)+f'<text x="560" y="265" font-family="{F}" font-weight="900" font-size="54" fill="#fff" letter-spacing="-1.5">Haz que tu marca</text><text x="560" y="330" font-family="{F}" font-weight="900" font-size="54" fill="{YEL}" letter-spacing="-1.5">se vea, se oiga y venda.</text>'+word(560,430,62)+tag(560,485,22)+chips(560,555,22,["Logos","Video","Música","Webs"])
W('og-image',base(1200,630,og))
