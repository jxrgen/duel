# bygger help.css: skrifter + kanter + pletter
import base64,random,math,re,urllib.parse
R=random.Random(11)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
old=open('/home/claude/te/v2/help.css').read()
barlow=re.search(r"@font-face\{font-family:Barlow;.*?\}\n?",old,re.S).group(0).strip()
U=lambda s:'url("data:image/svg+xml,'+urllib.parse.quote(s,safe=" ='/:(),.;-+MLZz")+'")'
def edge(col):
    n=16;S=72;o=[]
    def j():return R.uniform(0,2.6) if R.random()<.8 else R.uniform(2.6,4.6)
    for i in range(n):o.append((S*i/n,j()))
    for i in range(n):o.append((S-j(),S*i/n))
    for i in range(n):o.append((S-S*i/n,S-j()))
    for i in range(n):o.append((j(),S-S*i/n))
    p='M'+'L'.join('%.1f %.1f'%q for q in o)+'ZM9 9V63H63V9Z'
    return U("<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72'><path fill-rule='evenodd' fill='%s' d='%s'/></svg>"%(col,p))
def blot(x,y,r,k=9):return 'M'+'L'.join('%.0f %.0f'%(x+math.cos(t/k*6.283)*r*R.uniform(.6,1.25),y+math.sin(t/k*6.283)*r*R.uniform(.6,1.25)) for t in range(k))+'Z'
def grime(col,a,n=26,S=260,B=2):
    d=''.join(blot(R.uniform(10,S-10),R.uniform(10,S-10),R.choice([.8,1,1.4,2,2.6]),6) for _ in range(n))
    s=''.join('M%d %dl%d %d'%(R.uniform(0,S-40),R.uniform(0,S),R.uniform(10,40),R.uniform(-14,14)) for _ in range(9))
    big=''.join("<path d='%s' fill='none' stroke='%s' stroke-width='%.1f' opacity='.55'/>"%(blot(R.uniform(50,S-50),R.uniform(50,S-50),R.uniform(20,38),16),col,R.uniform(1,2.4)) for _ in range(B))
    return U("<svg xmlns='http://www.w3.org/2000/svg' width='%d' height='%d'><g opacity='%s'><path d='%s' fill='%s'/><path d='%s' stroke='%s' stroke-width='.8'/>%s</g></svg>"%(S,S,a,d,col,s,col,big))
chain=''.join("<g transform='translate(%d 9) rotate(%d)'>%s</g>"%(x,-8 if i%2 else 10,"<ellipse rx='11' ry='5.5' fill='none' stroke='#0b0908' stroke-width='6'/><ellipse rx='11' ry='5.5' fill='none' stroke='#8a7a66' stroke-width='2.6'/>" if i%2==0 else "<path d='M-9 0H9' stroke='#0b0908' stroke-width='6.5' stroke-linecap='round'/><path d='M-9 0H9' stroke='#6b5140' stroke-width='3' stroke-linecap='round'/>") for i,x in enumerate(range(0,97,16)))
out="/* Skrifter (OFL). Tepottefell/Tepotteskaar er fortykkede og revnede afledninger af IM Fell English. Barlow Condensed 700. Alt via @fontsource */\n"
out+=barlow+'\n'
F=b('/tmp/uif/fell.woff2')
# 'Shrikhand' overtages med vilje, så al råbetekst på lærredet også får den slidte skrift
for n in('Shrikhand',):out+="@font-face{font-family:%s;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(n,F)
out+="@font-face{font-family:Tepotteskaar;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%b('/tmp/uif/fellb.woff2')
out+=":root{--eb:%s;--ei:%s;--er:%s;--gd:%s;--gl:%s;--kaede:%s}\n"%(edge('#b3a684'),edge('#0d0a09'),edge('#8a3b1e'),grime('#d8cdb0',.13,60,420,0),grime('#3a1f0c',.34),U("<svg xmlns='http://www.w3.org/2000/svg' width='96' height='18'>%s</svg>"%chain))
open('/home/claude/te/help.css','w').write(out);print(len(out))
