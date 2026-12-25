"""五官的近照。全部由程式算出來，沒有用任何照片。
python3 tools/make-flesh.py [輸出資料夾] [部位…]"""
import sys, numpy as np
from scipy.ndimage import gaussian_filter as G, map_coordinates, zoom, distance_transform_edt as EDT
from PIL import Image, ImageDraw
N = 720
Y, X = np.mgrid[-1:1:N*1j, -1:1:N*1j]
rs = np.random.RandomState(13)
def ss(a, b, v): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def noise(f, seed=0, oct=4, ax=1, ay=1):
    r = np.random.RandomState(seed); o = np.zeros((N, N)); amp = 1; tot = 0
    for i in range(oct):
        a, b = int(f*ay*2**i)+4, int(f*ax*2**i)+4
        if max(a, b) > N: break
        g = r.randn(a, b); o += amp*map_coordinates(g, [(Y+1)/2*(a-3)+1, (X+1)/2*(b-3)+1], order=3); tot += amp; amp *= .5
    return o/tot
def smax(a, b, k): h = np.clip(.5+.5*(a-b)/k, 0, 1); return b*(1-h)+a*h+k*h*(1-h)
def cells(n, seed, soft):
    r = np.random.RandomState(seed); m = np.ones((N, N)); p = r.randint(0, N, (n, 2)); m[p[:, 0], p[:, 1]] = 0
    return np.exp(-(EDT(m)/soft)**2)
def rgb(*c): return np.array(c, float)[None, None, :]
def mix(a, b, m): return a*(1-m[..., None])+b*m[..., None]
PORE = cells(5200, 3, 1.7); FINE = noise(150, 5, 2, 1, .5)+noise(150, 6, 2, .5, 1)
def skin(red=None):
    a = rgb(.74, .50, .40)*(1+.05*noise(5, 7)[..., None])
    m = ss(.1, 1.3, noise(9, 8, 5)); a = mix(a, rgb(.70, .36, .30), m*.45)
    a = mix(a, rgb(.62, .50, .38), ss(.4, 1.6, noise(4, 9))*.3)
    a = mix(a, rgb(.42, .25, .18), cells(70, 11, 3.2)*.5)
    if red is not None: a = mix(a, rgb(.62, .20, .18), np.clip(red, 0, 1))
    return a
def skinbump(h, k=1): return h-PORE*.0040*k+FINE*.0008*k+noise(46, 12, 3)*.0009*k
def meat(seed=21):
    w = noise(3, seed+7, 3)*.30; f = noise(13, seed, 4, 3.4, .35); th = Y*1.0+X*.25+w; fib = np.sin(th*62+f*1.5)*.5+np.sin(th*137+f*2.4)*.28; big = noise(4, seed+1, 4)
    a = mix(rgb(.46, .045, .04)*np.ones((N, N, 1)), rgb(.70, .17, .13), ss(-.5, .9, fib)*.75); a = mix(a, rgb(.27, .012, .02), ss(.15, 1.2, -big)*.8); fas = ss(.80, 1.25, noise(9, seed+3, 5, 2.6, .5)+fib*.12); a = mix(a, rgb(.90, .72, .64), fas*.55); fat = ss(1.05, 1.6, noise(7, seed+4, 5)); a = mix(a, rgb(.92, .72, .34), fat*.7)
    vv = strokes(veins([(q[0], q[1], q[2]) for q in np.random.RandomState(seed).uniform(-1, 1, (16, 3))*[1, 1, 3.1]], seed+5, 30, .02, .15, .4), 2.4, blur=.8); a = mix(a, rgb(.30, .0, .03), np.clip(vv, 0, 1)*.75); return a, fib*.010+big*.022+fas*.006+fat*.012
def shade(h, alb, gloss, sss=1.0, L=(-.55, -.75, .8), amb=.34, wet=None, deep=None):
    """h 高度、alb 顏色、gloss 0~1 有多濕"""
    px = N/2; gy, gx = np.gradient(h*px); n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); gy, gx = np.gradient(G(h, 2.1)*px); nw = np.dstack([-gx, -gy, np.ones_like(h)]); nw /= np.linalg.norm(nw, axis=2, keepdims=True)
    L = np.array(L, float); L /= np.linalg.norm(L); d = n@L; dif = np.clip(d*.82+.18, 0, 1)
    sh = np.zeros((N, N)); hs = G(h, 1.5); step = L[:2]/L[2]
    for i in range(1, 46):
        t = i*3.4; sy = np.clip(np.mgrid[0:N, 0:N][0]+(L[1]/np.hypot(*L[:2]))*t, 0, N-1).astype(int) if False else None
        yy = np.clip(IY+L[1]*t/np.hypot(L[0], L[1]), 0, N-1).astype(int); xx = np.clip(IX+L[0]*t/np.hypot(L[0], L[1]), 0, N-1).astype(int)
        sh = np.maximum(sh, (hs[yy, xx]-hs-t/px*L[2]/np.hypot(L[0], L[1]))/(.02+t/px*.30))
    sh = 1-np.clip(G(sh, 2.2), 0, 1)*.86
    ao = np.ones((N, N))
    for s, k in ((6, 5.0), (18, 2.6), (52, 1.5)): ao *= np.clip(1-k*np.clip(G(h, s)-h, 0, 1), .12, 1)
    lit = (dif*sh)[..., None]*rgb(1.10, 1.03, .92)+amb*ao[..., None]*rgb(.80, .92, 1.0)*(.65+.35*np.clip(-n[..., 1:2]+.4, 0, 1))
    if sss: lit = np.dstack([G(lit[..., 0], 9*sss)*.72+lit[..., 0]*.28, G(lit[..., 1], 3.4*sss)*.6+lit[..., 1]*.4, G(lit[..., 2], 1.7*sss)*.5+lit[..., 2]*.5])
    c = alb*lit
    def spec(lx, p, k, wet=False):
        l = np.array(lx, float); l /= np.linalg.norm(l); hv = l+np.array([0, 0, 1]); hv /= np.linalg.norm(hv); return k*np.clip((nw if wet else n)@hv, 0, 1)**p
    dry = spec(L, 22, .16)+spec((.8, -.2, .6), 14, .05); hot = spec(L, 150, 1.15, True)+spec((.55, -.55, .75), 240, .7, True)+spec(L, 34, .22, True)+spec((-.1, .9, .5), 70, .16, True)
    fres = (1-np.clip(n[..., 2], 0, 1))**3*.35
    c = c+((dry*(1-gloss)+(hot+fres)*gloss)*(sh*.75+.25)*np.clip(ao*1.3, 0, 1))[..., None]*rgb(1, .97, .93)
    return c
IY, IX = np.mgrid[0:N, 0:N]
def finish(c, vig=1, grain=.013):
    c = np.clip(c, 0, None); c = c*(2.2*c+.05)/(c*(1.9*c+.55)+.12); c = np.clip(c, 0, 1)
    c *= (1-vig*.55*ss(.75, 1.5, np.hypot(X, Y)))[..., None]; c = c*rgb(.97, 1.0, .95)+rs.randn(N, N, 1)*grain
    return np.clip(c, 0, 1)**(1/1.25)
def strokes(lines, width, S=2, blur=.5):
    im = Image.new('L', (N*S, N*S)); d = ImageDraw.Draw(im)
    for pts, w0 in lines:
        m = len(pts)
        for i in range(m-1):
            w = max(1, int(S*width*w0*(1-i/m)**.8+.5)); a, b = pts[i], pts[i+1]; d.line([((a[0]+1)/2*N*S, (a[1]+1)/2*N*S), ((b[0]+1)/2*N*S, (b[1]+1)/2*N*S)], fill=255, width=w)
    return G(np.asarray(im.resize((N, N), Image.LANCZOS), float)/255, blur)
def veins(starts, seed, length=26, step=.017, fork=.12, curl=.5):
    r = np.random.RandomState(seed); out = []; q = [(x, y, a, 1.0, length) for x, y, a in starts]
    while q and len(out) < 260:
        x, y, a, w, n = q.pop(); pts = [(x, y)]
        for i in range(int(n)):
            a += r.randn()*curl; x += np.cos(a)*step; y += np.sin(a)*step; pts.append((x, y))
            if r.rand() < fork and n > 6: q.append((x, y, a+r.choice([-1, 1])*.7, w*.65, (n-i)*.7))
        out.append((pts, w))
    return out
def blood(c, h, m, seed=31):
    """m 是血的厚度 0~1"""
    m = np.clip(m, 0, 1); hh = h+G(m, 2.5)*.03; wetc = shade(hh, mix(rgb(.42, .012, .014)*np.ones((N, N, 1)), rgb(.17, .0, .006), ss(.45, 1, m)), np.ones((N, N))*.95, .3); return mix(c, wetc, ss(.12, .42, m)*.93)
def drips(list_, seed=0, w=.022):
    r = np.random.RandomState(seed); m = np.zeros((N, N))
    for x, y0, y1 in list_:
        wob = x+.02*np.sin(Y*9+x*20)+.012*np.sin(Y*23+x); ww = w*(.7+.35*np.sin(Y*11+x*31)+.25*ss(y1-.16, y1, Y)*1.8)
        m = np.maximum(m, ss(1.35, .55, np.abs(X-wob)/ww)*ss(y0-.02, y0+.03, Y)*ss(y1+.03, y1, Y))
        m = np.maximum(m, ss(1.2, .5, np.hypot(X-wob, (Y-y1)*.75)/(w*1.35)))
    return m
def ragged(d, seed, amp=.03): return np.where(np.abs(d) < amp*3.2, d+(noise(18, seed, 5)*amp+noise(60, seed+1, 3)*amp*.4)*ss(amp*3.2, amp*1.8, np.abs(d)), d)
def save(name, c, a=None):
    c = (c*255).astype('uint8'); im = Image.fromarray(c)
    if a is not None: im = im.convert('RGBA'); im.putalpha(Image.fromarray((np.clip(a, 0, 1)*255).astype('uint8')))
    im.save(f'{OUT}/{name}.webp', quality=82, method=6)

TINT = [None]
def iris(cx, cy, R, seed=41):
    r = np.hypot(X-cx, Y-cy)/R; th = np.arctan2(Y-cy, X-cx); g = np.random.RandomState(seed).randn(9, 420); g[:, -4:] = g[:, :4]
    f = map_coordinates(G(g, (1.0, .9)), [np.clip(r, 0, 1)*7, (th+np.pi)/(2*np.pi)*416], order=1)*2.4; pu = .36+.01*np.sin(th*5)
    a = mix(rgb(.30, .17, .10)*np.ones((N, N, 1)), rgb(.52, .33, .19), ss(-.6, 1.1, f)); a = mix(a, rgb(.60, .40, .20), ss(.62, .40, r)*.55); a = mix(a, rgb(.07, .035, .03), ss(.80, 1.0, r)*.9)
    if TINT[0] is not None: a = a.mean(2, keepdims=True)*np.array(TINT[0])[None, None, :]*2.7
    a = mix(a, rgb(.006, .004, .005), ss(pu+.035, pu-.02, r)); return a, ss(1.03, .96, r), f*.004*ss(pu, pu+.1, r)
def glint(c, cx, cy, R):
    m = np.zeros((N, N))
    for dx, dy, w, hh, k in ((-.40, -.42, .22, .30, 1), (.38, .44, .13, .10, .35)):
        u, v = X-cx-dx*R, Y-cy-dy*R; v = v+u*.18; e = np.maximum(np.abs(u)/(w*R), np.abs(v)/(hh*R)); b = ss(1.06, .92, e)*k
        if k == 1: b *= 1-.85*ss(.10, .04, np.abs(u)/(w*R))-.0*u; b *= 1-.85*ss(.10, .04, np.abs(v)/(hh*R))
        m = np.maximum(m, b)
    return c+G(m, 1.1)[..., None]*rgb(1.5, 1.6, 1.65)
def lids(slack=0):
    w = .64; t = np.clip(1-((X+.02)/w)**2, 0, None); up = -(.30-slack*.05)*t**.72*(1+.16*X)+.03*X; lo = (.19+slack*.06)*t**.85*(1-.10*X)+.03*X; return up, lo, t
def eye_scene(out):
    up, lo, t = lids(.6 if out else 0); inside = np.minimum(Y-up, lo-Y); inside = np.where(t > 0, inside, -np.sqrt((np.abs(X+.02)-.64).clip(0)**2+(Y-.03*X)**2)); op = ss(-.004, .010, inside)
    R = .70; ball = np.sqrt(np.clip(R*R-X**2-Y**2, 0, None))-R+.30; ball = np.maximum(ball, -.2)
    fold = up-.115-.03*t; brow = .20*np.exp(-((Y+1.02)/.34)**2); under = .055*np.exp(-((Y-lo-.17)/.075)**2)*t
    hs = np.maximum(ball if not out else ball*.45, -.02)*ss(-.95, -.1, -np.hypot(X, Y*1.15))+.055*np.exp(-(np.clip(-inside, 0, None)/.10)**2)+brow+under*.6+.18*np.exp(-((X+1.12)/.30)**2)
    hs -= .045*np.exp(-((Y-fold)/.020)**2)*ss(0, .3, t); hs -= .012*np.exp(-((Y-lo-.24-.05*X)/.02)**2)*ss(.1, .6, t); hs -= .008*np.exp(-((Y-lo-.13)/.012)**2)*ss(.2, .8, t)
    rim = np.exp(-((inside+.012)/.022)**2); red = .30*np.exp(-(np.clip(-inside, 0, None)/.09)**2)+rim*.55; a = skin(red+(.35*np.exp(-(inside/.2)**2) if out else 0)); hs = skinbump(hs, 1-.6*rim)
    if out:
        m, mb = meat(51); depth = ss(0, .20, inside); hi = -.10-.50*depth+mb*1.4; ai = mix(m, rgb(.03, .0, .003), ss(.35, 1.1, depth*1.25)); gl = np.ones((N, N))
    else:
        hi = ball-.055; ai = rgb(.84, .74, .68)*np.ones((N, N, 1)); ai = mix(ai, rgb(.80, .38, .32), ss(.30, .62, np.abs(X))*.65)
        r2 = np.random.RandomState(5); V = strokes(veins([(s*.62, .02+.05*r2.randn(), (np.pi if s > 0 else 0)+r2.randn()*.5) for s in (-1, 1) for _ in range(9)], 6, 24, .018, .16, .34), 2.0, blur=.7); ai = mix(ai, rgb(.60, .05, .05), np.clip(V*.85, 0, 1))
        ia, im, ib = iris(.0, -.035, .245); ai = mix(ai, ia, im); hi = hi+ib+.035*np.exp(-(np.hypot(X, Y+.035)/.24)**4); car = np.exp(-(((X+.585)/.05)**2+((Y+.0)/.04)**2)); ai = mix(ai, rgb(.72, .26, .24), ss(.2, .7, car)); hi = hi+car*.04; hi += .022*np.exp(-((lo-Y)/.013)**2); gl = np.ones((N, N))
    h = hs*(1-op)+hi*op; alb = a*(1-op[..., None])+ai*op[..., None]; gloss = np.clip(op*gl+rim*.75+.10, 0, 1); c = shade(h, alb, gloss, 1)
    c *= (1-op*.62*np.exp(-((Y-up)/.085)**2))[..., None]
    if not out: c = glint(c, 0, -.035, .245)
    r = np.random.RandomState(8); L = []
    for i in range(150):
        x = r.uniform(-.60, .60); u = 1-((x+.02)/.64)**2
        if u <= .02: continue
        y = -(.30-(.03 if out else 0))*u**.72*(1+.16*x)+.03*x; ln = r.uniform(.12, .22)*(.75+.5*(x+.6)); an = -np.pi/2+x*1.05+r.randn()*.13; L.append(([(x+np.cos(an)*ln*k/9+x*.10*(k/9)**2, y+.012+.05*np.sin(k/9*np.pi)*.5+np.sin(an)*ln*(k/9)**1.35) for k in range(10)], r.uniform(.7, 1.15)))
    for i in range(70):
        x = r.uniform(-.5, .58); u = 1-((x+.02)/.64)**2; y = (.19+(.036 if out else 0))*max(u, 0)**.85*(1-.10*x)+.03*x; ln = r.uniform(.05, .10); an = np.pi/2-x*.9+r.randn()*.2; L.append(([(x+np.cos(an)*ln*k/6, y+.012+np.sin(an)*ln*k/6) for k in range(7)], r.uniform(.4, .65)))
    for i in range(240):
        x = r.uniform(-.75, .85); y = -.86-.10*np.cos(x*1.5)+r.randn()*.055; an = -.45-.25*x+r.randn()*.22; ln = r.uniform(.10, .19); L.append(([(x+np.cos(an)*ln*k/6, y+np.sin(an)*ln*k/6+.02*(k/6)**2) for k in range(7)], r.uniform(.7, 1.2)))
    s = strokes(L, 3.0); c = c*(1-.35*G(np.roll(s, (7, 4), (0, 1)), 3))[..., None]; c = mix(c, rgb(.018, .012, .012), np.clip(s*1.15, 0, 1))
    if out: c = blood(c, h, np.maximum.reduce([drips([(-.32, .17, .72), (-.05, .22, 1.2), (.09, .22, .60), (.30, .17, 1.2), (.44, .10, .45)], 1), .75*ss(-.07, .0, ragged(inside, 61, .022))*ss(.09, .0, inside)]))
    return finish(c)
def ball_sprite(kind):
    r = np.hypot(X, Y)/.80; m = ss(1.0, .985, r); h = np.sqrt(np.clip(1-r*r, 0, None))*.62; a = rgb(.84, .74, .68)*np.ones((N, N, 1)); q = np.random.RandomState(4)
    V = strokes(veins([(np.cos(t)*.78, np.sin(t)*.78, t+np.pi+q.randn()*.4) for t in q.uniform(0, 6.28, 30)], 9, 30, .019, .15, .3), 3.0, blur=.8); a = mix(a, rgb(.58, .04, .05), np.clip(V, 0, 1)*.9); a = mix(a, rgb(.62, .16, .14), ss(.62, 1, r)*.75); ia, im, ib = iris(0, 0, .33); a = mix(a, ia, im); h += ib+.05*np.exp(-(np.hypot(X, Y)/.32)**4)
    c = glint(shade(h, a, np.ones((N, N)), .8, amb=.42), 0, 0, .33); c *= (1-.55*ss(.72, 1, r)**2)[..., None]; bl = ss(.75, 1.02, 1+ragged(r-1, 71, .11)); return finish(blood(c, h, bl*.8), 0), m
def nose_h():
    b = .34*np.exp(-(X/(.23+.05*ss(-1, .2, Y)))**2)*ss(.45, .05, Y)*(.55+.45*ss(-1, .1, Y)); tip = .47*np.exp(-((X/.23)**2+((Y-.17)/.23)**2)**1.15); ala = sum(.25*np.exp(-(((X-s*.245)/.150)**2+((Y-.27)/.150)**2)**1.15) for s in (-1, 1)); h = smax(smax(b, tip, .13), ala, .13)
    h -= sum(.040*np.exp(-((np.hypot((X-s*.235)/.95, (Y-.26)/1.05)-.200)/.034)**2)*ss(-.02, .10, s*X-.24)*ss(-.02, .12, Y-.10) for s in (-1, 1)); return h
def nostril(): return np.maximum.reduce([ss(1.12, .82, np.hypot((X-s*.155+(Y-.40)*s*.35)/.095, (Y-.395)/.060)) for s in (-1, 1)])
def nose_mask(): return np.maximum.reduce([1-np.hypot(X/.29, (Y-.10)/.42), 1-np.hypot((np.abs(X)-.24)/.23, (Y-.26)/.23), np.minimum(1-np.abs(X)/.20, np.minimum((Y+.62)*2.2, (.3-Y)*3))*.9])
def nose_scene(out):
    h = nose_h(); phil = -.030*np.exp(-(X/.05)**2)*ss(.50, .62, Y)+.022*(np.exp(-((X-.085)/.035)**2)+np.exp(-((X+.085)/.035)**2))*ss(.50, .62, Y); base = .10*np.exp(-((np.abs(X)-.85)/.4)**2)+phil+.10*ss(.55, 1.2, Y)*np.exp(-(X/.5)**2)
    red = .30*np.exp(-((X/.3)**2+((Y-.2)/.3)**2))
    if not out:
        no = nostril(); H = skinbump(h+base, 1.35)-no*.28; a = mix(skin(red), rgb(.05, .012, .012), no*.97); black = cells(420, 15, 1.9)*np.exp(-((X/.32)**2+((Y-.15)/.32)**2)**2); a = mix(a, rgb(.22, .13, .09), black*.6); oil = .20+.30*np.exp(-((X/.26)**2+((Y-.1)/.45)**2)); return finish(shade(H, a, np.clip(oil*(1+.5*noise(60, 16, 2)), 0, 1), 1.15))
    d = ragged(nose_mask(), 63, .055); op = ss(-.01, .03, d); m, mb = meat(55); hole = np.maximum.reduce([ss(1.05, .75, np.hypot((X-s*(.105+(Y-.1)*.12))/(.085+.05*ss(-.25, .35, Y)), (Y-.12)/.30)) for s in (-1, 1)]); bone = np.exp(-((np.hypot(X/.25, (Y-.11)/.38)-1)/.10)**2)
    ai = mix(mix(m, rgb(.80, .66, .50), bone*ss(-.4, .5, noise(14, 64))*.8), rgb(.02, 0, .002), hole); H = skinbump(base+h*.18*(1-op), 1.2)*(1-op)+(-.06-.10*ss(0, .4, d)+mb*1.3+bone*.05-hole*.4+.07*np.exp(-(X/.03)**2)*ss(.5, .3, Y))*op; H += .03*np.exp(-(d/.03)**2); a = mix(skin(red+.6*np.exp(-(d/.10)**2)), ai, op); c = shade(H, a, np.clip(op+.15+.6*np.exp(-(d/.04)**2), 0, 1), 1)
    return finish(blood(c, H, np.maximum(drips([(-.30, .42, .82), (-.13, .5, 1.2), (.04, .5, .72), (.17, .5, 1.2), (.35, .40, .66)], 2, .026), .8*ss(-.05, 0, d)*ss(.07, .0, d))))
def nose_sprite(_):
    d = ragged(nose_mask(), 63, .055); no = nostril(); H = skinbump(nose_h(), 1.35)-no*.28; a = mix(skin(.30*np.exp(-((X/.3)**2+((Y-.2)/.3)**2))), rgb(.05, .012, .012), no*.97); H -= .09*ss(.10, -.02, d); c = shade(H, a, np.clip(.3+.3*np.exp(-(X/.2)**2), 0, 1), 1.1); return finish(blood(c, H, ss(.11, .02, d+noise(22, 66)*.03)), 0), ss(-.012, .004, d)
def lips(gape=0.):
    t = np.clip(1-(X/.66)**2, 0, None); top = -(.215*t**.8+.035*np.exp(-((np.abs(X)-.13)/.10)**2)-.050*np.exp(-(X/.06)**2))-gape*.30*t**.7; bot = .275*t**.75+gape*.50*t**.6; mu = .012*np.sin(X*9)*t+.018*np.exp(-(X/.1)**2)*(1-gape)-gape*.24*t**.75; ml = mu*(1-gape)+gape*(.40*t**.65)+.003; return t, top, bot, mu, ml
def lipskin(t, top, bot, mu, ml):
    u = np.clip((Y-top)/(mu-top+1e-4), 0, 1); l = np.clip((Y-ml)/(bot-ml+1e-4), 0, 1); up = (Y > top)&(Y < mu)&(t > 0); lo = (Y > ml)&(Y < bot)&(t > 0); H = np.where(up, .135*np.sin(np.pi*np.clip(u*.72+.10, 0, 1))**.8*t**.35, 0)+np.where(lo, .175*np.sin(np.pi*np.clip(l*.80+.16, 0, 1))**.8*t**.35, 0); cr = noise(34, 17, 4, 1.9, .28); cr2 = noise(80, 18, 3, 1.4, .3); H -= (np.clip(cr, 0, 9)*.013+np.clip(cr2, 0, 9)*.005)*(up|lo); m = G((up|lo).astype(float), 2.2)
    a = mix(rgb(.60, .20, .19)*np.ones((N, N, 1)), rgb(.40, .09, .10), ss(0, 1.5, cr)); a = mix(a, rgb(.80, .55, .46), ss(.9, 1.7, noise(26, 19))*.55); return H, m, a
def teeth(yc, hgt, n, s, seed, wid=.60):
    r = np.random.RandomState(seed); H = np.zeros((N, N)); M = np.zeros((N, N)); A = rgb(.8, .7, .5)*np.ones((N, N, 1)); w = np.array([1.24, 1.0, 1.04, .88, .84, .78][:n])*(1 if s > 0 else np.array([.86, .92, 1.04, 1, 1, 1][:n])); e = np.concatenate([[0], np.cumsum(w)]); e = e/e[-1]*wid
    for i in range(n-1, -1, -1):
        for sg in (-1, 1):
            cx = sg*(e[i]+e[i+1])/2+r.randn()*.004; hw = (e[i+1]-e[i])/2*1.10; hh = hgt*(1.06-.13*(i == 1)+.10*(i == 2)-.045*i)*(1+r.randn()*.06); an = r.randn()*.055+sg*.02*i; u, v = (X-cx)*np.cos(an)+(Y-yc)*np.sin(an), (-(X-cx)*np.sin(an)+(Y-yc)*np.cos(an))*s/hh; v = v+.012*np.sin(u*60+i)
            tip = .5*((i == 2)*1.0+(i > 2)*.45); prof = hw*(.80+.20*ss(0, .62, v))*(1-tip*ss(.62, 1.02, v))*np.where(v < .22, np.sqrt(np.clip(1-((.22-v)/.26)**2, 0, 1)), 1); d = np.abs(u)/np.maximum(prof, 1e-3); q = np.maximum(d, np.maximum(v-.86, 0)/.14+np.minimum(d, 1)**6*.35*(v > .8)); b = ss(1.0, .93, q)*(v > -.05)*(v < 1.04)
            hq = (.105-.075*(e[i]/wid)**2)*np.sqrt(np.clip(1-np.minimum(d, 1)**2.6, 0, None))*(.82+.18*np.sin(np.clip(v, 0, 1)*2.6))-.004*np.exp(-((np.abs(u)/hw-.36)/.10)**2)*(i < 2)*ss(.3, .9, v); base = np.array([.86, .77, .58])*(1+r.randn()*.045); a = mix(base[None, None]*np.ones((N, N, 1)), rgb(.70, .50, .20), ss(.42, .02, v)*(.55+.4*ss(-.5, 1, noise(20, 260+seed)))); a = mix(a, rgb(.60, .62, .60), ss(.84, 1.0, v)*.55*(i < 3)); a = mix(a, rgb(.38, .22, .08), np.exp(-((d-.96)/.10)**2)*.6*ss(.9, .1, v)); a = mix(a, rgb(.52, .36, .16), np.exp(-((u/hw-r.uniform(-.5, .5))/.02)**2)*.35)
            a = a*(1-.5*(e[i]/wid)**2); up = b*(hq > H); H = np.where((b > .02)&(hq*b > H), hq*b, H); A = mix(A, a, np.where(up > 0, b, 0)); M = np.maximum(M, b)
    return H, M, A
def mouth_in(top, bot, seed=71):
    m, mb = meat(seed); g = mix(rgb(.63, .24, .23)*np.ones((N, N, 1)), rgb(.44, .08, .09), ss(-.3, 1.4, noise(20, seed+3))); return m, mb, g
def lips_scene(out):
    t, top, bot, mu, ml = lips(); chin = .10*np.exp(-((X/.45)**2+((Y-.98)/.34)**2))+.05*np.exp(-((np.abs(X)-.95)/.3)**2)-.05*np.exp(-((Y-.42)/.10)**2)*np.exp(-(X/.4)**2)+(-.026*np.exp(-(X/.05)**2)+.016*np.exp(-((np.abs(X)-.085)/.04)**2))*ss(-.24, -.36, Y)*ss(-.98, -.62, Y); a = skin(.22*np.exp(-((X/.7)**2+(Y/.45)**2)))
    if not out:
        H, m, la = lipskin(t, top, bot, mu, ml); seam = np.exp(-((Y-(mu+ml)/2)/.010)**2)*ss(0, .05, t); h = skinbump(chin, 1)*(1-m)+(H+chin)*1.0*m-seam*.10; c = shade(h, mix(mix(a, la, m), rgb(.07, .01, .012), np.clip(seam, 0, 1)*.95), np.clip(.14+m*.62*(1+.3*noise(40, 20, 2)), 0, 1), 1.05); return finish(c)
    ins = np.where(t > 0, np.minimum(Y-top, bot-Y), -np.hypot(np.clip(np.abs(X)-.66, 0, None), Y)); d = ragged(ins, 73, .022)+.035; op = ss(-.006, .014, d); m, mb, g = mouth_in(top, bot); H1, M1, A1 = teeth(-.13, .165, 6, 1, 1); H2, M2, A2 = teeth(.205, .145, 6, -1, 2, .55); hi = .02+mb*.35+.04*np.cos(X*2.2)-.03; sc = .012*np.abs(np.sin(X*15)); gm = np.maximum(ss(-.115-sc-.012, -.125-sc-.03, Y), ss(.200+sc, .215+sc, Y)); ai = mix(rgb(.05, .003, .006)*np.ones((N, N, 1)), g, gm); hi = np.where(gm > .5, hi+.055, hi-.10); hi = G(hi, 1.5); fl = np.exp(-(d/.045)**2); ai = mix(ai, m, fl); ai = mix(ai, A1, M1); ai = mix(ai, A2, M2); hi = hi*(1-np.maximum(M1, M2))+np.maximum(H1, H2)+.02*np.maximum(M1, M2); H = (skinbump(chin, 1)+.05*np.exp(-(d/.04)**2))*(1-op)+hi*op; c = shade(H, mix(mix(a, rgb(.60, .16, .15), .6*np.exp(-(d/.11)**2)), ai, op), np.clip(op+.12+.6*np.exp(-(d/.05)**2), 0, 1), .8)
    return finish(blood(c, H, np.maximum.reduce([drips([(-.42, .16, .55), (-.24, .24, 1.2), (-.02, .27, .66), (.12, .27, 1.2), (.40, .18, .74)], 3, .024), .75*ss(-.045, 0, d)*ss(.05, .0, d), .7*ss(.75, 1.4, noise(9, 74))*op])))
def lips_sprite(_):
    t, top, bot, mu, ml = lips(.10); H, m, la = lipskin(t, top, bot, mu, ml); d = np.where(t > 0, np.maximum(np.minimum(Y-top, mu-Y), np.minimum(Y-ml, bot-Y)), -.1); d = ragged(d, 75, .012)+.022; c = shade(H, la, np.ones((N, N))*.8, 1); return finish(blood(c, H, ss(.040, .004, d+noise(20, 76)*.012)), 0), ss(-.004, .006, d)*ss(0, .02, t+.02)
def tongue_h():
    w = .30*(1-.25*ss(.2, .75, Y)); cy = .74; q = np.where(Y < cy-.24, np.abs(X)/w, np.hypot(X/w, (Y-cy+.24)/.26)); H = .26*np.sqrt(np.clip(1-q**2.4, 0, None))*ss(-.30, .25, Y)-.045*np.exp(-(X/.022)**2)*ss(.62, .3, Y); return q, H
def tongue_tex(H):
    p = cells(5200, 23, 2.3); f = cells(230, 24, 4.2); H = H+p*.010+f*.014+noise(60, 25, 3)*.004; a = mix(rgb(.62, .24, .23)*np.ones((N, N, 1)), rgb(.80, .55, .48), np.clip(p*.75, 0, 1)*ss(.7, .1, np.abs(X)/.3)); a = mix(a, rgb(.72, .12, .13), f); return H, mix(a, rgb(.40, .10, .14), ss(.8, 1.8, noise(7, 26))*.5)
def tongue_scene(out):
    t, top, bot, mu, ml = lips(1.); H, m, la = lipskin(t, top, bot, mu, ml); op = ss(-.004, .012, np.where(t > 0, np.minimum(Y-mu, ml-Y), -.1)); me, mb, g = mouth_in(top, bot); H1, M1, A1 = teeth(-.27, .17, 6, 1, 4, .57); H2, M2, A2 = teeth(.41, .13, 6, -1, 5, .50); ai = mix(rgb(.045, .004, .007)*np.ones((N, N, 1)), rgb(.36, .06, .07), ss(.25, .6, np.hypot(X/.62, (Y-.05)/.42))); hi = -.30+.18*ss(.3, .7, np.hypot(X/.62, (Y-.05)/.42)); ai = mix(ai, A1, M1); ai = mix(ai, A2, M2); hi = np.where(M1 > .5, H1-.08, np.where(M2 > .5, H2-.07, hi)); base = skinbump(.10*np.exp(-((X/.5)**2+((Y-1.05)/.22)**2)), 1); h = base*(1-m)*(1-op)+H*m*(1-op)+hi*op; alb = mix(mix(skin(.25*np.exp(-((X/.7)**2+(Y/.7)**2))), la, m), ai, op); gl = np.clip(.14+.6*m+op, 0, 1); q, T = tongue_h()
    if not out: TH, ta = tongue_tex(T); tm = ss(1.0, .975, q)*np.where(Y < mu+.10, 0, 1)*ss(.02, .22, Y-mu*0+.12); h = h*(1-tm)+(TH+.02)*tm; alb = mix(alb, ta, tm); return finish(shade(h, alb, np.clip(gl+tm, 0, 1), 1))
    st = ragged(1-np.hypot(X/.27, (Y-.14)/.12), 81, .22); sm = ss(0, .12, st); ring = np.exp(-((np.hypot(X/.27, (Y-.14)/.12)-.55)/.12)**2); h = h*(1-sm)+(-.10+.14*np.sqrt(np.clip(st, 0, 1))+mb*2)*sm; alb = mix(alb, mix(me, rgb(.85, .60, .50), ring*.35), sm); c = shade(h, alb, np.clip(gl+sm, 0, 1), .9); pool = ss(.18, .33, Y)*op*(1-M2)*ss(.33, .28, np.abs(X)+0*Y)
    return finish(blood(c, h, np.maximum.reduce([drips([(-.30, .50, .95), (-.10, .40, 1.2), (.10, .40, .82), (.26, .45, 1.2)], 4, .030), pool*.9, .7*ss(.6, 1.3, noise(8, 82))*np.maximum(M2, op*.6)])))
def tongue_sprite(_):
    q, T = tongue_h(); TH, ta = tongue_tex(T); cut = ragged(Y+.16, 83, .05); m = ss(1.0, .975, q)*ss(-.01, .01, cut); c = shade(TH, ta, np.ones((N, N)), 1); return finish(blood(c, TH, np.maximum(ss(.14, .02, cut+noise(16, 84)*.05), drips([(-.12, -.1, .25), (.08, -.1, .42)], 5, .02))), 0), m
def curve(pts, n=160):
    p = np.array(pts, float); t = np.linspace(0, len(p)-1, n); return np.column_stack([map_coordinates(p[:, k], [t], order=3, mode='nearest') for k in (0, 1)])
def ridge(pts, w, hgt, taper=.0):
    c = curve(pts); best = np.full((N, N), 9.); al = np.zeros((N, N))
    for i, (x, y) in enumerate(c): d = np.hypot(X-x, Y-y); k = d < best; best = np.where(k, d, best); al = np.where(k, i/len(c), al)
    return hgt*np.exp(-(best/w)**2)*(1-taper*al)
def ear_out():
    th = np.arctan2(Y+.10, X-.02); r = np.hypot((X-.02)/.86, Y+.10); R = .60+.10*np.sin(th*1-.9)*-1*.6+.05*np.cos(2*th); R = np.where(Y > .2, R*(1-.18*ss(.2, .8, Y)*ss(-.1, .5, np.abs(X-.02))), R); return R-r
E = {}
def ear_h():
    if E: return E['h'], E['d']
    d = np.maximum(.60-np.hypot((X-.05)/.78, (Y+.16)/.98), .26-np.hypot((X+.06)/.92, (Y-.50)/1.05)); d = smax(d, .30-np.hypot((X+.02)/.95, (Y-.22)/1.3), .16); h = .16*ss(0, .10, d); helix = ridge([(-.16, -.02), (-.31, -.20), (-.32, -.46), (-.10, -.67), (.18, -.66), (.40, -.42), (.42, -.10), (.32, .20), (.18, .44)], .070, .17, .45); anti = ridge([(-.02, -.44), (.14, -.32), (.20, -.06), (.17, .16), (.04, .31)], .075, .13, .1); anti2 = ridge([(-.18, -.30), (-.02, -.27), (.14, -.18)], .055, .09); tr = .17*np.exp(-(((X+.27)/.085)**2+((Y-.10)/.12)**2)**1.3); atr = .12*np.exp(-(((X-.02)/.09)**2+((Y-.33)/.075)**2)**1.3); lobe = .10*np.exp(-(((X+.05)/.19)**2+((Y-.54)/.17)**2)**1.3); con = -.20*np.exp(-(((X+.0)/.18)**2+((Y-.06)/.20)**2)**1.4); can = -.32*np.exp(-(((X+.12)/.075)**2+((Y-.12)/.085)**2)**1.2); E['h'] = h+smax(helix, smax(anti, anti2, .04), .03)+tr+atr+lobe+con+can-.05*np.exp(-((ridge([(-.24, -.10), (-.26, -.30), (-.08, -.54), (.18, -.60), (.38, -.42), (.42, -.12)], .05, 1)-1)/.6)**2)*0; E['d'] = d; return E['h'], d
def hair(c, k):
    r = np.random.RandomState(27); L = []
    for i in range(900):
        g = r.randint(0, 26); x0 = 1.12-g*.085+r.randn()*.022; y0 = -1.25+max(0, .55-g*.03)*r.rand(); n = r.randint(12, 26); bend = .012+.010*np.sin(g*2.1); x, y = x0, y0; pts = []
        for q in range(n): pts.append((x, y)); x += (-.010+bend*np.sin(q*.28+g))*(1 if x0 < .5 else .35); y += .062*(1 if x0 > .72 else max(.12, 1-q*.075-g*.012))
        L.append((pts, r.uniform(.45, 1.1)))
    s = strokes(L, 2.2); tone = noise(70, 29, 2, 3, .3); return mix(c*(1-.55*G(np.roll(s, (6, 5), (0, 1)), 6))[..., None], rgb(.050, .032, .028)*(1+1.1*ss(.4, 1.6, tone))[..., None], np.clip(s*1.2, 0, 1)*k)
def ear_scene(out):
    h, d = ear_h(); base = .07*np.exp(-((X+1.0)/.4)**2); red = .22*ss(0, .2, d)+.30*np.exp(-(((X+.12)/.12)**2+((Y-.12)/.12)**2))
    if not out:
        H = skinbump(base+h*1.25, .75)-.03*np.exp(-(d/.02)**2); can = np.exp(-(((X+.12)/.062)**2+((Y-.12)/.07)**2)**1.3); return finish(hair(shade(H, mix(skin(red), rgb(.04, .01, .01), np.clip(can*1.1, 0, 1)), np.clip(.22+.1*noise(50, 28, 2), 0, 1), 1.5), 1))
    e = ragged(.42-np.hypot((X+.03)/.78, (Y-.02)/1.28), 85, .045); op = ss(-.008, .02, e); m, mb = meat(57); can = np.exp(-(((X+.12)/.085)**2+((Y-.10)/.10)**2)**1.3); cart = np.exp(-((np.hypot((X+.05)/.20, (Y-.05)/.30)-1)/.13)**2); H = skinbump(base, 1)*(1-op)+(-.05+mb*1.4+cart*.05-can*.4)*op+.035*np.exp(-(e/.025)**2); a = mix(skin(.7*np.exp(-(e/.09)**2)), mix(mix(m, rgb(.80, .70, .62), cart*ss(-.5, .4, noise(13, 86))*.8), rgb(.015, 0, .002), np.clip(can*1.2, 0, 1)), op); c = hair(shade(H, a, np.clip(op+.14+.6*np.exp(-(e/.04)**2), 0, 1), 1), 1)
    return finish(blood(c, H, np.maximum.reduce([drips([(-.24, .38, .82), (-.10, .50, 1.2), (.06, .52, .76), (.18, .44, 1.2)], 6, .026), .8*ss(-.05, 0, e)*ss(.06, 0, e)])))
def ear_sprite(_):
    h, d = ear_h(); H = skinbump(h*1.25, .75); can = np.exp(-(((X+.12)/.062)**2+((Y-.12)/.07)**2)**1.3); cut = ss(-.20, -.42, X+.10*np.sin(Y*6)+noise(14, 87)*.03)*ss(-.45, -.2, Y)*ss(.62, .3, Y); c = shade(H, mix(skin(.22*ss(0, .2, d)), rgb(.04, .01, .01), np.clip(can*1.1, 0, 1)), np.ones((N, N))*.3, 1.5); return finish(blood(c, H, np.maximum(cut, ss(.6, 1.5, noise(7, 88))*.6)), 0), ss(-.004, .010, d)*(1-ss(.75, .95, cut))
def lobes(n, seed):
    r = np.random.RandomState(seed); m = np.ones((N, N)); p = r.randint(0, N, (n, 2)); m[p[:, 0], p[:, 1]] = 0; d, ix = EDT(m, return_indices=True); t = r.rand(N, N)[ix[0], ix[1]]; return d, t
def belly(_=0):
    h = .16*np.exp(-(X/.95)**2)-.05*np.exp(-(X/.05)**2)*ss(-.05, -.5, Y)*.35; nv = np.hypot(X/.085, (Y-.02)/.13); h -= .20*np.exp(-nv**2.4)-.030*np.exp(-((nv-1.35)/.42)**2); h += .035*np.exp(-(((X-.0)/.03)**2+((Y+.03)/.045)**2)); a = mix(skin(.35*np.exp(-(nv/1.3)**2)), rgb(.30, .10, .08), np.exp(-nv**3)*.75); st = np.clip(noise(20, 90, 2, 1.9, .3), 0, 9)*np.exp(-((np.abs(X)-.7)/.22)**2); a = mix(a, rgb(.80, .52, .50), np.clip(st*.9, 0, .7)); return finish(shade(skinbump(h-st*.008, .9), a, np.clip(.16+.05*noise(50, 28, 2), 0, 1), 1.2))
def fat(_=0):
    d, t = lobes(520, 91); d2, t2 = lobes(2600, 92); h = .10-(d/36)**2*.055-(d2/14)**2*.016+noise(5, 93, 3)*.05; gap = ss(9, 24, d); a = mix(rgb(.93, .70, .27)*(1+.16*(t-.5)[..., None]+.10*(t2-.5)[..., None]), rgb(.74, .30, .10), gap*.75); r = np.random.RandomState(94); V = strokes(veins([(r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 6.3)) for _ in range(26)], 95, 34, .022, .13, .45), 2.6, blur=.8); a = mix(a, rgb(.55, .03, .03), np.clip(V, 0, 1)*.85); c = shade(h, a, np.ones((N, N))*.9, 1.1, amb=.42); return finish(blood(c, h, ss(.55, 1.5, noise(6, 96, 5))*.85))
def tube(pts, w, z, seed):
    im = Image.new('L', (N, N)); c = curve(pts, 1400); d = ImageDraw.Draw(im); d.line([((x+1)/2*N, (y+1)/2*N) for x, y in c], fill=255, width=1); idx = np.zeros((N, N)); px = np.clip(((c+1)/2*N).astype(int), 0, N-1); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))]); on = np.ones((N, N)); on[px[:, 1], px[:, 0]] = 0; idx[px[:, 1], px[:, 0]] = L; dist, ix = EDT(on, return_indices=True); s = G(idx[ix[0], ix[1]], .8); q = dist/(N/2)/w; bump = 1+.10*np.sin(s*46+seed)+.05*np.sin(s*21+seed*2); q = q/bump; return z+w*.95*np.sqrt(np.clip(1-q*q, 0, None)), q, s
def guts(_=0):
    r = np.random.RandomState(97); H = np.full((N, N), -.35); A = rgb(.30, .02, .02)*np.ones((N, N, 1)); P = []
    for k in range(5):
        y0 = -.62+k*.34; P.append(([(-1.25, y0)]+[(-.95+j*.27+r.uniform(-.05, .05), y0+(.17 if j % 2 else -.15)+r.uniform(-.05, .05)) for j in range(8)]+[(1.25, y0)], .150, -.12+.05*(k % 2)))
    P += [([(-.75, -1.1), (-.55, -.45), (-.15, -.25), (.1, .15), (-.25, .5), (-.05, 1.1)], .155, .06), ([(1.1, -.55), (.55, -.35), (.45, .10), (.75, .45), (.35, .75), (.55, 1.1)], .160, .09), ([(-1.1, .55), (-.6, .62), (-.35, .30), (-.62, -.02), (-1.1, .05)], .150, .11)]
    for i, (pts, w, z) in enumerate(P):
        h, q, s = tube(pts, w, z, i); m = (q < 1)&(h > H); f = noise(26, 98+i, 4); a = mix(rgb(.70, .31, .25)*np.ones((N, N, 1)), rgb(.48, .12, .12), ss(-.3, 1.3, f)); a = mix(a, rgb(.78, .52, .24), ss(.9, 1.6, noise(12, 120+i))*.55); a = mix(a, rgb(.42, .22, .34), ss(-.1, 1.1, noise(3, 170+i, 3))*.45); arc = np.abs((s*7.5+noise(8, 180+i, 3)*.30+q*.12) % 1-.5); a = mix(a, rgb(.52, .03, .06), np.exp(-(arc/.030)**2)*ss(.05, .35, q)*.75); a = mix(a, rgb(.60, .10, .12), np.exp(-(np.abs((s*22+noise(16, 190+i, 3)*.5) % 1-.5)/.05)**2)*ss(.25, .7, q)*.40); a = mix(a, rgb(.30, .04, .05), ss(.72, 1.0, q)*.75); H = np.where(m, h, H); A = np.where(m[..., None], a, A)
    vv = strokes(veins([(r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 6.3)) for _ in range(30)], 99, 26, .018, .18, .4), 2.0, blur=.7); A = mix(A, rgb(.52, .05, .09), np.clip(vv, 0, 1)*.7)
    lv = 1-np.hypot((X+.55)/.95, (Y+1.02)/.52); lh = .20+.20*np.sqrt(np.clip(lv, 0, 1)); m = lv > 0; H = np.where(m&(lh > H), lh, H); A = np.where(m[..., None], mix(rgb(.36, .08, .06)*(1+.10*noise(60, 131, 3)[..., None]), rgb(.20, .03, .03), ss(.3, 0, lv)), A)
    sm = 1-np.hypot((X-.62)/.62, (Y+.92)/.40); sh2 = .17+.24*np.sqrt(np.clip(sm, 0, 1)); m = (sm > 0)&(sh2 > H); H = np.where(m, sh2, H); A = np.where(m[..., None], mix(rgb(.68, .29, .24)*(1+.10*noise(24, 132, 3, 2, .5)[..., None]), rgb(.62, .24, .24), ss(.3, 0, sm)), A)
    fil = ss(.10, .75, noise(5, 137, 5, 1.6, .7))*ss(.10, -.10, H-G(H, 22)); A = mix(A, rgb(.88, .66, .58), fil*.55); H = H+fil*.03; sl = strokes([([(x0+k*dx+.02*np.sin(k*.9+x0*7), y0+k*dy+.05*np.sin(k/14*3.14)) for k in range(15)], 1) for x0, y0, dx, dy in ((-.7, -.3, .035, .02), (-.1, -.15, .03, .035), (.3, .2, .02, .04), (-.5, .35, .05, .01), (.1, .5, .045, -.012))], 5, blur=1.6); A = mix(A, rgb(.93, .80, .72), np.clip(sl, 0, 1)*.55); H = H+np.clip(sl, 0, 1)*.02
    gb = 1-np.hypot((X+.20+.12*(Y+.5))/.115, (Y+.56)/.23)+noise(5, 138)*.03; gh = .13+.15*np.sqrt(np.clip(gb, 0, 1)); mg = (gb > 0)&(gh > H-.05); H = np.where(mg, np.maximum(gh, H), H); A = np.where(mg[..., None], mix(mix(rgb(.15, .19, .07)*np.ones((N, N, 1)), rgb(.34, .14, .07), ss(-.1, 1, noise(7, 139, 4))*.7), rgb(.08, .06, .03), ss(.4, 0, gb)), A)
    c = shade(H+noise(40, 133, 3)*.0014, A, np.ones((N, N)), .9, amb=.36); return finish(blood(c, H, ss(.7, 1.5, noise(5, 134, 5))*.8*ss(.12, -.12, H)))
def cavity(_=0):
    m, mb = meat(141); H = -.55*np.exp(-(np.hypot(X/.95, Y/1.05))**4)+mb*1.6; A = m
    for k in range(7):
        y = -.95+k*.31; b = np.exp(-(((X)/.15)**2+((Y-y)/.105)**2)**2); H += .17*b; A = mix(A, rgb(.80, .68, .52), b*(.55+.35*ss(-.5, .6, noise(18, 142))))
        for s in (-1, 1):
            if k < 4: rb = np.exp(-((Y-y-.05-.42*np.clip(np.abs(X)-.2, 0, None)**1.5+.0)/.042)**2)*ss(.16, .30, s*X)*ss(1.1, .7, s*X); H += .11*rb; A = mix(A, rgb(.74, .55, .44), rb*.55)
    A = mix(A, rgb(.05, .0, .004), ss(.35, 1.1, np.exp(-(np.hypot(X/.62, Y/.8))**4))*.35); c = shade(H, A, np.ones((N, N)), .9, amb=.30); pool = ss(-.02, .16, 1-np.hypot(X/.80, (Y-1.05)/.62)+noise(5, 143)*.05); return finish(blood(c, H*(1-pool)-.30*pool, np.maximum(pool, ss(.8, 1.6, noise(7, 144))*.7)))
def gut_tile(_=0):
    q = Y/.62; s = X; h = .62*np.sqrt(np.clip(1-(q/(1+.09*np.cos(s*np.pi*3)))**2, 0, None)); f = np.concatenate([noise(16, 151, 4)[:, ::2], noise(16, 151, 4)[:, ::-2]], 1); a = mix(rgb(.70, .31, .25)*np.ones((N, N, 1)), rgb(.46, .11, .12), ss(-.3, 1.3, f)); a = mix(a, rgb(.45, .20, .28), ss(.2, 1, np.cos(s*np.pi*3))*.25); c = shade(h, a, np.ones((N, N)), .8, L=(0, -.75, .8), amb=.4); return finish(c, 0), ss(1.0, .97, np.abs(q)/(1+.09*np.cos(s*np.pi*3)))
def headshape(): return 1-np.hypot(X/(.66-.16*ss(.0, .95, Y)), (Y-.02)/.93)
def facebase():
    h = .42*np.sqrt(np.clip(headshape(), 0, 1)); h += .06*np.exp(-(((np.abs(X)-.34)/.17)**2+((Y-.20)/.15)**2))+.05*np.exp(-((Y+.32)/.09)**2)*np.exp(-(X/.42)**2)-.07*np.exp(-(((np.abs(X)-.25)/.17)**2+((Y+.12)/.11)**2))+.07*np.exp(-((X/.16)**2+((Y-.80)/.10)**2)); return h
def sew(c, name, x, y, unit, el, flip=False, tone=None):
    im = np.asarray(Image.open(f'{OUT}/{name}.webp').convert('RGB'), float)/255; u, v = (X-x)/unit*(-1 if flip else 1), (Y-y)/unit; smp = np.dstack([map_coordinates(im[..., k], [(v+1)/2*(N-1), (u+1)/2*(N-1)], order=1, mode='nearest') for k in range(3)]); rx, ry, cy, so, be = el; e = np.hypot(u/rx, (v-cy)/np.where(v > cy, ry*be, ry)); m = ss(0, 1, np.clip((1-e)/so, 0, 1)); rim = (m > .03)&(m < .4); k = np.median(c[rim], axis=0)/np.maximum(np.median(smp[rim], axis=0), .05) if tone is None else np.array(tone); sat = np.clip((smp.max(2)-smp.min(2)-.26)/.25, 0, 1)[..., None]; return mix(c, np.clip(smp*(np.clip(k, .5, 2)*(1-sat*.7)+sat*.7), 0, 1), m)
def fronthair(c, k=1):
    r = np.random.RandomState(161); L = []
    for i in range(1500):
        g = r.randint(0, 30); a0 = -1.0+g/14.5; x, y = a0*.42+r.randn()*.02, -1.02+.10*abs(a0); side = abs(a0) > .62; n = 30 if side else r.randint(7, 15); pts = []
        for q in range(n): pts.append((x, y)); x += a0*(.052 if q < 7 else .002)+(.004*np.sin(q*.4+g) if side else -.006*np.sign(a0)); y += .024+.0075*min(q, 6)
        L.append((pts, r.uniform(.5, 1.2)))
    s = strokes(L, 2.6); s = np.maximum(s, ss(0, .05, -headshape())*0); return mix(c*(1-.55*G(np.roll(s, (8, 3), (0, 1)), 6))[..., None], rgb(.050, .032, .028)*(1+1.2*ss(.3, 1.6, noise(70, 162, 2, 3, .3)))[..., None], np.clip(s*1.25, 0, 1)*k)
def face(_=0):
    d = headshape(); h = facebase(); bg = ss(-.012, .006, d); c = finish(shade(skinbump(h, .8), skin(.24*np.exp(-(((np.abs(X)-.34)/.2)**2+((Y-.22)/.16)**2))), np.ones((N, N))*.17, 1.1), 0); c = sew(c, 'nose', 0, .17, .36, (.44, .46, .14, .4, 1)); c = sew(c, 'lips', 0, .47, .33, (.80, .46, .02, .4, 1)); c = sew(c, 'eye', -.255, -.10, .245, (.84, .56, -.05, .42, 1)); c = sew(c, 'eye', .255, -.10, .245, (.84, .56, -.05, .42, 1), True); return c, bg
def flayed(_=0):
    d = headshape(); th = [np.arctan2(Y+.10, X-s*.255) for s in (-1, 1)]; re = [np.hypot(X-s*.255, Y+.10) for s in (-1, 1)]; rm = np.hypot(X, (Y-.47)*1.25); ring = np.maximum(np.exp(-(re[0]/.21)**4), np.exp(-(re[1]/.21)**4)); fib = (np.sin(re[0]*150)*np.exp(-(re[0]/.22)**4)+np.sin(re[1]*150)*np.exp(-(re[1]/.22)**4)+np.sin(rm*130)*np.exp(-(rm/.27)**4)*(1-ring)); rest = (1-ring)*(1-np.exp(-(rm/.27)**4)); w = noise(9, 171)*.4; fore = ss(-.22, -.34, Y); cheek = np.sin((X*np.sign(X)*.75-Y*.65+w*.05)*170); fib = fib+rest*(fore*np.sin((X+w*.04)*150)+(1-fore)*cheek); m, mb = meat(172)
    h = facebase()+fib*.0075+mb*.7; A = mix(rgb(.62, .13, .10)*np.ones((N, N, 1)), rgb(.88, .46, .38), ss(.1, 1, fib)*.55); A = mix(A, m, np.full((N, N), .35)); bone = np.exp(-(((np.abs(X)-.36)/.10)**2+((Y-.12)/.05)**2))+.8*np.exp(-((X/.10)**2+((Y-.83)/.06)**2))+.6*np.exp(-((X/.22)**2+((Y+.62)/.10)**2)); A = mix(A, rgb(.86, .74, .58), np.clip(bone, 0, 1)*ss(-.8, .5, noise(12, 173))*.8); ft = ss(.9, 1.5, noise(8, 174))*rest; A = mix(A, rgb(.90, .70, .32), ft*.7); h += ft*.015
    for s in (-1, 1):
        r = np.hypot((X-s*.255)/.145, (Y+.10)/.130); m2 = ss(1.0, .95, r); bh = .30+.13*np.sqrt(np.clip(1-r*r, 0, None)); a = rgb(.88, .80, .74)*np.ones((N, N, 1)); q = np.random.RandomState(5+s); V = strokes(veins([(s*.255+np.cos(t)*.14, -.10+np.sin(t)*.13, t+np.pi) for t in q.uniform(0, 6.28, 16)], 9, 16, .007, .15, .3), 1.5, blur=.6); a = mix(a, rgb(.62, .05, .06), np.clip(V, 0, 1)*.8); ia, im, ib = iris(s*.255, -.10, .062); a = mix(a, ia, im); h = h*(1-m2)+bh*m2; A = mix(A, a, m2); A = mix(A, rgb(.25, .01, .02), np.exp(-((r-1.03)/.07)**2)*.9)
    c = shade(h, A, np.ones((N, N)), .8, amb=.36)
    for s in (-1, 1): c = glint(c, s*.255, -.10, .062)
    c = finish(blood(c, h, ss(.75, 1.5, noise(7, 175, 5))*.75*(1-np.maximum(np.exp(-(re[0]/.13)**6), np.exp(-(re[1]/.13)**6)))), 0); c = sew(c, 'nose-out', 0, .16, .34, (.44, .52, .10, .34, 1), tone=(1, .8, .75)); c = sew(c, 'lips-out', 0, .46, .36, (.80, .50, .04, .3, 1), tone=(1, .7, .65)); return c, ss(-.012, .006, d)
def underside(_=0):
    m, mb = meat(181); d, t = lobes(900, 182); h = mb*1.2+.03-(d/30)**2*.02; a = mix(rgb(.74, .30, .24)*np.ones((N, N, 1)), rgb(.88, .60, .26), ss(.3, 1.3, noise(9, 183))*.7); a = mix(a, rgb(.66, .16, .14), ss(.0, 1.3, noise(12, 184))*.8); return finish(blood(shade(h, a, np.ones((N, N)), 1), h, ss(.5, 1.4, noise(8, 185))*.8), 0)
def face_full(_=0):
    c, m = face(); bgc = rgb(.13, .15, .16)*np.ones((N, N, 1)); return fronthair(mix(bgc, c, m)), None
def flayed_full(_=0):
    c, m = flayed(); bgc = rgb(.13, .15, .16)*np.ones((N, N, 1)); return fronthair(mix(bgc, c, m)), None
def sausage(kind=0):
    q = np.maximum(np.abs(X)-.56, 0)/.27; r = np.hypot(q, (Y-.05*np.cos(X*2.2))/(.255+.012*np.sin(X*7)*(kind == 0)-.03*kind*np.exp(-((np.abs(X+.05)-.28)/.10)**2))); m = ss(1.0, .985, r); h = .27*np.sqrt(np.clip(1-r*r, 0, None)); mk = np.maximum.reduce([np.exp(-((X-.32*Y-c)/.045)**4) for c in (-.5, -.2, .1, .4)])*ss(.95, .6, r)
    if kind == 0:
        a = mix(rgb(.52, .15, .06)*np.ones((N, N, 1)), rgb(.70, .27, .09), ss(-.4, 1.2, noise(7, 201, 5))); a = mix(a, rgb(.05, .02, .012), np.clip(mk*(.8+.5*noise(30, 202)), 0, 1)); h = h-mk*.012+noise(40, 203, 4)*.0035; sp = np.exp(-((Y+.06-.03*np.sin(X*5))/.016)**2)*ss(.34, .1, np.abs(X-.12)); a = mix(a, rgb(.88, .55, .38), sp*.9); h -= sp*.05; g = np.full((N, N), .95)
    else:
        a = skin(.35*np.exp(-((np.abs(X)-.6)/.2)**2)); a = mix(a, rgb(.36, .15, .09), np.clip(mk*.75, 0, 1)*(.6+.4*ss(-.5, .8, noise(30, 202)))); cr = sum(np.exp(-((X-c+.03*np.sin(Y*9+i))/.0085)**2) for i, c in enumerate((-.36, -.31, -.27, .19, .24, .29)))*ss(1, .5, r); h = skinbump(h, .8)-cr*.022; a = mix(a, rgb(.46, .20, .16), np.clip(cr*.5, 0, 1)); n = np.hypot((X-.70)/.145, (Y+.015)/.150); n = np.maximum(n, (.60-X)/.03*.0+n); nm = ss(1.0, .94, n); h = h*(1-nm)+(np.maximum(h, .10)+.028)*nm; na = mix(rgb(.86, .62, .54)*np.ones((N, N, 1)), rgb(.95, .88, .78), ss(.78, .84, X)); na = mix(na, rgb(.12, .07, .05), np.exp(-((n-1.0)/.05)**2)*.8); a = mix(a, na, nm); g = np.clip(.45+nm*.5, 0, 1)
    c = shade(h, a, g, .9)
    if kind:
        rr = np.random.RandomState(9); L = []
        for _ in range(60): x = rr.uniform(-.28, .16); y = rr.uniform(-.15, .12); L.append(([(x+.012*k+rr.randn()*.002, y-.004*k*(1+y*3)) for k in range(8)], rr.uniform(.3, .6)))
        c = mix(c, rgb(.05, .03, .03), np.clip(strokes(L, 2.2), 0, 1)*.8*m)
    return finish(c, 0), m
def arm(level=0):
    h = .34*np.sqrt(np.clip(1-((Y-.03*X)/.92)**2, 0, None))+.03*np.exp(-((Y-.25-.05*X)/.10)**2); tn = np.exp(-((Y+.18-.10*X)/.05)**2)+np.exp(-((Y+.02-.06*X)/.04)**2); h += .012*tn; r = np.random.RandomState(211); V = strokes(veins([(-1, -.35, .1), (-1, .3, -.1), (-.4, .5, -.2)], 212, 90, .024, .05, .10), 9, blur=5); red = [.10, .85, 1.0, 1.0][level]*(.75+.25*ss(-1, .8, noise(3, 213, 3))); a = skin(np.full((N, N), red*.92)); a = mix(a, rgb(.42, .50, .50), np.clip(V, 0, 1)*[.45, .2, .1, 0][level]); a = mix(a, rgb(.72, .10, .08), np.full((N, N), [0, .35, .55, .6][level]))
    h = skinbump(h, 1); g = np.full((N, N), [.35, .6, .7, .8][level])
    if level >= 2:
        for i in range(46 if level == 2 else 64):
            cx, cy = r.uniform(-.92, .92), r.uniform(-.72, .72); R0 = r.uniform(.03, .15)*(1 if i > 5 else 1.35); q = np.hypot((X-cx)/R0, (Y-cy)/(R0*r.uniform(.7, 1)))+noise(9, 214, 2)*.05; m = ss(1.0, .90, q); b = R0*.75*np.sqrt(np.clip(1-q*q, 0, None)); h = np.maximum(h, h+b*.9); a = mix(a, rgb(.93, .66, .42), m*.72); a = mix(a, rgb(.55, .06, .05), np.exp(-((q-1.02)/.07)**2)*.7); g = np.maximum(g, m)
    if level == 3:
        d = noise(4, 215, 5)-.35+.5*np.exp(-((X-.1)/.7)**2-((Y+.05)/.5)**2); op = ss(0, .05, d); m, mb = meat(216); h = h*(1-op)+(h-.05+mb*1.2)*op+.03*np.exp(-(d/.035)**2); a = mix(a, m, op); a = mix(a, rgb(.94, .80, .66), np.exp(-((d+.02)/.035)**2)*.8); g = np.maximum(g, op)
    return finish(shade(h, a, np.clip(g, 0, 1), 1.1))
def limb(out=0):
    h = .40*np.sqrt(np.clip(1-(X/.62)**2, 0, None))*ss(1.6, .2, Y); inn = 1-np.hypot(X/.62, (Y-.25)/.30); red = .25*np.exp(-((Y-.1)/.3)**2)
    if not out: return finish(shade(skinbump(h, 1), skin(red), np.full((N, N), .18), 1.1), 0), ss(0, .02, 1-np.abs(X)/.62)
    d = ragged(inn, 221, .05); op = ss(-.02, .03, d); m, mb = meat(222); fr = ss(.30, .20, d)*op; lo, _t = lobes(900, 223); bn = 1-np.hypot(X/.20, (Y-.25)/.105); bo = ss(0, .05, bn); mr = ss(.35, .5, bn); H = skinbump(h, 1)*(1-op)+(.20+mb*1.4)*op; H = H*(1-fr)+(.24-(lo/26)**2*.03)*fr; H = H*(1-bo)+(.34+.05*np.exp(-((bn-.12)/.12)**2))*bo-mr*.12; a = mix(skin(red+.6*np.exp(-(d/.08)**2)), m, op); a = mix(a, rgb(.93, .70, .27), fr); a = mix(a, rgb(.90, .83, .68), bo); a = mix(a, rgb(.46, .06, .05), mr); c = shade(H, a, np.clip(op+.18, 0, 1), .9)
    return finish(blood(c, H, np.maximum(drips([(-.42, .42, .86), (-.2, .5, 1.2), (.05, .52, .8), (.3, .48, 1.2), (.46, .4, .7)], 7, .028), .6*ss(.8, 1.5, noise(9, 224))*op*(1-bo))), 0), ss(0, .02, 1-np.abs(X)/.62)*ss(-.10, -.02, np.where(Y < .25, d, 1))
COLOR = dict(mizore=(.35, .75, 1.25), yura=(1.3, .35, .75), roro=(.55, .55, .6), zetsu=(1.45, .16, .12), ekuro=(.4, 1.05, .5), mahiru=(1.5, 1.0, .18), sai=(.5, .85, 1.1), yoi=(.85, .6, 1.25), hina=(.35, .33, .36), rinbaku=(.8, .72, .82))
def ball_of(who):
    TINT[0] = COLOR[who]; v = ball_sprite(0); TINT[0] = None; return v
def ball_sick(kind):
    c, m = ball_sprite(0); r = np.hypot(X, Y)/.80
    if kind == 'cloud': f = ss(.52, .30, np.hypot(X, Y)+noise(6, 301)*.03); c = mix(c, rgb(.80, .84, .82)*(1+.10*noise(12, 302)[..., None]), f*.86); c = c+(np.exp(-((X+.17)/.05)**2-((Y+.19)/.05)**2)*.5)[..., None]
    if kind == 'burst': f = ss(-.1, .5, noise(5, 303, 5)+.35)*ss(.38, .46, np.hypot(X, Y)); c = mix(c, rgb(.50, .02, .03), np.clip(f, 0, 1)*.92)
    if kind == 'many':
        c = mix(c, rgb(.90, .84, .78)*(c.mean(2, keepdims=True)*.6+.42), ss(.45, .36, np.hypot(X, Y))); q = np.random.RandomState(8); P = []
        for _ in range(400):
            x, y, R0 = q.uniform(-.6, .6), q.uniform(-.6, .6), q.uniform(.06, .15)
            if np.hypot(x, y)+R0 < .68 and all(np.hypot(x-a, y-b) > R0+d+.012 for a, b, d in P): P.append((x, y, R0))
        for x, y, R0 in P: ia, im, ib = iris(x, y, R0, int(q.randint(99))); c = mix(c, np.clip(ia*1.5, 0, 1), im); c = glint(c, x, y, R0)
    return np.clip(c, 0, 1), m
def nailq(): return np.maximum(np.abs(X-.01*np.sin(Y*7))/.50, np.where(Y < -.10, np.hypot(X/.50, (Y+.10)/(.62+.02*np.sin(X*21)+.015*np.sin(X*47))), np.hypot(X/.50, (Y+.10)/.78)))
def nail(out=0):
    h = .46*np.sqrt(np.clip(1-(X/.80)**2, 0, None))*ss(-1.25, -.45, Y); q = nailq(); m = ss(1.0, .975, q); rag = noise(26, 315, 4); sw = np.exp(-((q-1.10)/.13)**2); a = skin(.55*sw+.25*ss(.3, .9, Y)*0); H = skinbump(h, .9)+.065*np.exp(-((q-1.10)/.075)**2)*(1+.35*rag*ss(.1, .6, Y)); peel_ = np.exp(-((q-1.03)/.022)**2)*ss(.1, .9, rag+.35)*ss(-.2, .5, Y); a = mix(a, rgb(.93, .82, .70), peel_*.8); H += peel_*.02; a = mix(a, rgb(.62, .10, .10), np.exp(-((q-1.015)/.028)**2)*.6)
    if not out:
        rd = np.sin(X*88+noise(6, 316)*.8)*.5+noise(60, 317, 2, 1, .04)*.6; na = mix(rgb(.83, .50, .44)*np.ones((N, N, 1)), rgb(.90, .72, .62), ss(-.6, 1, rd)*.35); br = ss(.10, .75, noise(3, 318, 5)+.62-1.5*np.hypot(X+.12, Y-.02)); na = mix(na, rgb(.23, .035, .09), br*.88); na = mix(na, rgb(.86, .74, .48), ss(-.44, -.53, Y-.12*X**2+rag*.008)); na = mix(na, rgb(.20, .13, .07), np.exp(-((Y+.55-.12*X**2)/.030)**2)*ss(-.6, .6, rag)*.9); na = mix(na, rgb(.95, .80, .74), ss(.34, .26, np.hypot(X/1.15, (Y-.60)/.85))*.75); cr = np.exp(-((X-.21-.05*np.sin(Y*5))/.007)**2)*ss(-.62, -.5, Y)*ss(.12, -.1, Y); na = mix(na, rgb(.30, .04, .04), cr*.9); H = H*(1-m)+(h+.050+.035*np.cos(X*2.6)+rd*.0022-cr*.03)*m
        c = shade(H, mix(a, na, m), np.clip(m*.62+.14, 0, 1), 1); return finish(blood(c, H, np.clip(cr*.8*m+np.exp(-((q-1.0)/.018)**2)*ss(.2, .9, rag+.2)*.7, 0, 1)))
    me, mb = meat(311); rows = np.sin(X*74+noise(7, 312)*1.6); bed = mix(rgb(.60, .09, .08)*np.ones((N, N, 1)), rgb(.88, .40, .34), ss(-.2, 1, rows)*.7); bed = mix(bed, me, ss(-.2, 1, noise(5, 313, 4))*.6); pus = ss(.75, 1.25, noise(7, 314, 5)); bed = mix(bed, rgb(.90, .80, .50), pus*.65); sh = ss(.015, .05, .42-np.hypot((X-.30)/.55, (Y-.38)/.9)+rag*.03)*m; H = H*(1-m)+(h-.055+mb*1.1+rows*.007+pus*.02)*m; bed = mix(bed, rgb(.90, .74, .62), sh); H += sh*.05; a = mix(a, bed, m); c = shade(H, a, np.clip(m+.15, 0, 1), .9)
    return finish(blood(c, H, np.maximum.reduce([drips([(-.36, .55, .9), (-.1, .68, 1.2), (.18, .66, .92), (.38, .5, 1.2)], 8, .030), .9*ss(1.10, 1.0, q)*ss(.88, .98, q), .7*ss(.5, 1.2, noise(6, 319, 5))*m*(1-sh)])))
def nail_off(_=0):
    q = nailq(); d = 1-q; rag = noise(20, 315, 5); m = ss(-.002, .02, d+.02*rag*ss(.2, .6, Y)); h = .13*np.cos(X*2.5); rd = np.sin(X*88+noise(6, 316)*.8)*.5; na = mix(rgb(.87, .66, .54)*np.ones((N, N, 1)), rgb(.88, .76, .52), ss(-.44, -.53, Y-.12*X**2)); br = ss(.10, .75, noise(3, 318, 5)+.62-1.5*np.hypot(X+.12, Y-.02)); na = mix(na, rgb(.36, .07, .10), br*.6); me, mb = meat(327); fl = ss(.18, .42, Y+rag*.10); tag = np.maximum.reduce([ss(1, .7, np.abs(X-x-.03*np.sin(Y*14+x*9))/(.045*(1-ss(.62, y1, Y)*.8)))*ss(.50, .56, Y)*ss(y1, y1-.05, Y) for x, y1 in ((-.30, .82), (-.14, .93), (.03, .86), (.19, .97), (.31, .80))]); m = np.maximum(m, tag); a = mix(na*(1+.03*rd[..., None]), me, np.maximum(fl*.92, tag)); H = h+rd*.002+np.maximum(fl, tag)*(.03+mb); return finish(blood(shade(H, a, np.clip(.7+fl, 0, 1), .8), H, ss(.5, 1.3, noise(7, 313, 5)+fl*.6)), 0), m
def tooth(kind=0):
    r = np.random.RandomState(320+kind); H = np.full((N, N), -1.); ro = np.zeros((N, N))
    def rod(c, w, z=0):
        d = np.abs(X-c)/np.maximum(w, 1e-3); return np.where((d < 1)&(w > .004), z+np.sqrt(np.clip(1-d*d, 0, None))*w*.85, -1)
    if kind == 0:
        w = np.interp(Y, [-.84, -.80, -.66, -.42, -.22, -.10, .2, .55, .80, .87], [0, .15, .225, .245, .205, .175, .150, .100, .045, 0]); w = G(w, 5); c = .05*np.sin((Y+.3)*2.4)*ss(-.1, .9, Y); H = rod(c, w); neck = -.14+.05*np.cos(X*8)
    else:
        w = np.interp(Y, [-.70, -.66, -.50, -.30, -.14, -.02, .04], [0, .33, .405, .400, .345, .300, 0]); w = w*(1+0*X); top = -.62+.055*np.cos(X*15)-.02*np.cos(X*31); w = np.where(Y < top, 0, w); H = rod(0*X, G(w, 3)); neck = -.13+.045*np.cos(X*6)
        for sg, L in ((-1, .80), (1, .70)): cr = sg*(.175+.10*np.sin(np.clip((Y+.1)/.9, 0, 1)*3.0)); wr = np.interp(Y, [-.2, 0, .3, .6, L-.05, L], [.16, .165, .125, .08, .035, 0]); H = np.maximum(H, rod(cr, wr*(Y > -.2), -.03))
    m = ss(-.02, .02, H); h = np.maximum(H, 0); ro = ss(-.02, .03, Y-neck); st = noise(50, 325+kind, 3, 1, .10); a = mix(rgb(.88, .80, .62)*np.ones((N, N, 1)), rgb(.74, .55, .26), ro); a = mix(a, rgb(.72, .73, .70), ss(-.62, -.80, Y)*.6); a = mix(a, rgb(.60, .38, .14), np.clip(ro*ss(-.2, 1.3, st), 0, 1)*.6); a = mix(a, rgb(.45, .26, .09), np.exp(-((Y-neck)/.03)**2)*.6)
    if kind: a = mix(a, rgb(.10, .05, .03), ss(.10, .03, np.hypot((X-.14)/1.3, Y+.40)+noise(14, 321)*.018)); h -= .05*ss(.10, .03, np.hypot((X-.14)/1.3, Y+.40))
    tis = ro*ss(.15, .75, noise(10, 323+kind, 5, 1, .55)+.25*ss(.9, .1, Y)); mt, mb = meat(326); a = mix(a, mix(mt, rgb(.86, .50, .42), np.full((N, N), .3)), tis); h = h+tis*(.030+mb*.8)+st*.0015*ro; c = shade(h, a, np.clip(1-ro*.45+tis, 0, 1), .8, amb=.40); return finish(blood(c, h, ss(.55, 1.3, noise(6, 324+kind, 5)+ro*.35-.15)*(.3+.7*ro)), 0), np.maximum(m, 0)
def sewn(_=0):
    c = lips_scene(False); L = []; r = np.random.RandomState(4)
    for i in range(11): x = -.55+i*.11; L.append(([(x+r.uniform(-.02, .02)+.022*np.sin(k*.5), -.23*np.clip(1-(x/.68)**2, 0, 1)**.6-.05+k*(.33*np.clip(1-(x/.68)**2, .15, 1)+.10)/9) for k in range(10)], 1.0)); L.append(([(x+.05+k*.006, -.02+.03*np.sin(x*9)+k*.012*(1 if i % 2 else -1)) for k in range(6)], .8))
    s = strokes([(p, w) for p, w in L], 7, blur=.6); hole = sum(np.exp(-(((X-p[0][0])/.016)**2+((Y-p[0][1])/.013)**2))+np.exp(-(((X-p[-1][0])/.016)**2+((Y-p[-1][1])/.013)**2)) for p, w in L[::2]); red = G(s, 9); c = mix(c, rgb(.55, .06, .07), np.clip(red*1.3, 0, .55)); c = c*(1-.55*G(np.roll(s, (5, 4), (0, 1)), 2.5))[..., None]; c = mix(c, rgb(.05, .04, .05), np.clip(s*1.2, 0, 1)); c = mix(c, rgb(.16, .0, .01), np.clip(hole, 0, 1)); h = np.zeros((N, N)); return np.clip(blood(c, h, drips([(-.44, .20, .5), (-.11, .27, .78), (.22, .27, .55), (.44, .19, .9)], 9, .016)*.9), 0, 1)
def cluster(_=0):
    q = np.random.RandomState(12); h = noise(3, 331, 3)*.06; a = skin(np.full((N, N), .18)); g = np.full((N, N), .16); P = []; E2 = []
    for _i in range(900):
        x, y, R0 = q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(.06, .19)
        if all(np.hypot(x-u, y-v) > (R0+d)*1.22 for u, v, d in P): P.append((x, y, R0))
    for x, y, R0 in P:
        op = q.uniform(.35, .85); an = q.uniform(-.5, .5); u, v = (X-x)*np.cos(an)+(Y-y)*np.sin(an), -(X-x)*np.sin(an)+(Y-y)*np.cos(an); t = np.clip(1-(u/R0)**2, 0, None); ins = R0*.62*op*t**.7-np.abs(v); m = ss(-.004, .008, ins); r0 = np.hypot(u, v)/R0; ball = R0*.75*np.sqrt(np.clip(1-(r0*.8)**2, 0, None)); h = np.where(r0 < 1.35, h+R0*.42*np.exp(-(r0/.85)**4), h); a = mix(a, rgb(.60, .20, .18), np.exp(-((ins+.006)/.016)**2)*.8*(r0 < 1.3)); a = mix(a, rgb(.86, .78, .72), m); ia, im, ib = iris(x+q.uniform(-.2, .2)*R0, y, R0*.44, int(q.randint(90))); a = mix(a, ia, im*m); g = np.maximum(g, m); E2.append((x, y, R0*.44, m)); h = h*(1-m)+(h-.012+.0*ball)*m
    c = shade(skinbump(h, .8), a, g, 1)
    for x, y, R0, m in E2: c = mix(c, glint(c, x, y, R0), m)
    return finish(c)
def hairmouth(_=0):
    c = tongue_scene(True); r = np.random.RandomState(6); L = []
    for i in range(420): x, y = r.uniform(-.40, .40), r.uniform(-.12, .34); a = np.pi/2+r.randn()*.35; pts = []
    for i in range(420):
        x, y = r.uniform(-.36, .36), r.uniform(-.10, .20); a = np.pi/2+x*.5+r.randn()*.25; pts = []
        for k in range(r.randint(14, 34)): pts.append((x, y)); a += r.randn()*.10+.02*np.sin(k*.4+i); x += np.cos(a)*.035; y += abs(np.sin(a))*.038
        L.append((pts, r.uniform(.5, 1.1)))
    s = strokes(L, 2.4); c = c*(1-.5*G(np.roll(s, (7, 3), (0, 1)), 4))[..., None]; return np.clip(mix(c, rgb(.05, .035, .03)*(1+1.4*ss(.3, 1.5, noise(60, 341, 2, 3, .3)))[..., None], np.clip(s*1.2, 0, 1)), 0, 1)
def floor(_=0):
    a = mix(rgb(.42, .47, .40)*np.ones((N, N, 1)), rgb(.55, .58, .48), ss(.3, 1.2, noise(90, 401, 3))); a = mix(a, rgb(.26, .28, .23), ss(.6, 1.4, noise(60, 402, 3))*.7); a = mix(a, rgb(.36, .34, .22), ss(.2, 1.3, noise(4, 403))*.4); g = np.minimum(np.abs((X*2+1) % 1-.5), np.abs((Y*2+1) % 1-.5)); j = np.exp(-((.5-np.maximum(np.abs((X*1.5+.5) % 1-.5), np.abs((Y*1.5+.5) % 1-.5)))/.008)**2); a = mix(a, rgb(.10, .11, .09), j*.8); return finish(shade(-j*.02+noise(50, 404)*.002, a, np.full((N, N), .35), .3), .4)
def puddle(_=0):
    d = .60-np.hypot(X/1.02, Y/.82)+noise(3, 411, 4)*.16; d = np.maximum(d, .10-np.hypot(X-.62, Y+.60)); d = np.maximum(d, .07-np.hypot(X+.70, Y-.62)); m = ss(-.005, .03, d); h = .022*(1-np.exp(-np.clip(d, 0, None)/.05)); a = mix(rgb(.72, .52, .10)*np.ones((N, N, 1)), rgb(.60, .40, .07), ss(.12, .0, d)); c = shade(h+noise(5, 412)*.004, a, np.ones((N, N)), .6, amb=.5); return finish(c, 0), m*np.clip(.40+.30*np.exp(-d/.05)+.55*ss(.75, 1.0, c.mean(2)), 0, 1)
def soup(_=0):
    q = np.random.RandomState(77); a = mix(rgb(.50, .12, .045)*np.ones((N, N, 1)), rgb(.30, .05, .02), ss(-.4, 1.2, noise(4, 501, 5))); h = noise(6, 502, 3)*.012
    for _i in range(170):
        x, y, R0 = q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(.012, .11)**1.15; d = np.hypot(X-x, Y-y)/R0; m = ss(1, .92, d); a = mix(a, rgb(.86, .46, .10), m*.55); h += np.exp(-((d-.94)/.10)**2)*.010*min(1, R0*14)+m*.004
    for _i in range(60): x, y, R0 = q.uniform(-1, 1), q.uniform(-1, 1), q.uniform(.008, .03); d = np.hypot(X-x, Y-y)/R0; h = np.maximum(h, h+np.where(d < 1, np.sqrt(np.clip(1-d*d, 0, None))*R0*.8, 0)); a = mix(a, rgb(.80, .55, .40), ss(1, .8, d)*.5)
    return finish(shade(h, a, np.ones((N, N)), .7, amb=.42), .5)
ONE = dict(soup=soup, floor=floor, puddle=puddle, **{f'eye-{k}': (lambda k=k: ball_of(k)) for k in COLOR}, **{f'eye-{k}': (lambda k=k: ball_sick(k)) for k in ('cloud', 'burst', 'many')}, nail=nail, **{'nail-out': lambda: nail(1), 'nail-off': nail_off}, tooth=tooth, tooth2=lambda: tooth(1), sewn=sewn, cluster=cluster, hairmouth=hairmouth, arm0=lambda: arm(0), arm1=lambda: arm(1), arm2=lambda: arm(2), arm3=lambda: arm(3), stump=lambda: limb(1), limb=lambda: limb(0), sausage=sausage, finger=lambda: sausage(1), belly=belly, fat=fat, guts=guts, cavity=cavity, gut=gut_tile, face=face_full, flayed=flayed_full, underside=underside)
ALL = dict(eye=(eye_scene, ball_sprite), nose=(nose_scene, nose_sprite), lips=(lips_scene, lips_sprite), tongue=(tongue_scene, tongue_sprite), ear=(ear_scene, ear_sprite))
if __name__ == '__main__':
    OUT = sys.argv[1] if len(sys.argv) > 1 else 'arg/assets/img/flesh'
    for k in sys.argv[2:] or [*ALL, *ONE]:
        if k in ONE: v = ONE[k](); save(k, *(v if isinstance(v, tuple) else (v,))); print(k); continue
        sc, sp = ALL[k]; save(k, sc(False)); save(k+'-out', sc(True)); c, a = sp(0); save(k+'-off', c, a); print(k)
