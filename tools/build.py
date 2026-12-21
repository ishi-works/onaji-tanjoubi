"""e-Stat の人口動態調査の CSV から data.js と、読みもの用の集計を作る。
使い方: python3 tools/build.py <CSVを置いたフォルダ>
  フォルダの中身: dl/<年>_<statInfId>.csv（出生 第7表。番号は sources.txt）、month.csv（上巻 4-2、000040503641）、year.csv（上巻 4-1、000040503640）
ダウンロード: https://www.e-stat.go.jp/stat-search/file-download?statInfId=<番号>&fileKind=1
月ごと・年ごとの合計が公式の表と1件でも合わなければ止まる。
"""
import csv,glob,json,unicodedata,calendar,io,datetime as dt,collections,sys,os
SRC=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__))
Y0,Y1=1996,2025; POP=122595000
rd=lambda p:list(csv.reader(io.StringIO(open(f'{SRC}/{p}',encoding='cp932',errors='replace').read())))
def ints(r):
    try: return [int(x.strip().replace(',','')) for x in r]
    except ValueError: return None
mon={}
for r in rd('month.csv'):
    v=ints(r[1:14]) if len(r)>12 and r[0].strip()[:4].isdigit() else None
    if v: mon.setdefault(int(r[0][:4]),v)
year={}
for r in rd('year.csv'):
    v=ints(r[1:2]) if r and r[0].strip()[:4].isdigit() else None
    if v: year.setdefault(int(r[0][:4]),v[0])
D={}
for y in range(Y0,Y1+1):
    blocks=[]
    for r in rd(os.path.relpath(glob.glob(f'{SRC}/dl/{y}_*.csv')[0],SRC)):
        if len(r)<2: continue
        h=unicodedata.normalize('NFKC',r[0]).replace(' ',''); n=r[1].strip()
        if h=='総数' and n.isdigit(): blocks.append((int(n),{}))
        elif h.endswith('日') and h[:-1].isdigit() and blocks: blocks[-1][1][int(h[:-1])]=int(n) if n.isdigit() else 0
    d=[]
    for m in range(1,13):
        t,b=blocks[m]; v=[b[i] for i in range(1,calendar.monthrange(y,m)[1]+1)]
        assert sum(v)==t,(y,m,sum(v),t)
        if y in mon: assert mon[y][m]==t,(y,m)
        d+=v
    assert sum(d)==blocks[0][0]==year[y],y
    D[y]=d
# 1947〜1995年の推計：年の合計（公式）× 月の割合（公式。ない年は前後の年から直線でつなぐ）÷ 月の日数
for y in range(Y0,Y1+1): mon.setdefault(y,[sum(D[y])]+[sum(v for i,v in enumerate(D[y]) if (dt.date(y,1,1)+dt.timedelta(i)).month==m) for m in range(1,13)])
ks=sorted(mon); E={}
for y in range(1947,Y0):
    a=max(k for k in ks if k<=y); b=min(k for k in ks if k>=y); w=0 if a==b else (y-a)/(b-a)
    E[y]=[round(year[y]*((1-w)*mon[a][m]/sum(mon[a][1:])+w*mon[b][m]/sum(mon[b][1:]))/calendar.monthrange(y,m)[1]) for m in range(1,13)]
C='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
enc=lambda v:C[(v-900)//64]+C[(v-900)%64]
assert all(900<=v<900+4096 for d in D.values() for v in d)
with open(f'{HERE}/../data.js','w') as f:
    f.write('// 出典：「人口動態調査」（厚生労働省）（e-Stat）を加工して作成。作り方は tools/build.py\n')
    f.write('window.BIRTHS='+json.dumps({'y0':Y0,'y1':Y1,'pop':POP,'daily':''.join(enc(v) for y in D for v in D[y]),'est0':1947,'est':[E[y] for y in E]},separators=(',',':'))+';\n')
# ---- 読みもの用の集計 ----
S=collections.Counter(); wd=collections.defaultdict(list); tops={}
for y,d in D.items():
    ds=[dt.date(y,1,1)+dt.timedelta(i) for i in range(len(d))]
    for t,v in zip(ds,d): S[t.month,t.day]+=v; wd[t.weekday()].append(v)
    z=sorted(zip(d,ds)); tops[y]=(z[-1],z[0],sum(d))
T=sum(S.values()); R=S.most_common()
print('total',T); 
for i,((m,d),v) in enumerate(R,1):
    if i<=20 or i>346: print(i,f'{m}/{d}',v,round(v/T*POP))
print({k:round(sum(v)/len(v)) for k,v in sorted(wd.items())})
for y in tops: print(y,tops[y][0][0],tops[y][0][1],tops[y][1][0],tops[y][1][1],tops[y][2])
# 推計のずれ：同じやり方（月の合計÷日数）を実際の日別と比べる
for r in ((1996,2000),(2021,2025)):
    e=[];
    for y in range(r[0],r[1]+1):
        for i,v in enumerate(D[y]):
            t=dt.date(y,1,1)+dt.timedelta(i); e.append(abs(mon[y][t.month]/calendar.monthrange(y,t.month)[1]/v-1))
    e.sort(); print('est err',r,'median',round(e[len(e)//2],3),'p90',round(e[int(len(e)*.9)],3))
# 40人のクラスに同じ誕生日の組がいる確率（実際の割合で）
import math
def pair(n,ps):  # n! × e_n(p)
    e=[1]+[0]*n
    for p in ps:
        for k in range(n,0,-1): e[k]+=e[k-1]*p
    return 1-math.factorial(n)*e[n]
P=[v/T for v in S.values()]
print({n:round(pair(n,P)*100,2) for n in (10,20,22,23,30,35,40)},'uniform',{n:round(pair(n,[1/365]*365)*100,2) for n in (23,40)})
