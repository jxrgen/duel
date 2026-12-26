import random,math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely import affinity
class Flat(BasePen):
    def __init__(s,gs):super().__init__(gs);s.c=[]
    def _moveTo(s,p):s.c.append([p])
    def _lineTo(s,p):s.c[-1].append(p)
    def _curveToOne(s,a,b,c):
        o=s.c[-1][-1]
        for i in range(1,5):
            t=i/4;u=1-t;s.c[-1].append((u**3*o[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0],u**3*o[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
    def _closePath(s):pass
def shape(gs,n):
    p=Flat(gs);gs[n].draw(p);r=None
    for c in p.c:
        if len(c)<3:continue
        q=Polygon(c).buffer(0);r=q if r is None else r.symmetric_difference(q)
    return r
def mk(src,out,chars,fam,bold,crack=0):
    f=TTFont(src);cm=f.getBestCmap();gs=f.getGlyphSet();upm=f['head'].unitsPerEm;k=upm/1000
    keep={c:cm[ord(c)] for c in chars if ord(c) in cm};miss=[c for c in chars if ord(c) not in cm]
    from fontTools.fontBuilder import FontBuilder
    names=['.notdef']+sorted(set(keep.values()));gl={};mt={'.notdef':(int(500*k),0)};R=random.Random(7)
    e=TTGlyphPen(None);gl['.notdef']=e.glyph()
    for n in names[1:]:
        s=shape(gs,n);pen=TTGlyphPen(None);w=f['hmtx'][n][0]
        if s is not None and not s.is_empty:
            s=s.buffer(bold*k,join_style=2,mitre_limit=1.6,quad_segs=1)
            if crack:
                x0,y0,x1,y1=s.bounds
                for _ in range(2 if x1-x0>300*k else 1):
                    x=R.uniform(x0,x1);y=y1+20;a=-math.pi/2+R.uniform(-.7,.7);pts=[(x,y)]
                    while y>y0-20:
                        a+=R.uniform(-.8,.8);a=max(-math.pi/2-1,min(-math.pi/2+1,a));l=R.uniform(40,110)*k;x+=math.cos(a)*l;y+=math.sin(a)*l;pts.append((x,y))
                    s=s.difference(LineString(pts).buffer(crack*k*R.uniform(.6,1.2),quad_segs=1,join_style=2))
                for _ in range(3):
                    b=s.boundary;q=b.interpolate(R.random(),normalized=True);r=R.uniform(16,34)*k
                    s=s.difference(Polygon([(q.x+math.cos(t*1.05)*r*R.uniform(.5,1.3),q.y+math.sin(t*1.05)*r*R.uniform(.5,1.3)) for t in range(6)]).buffer(0))
            s=s.simplify(3.2*k)
            for g in (s.geoms if hasattr(s,'geoms') else [s]):
                if g.geom_type!='Polygon' or g.area<200*k*k:continue
                for ring,cw in [(g.exterior,True)]+[(i,False) for i in g.interiors]:
                    c=list(ring.coords)[:-1]
                    if ring.is_ccw==cw:c=c[::-1]
                    c=[(round(a),round(b)) for a,b in c];pen.moveTo(c[0]);[pen.lineTo(p) for p in c[1:]];pen.closePath()
        gl[n]=pen.glyph();mt[n]=(int(w+bold*1.6*k),0)
    fb=FontBuilder(upm,isTTF=True);fb.setupGlyphOrder(names);fb.setupCharacterMap({ord(c):n for c,n in keep.items()});fb.setupGlyf(gl)
    mt={n:(a,gl[n].xMin if hasattr(gl[n],'xMin') and gl[n].numberOfContours else 0) for n,(a,_) in mt.items()}
    fb.setupHorizontalMetrics(mt);h=f['hhea'];fb.setupHorizontalHeader(ascent=h.ascent,descent=h.descent);fb.setupNameTable({'familyName':fam,'styleName':'Regular','licenseDescription':'SIL OFL 1.1, afledt af IM Fell English (Igino Marini)'});fb.setupOS2(sTypoAscender=h.ascent,sTypoDescender=h.descent,usWinAscent=h.ascent,usWinDescent=-h.descent);fb.setupPost()
    fb.font.flavor='woff2';fb.font.save(out)
    import os;print(out,os.path.getsize(out),'mangler',miss)
S='node_modules/@fontsource/im-fell-english/files/im-fell-english-latin-400-normal.woff2'
A=' abcdefghijklmnopqrstuvwxyzæøåéABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ0123456789.,:;!?()-+/%°×−∞\'"&=#<>*…–'
mk(S,'fell.woff2',A,'Tepottefell',11)
mk(S,'fellb.woff2',' Stormienptkafbdghulvæøå.','Tepotteskaar',15,9)
