"""EP.13 같은 1도인데 왜 거리가 다를까 — 재현 코드 → data/latlon_run.json
실행: python3 tools/experiment.py   (numpy · scipy · geographiclib, 무작위 수 없음)
지구는 반지름 6,371 km인 공으로 본다. 마지막에 실제 모양(WGS84 타원체)과 차이를 확인한다.
도시: data/cities.csv (GeoNames, 인구 10만 명 이상) · 해안선: data/land-110m.json (Natural Earth, world-atlas)"""
import csv, json, math
from pathlib import Path
import numpy as np
from scipy.optimize import minimize
from geographiclib.geodesic import Geodesic

ROOT = Path(__file__).resolve().parent.parent
R = 6371.0
rad = np.radians
DEG = R * math.pi / 180                                  # 적도에서 1도 = 111.19 km
SEOUL, LONDON = (37.5665, 126.9780), (51.5072, -0.1276)  # EP.04와 같은 좌표
r_ = lambda v, n=1: round(float(v), n)

def haversine(a, b):
    p1, l1, p2, l2 = map(math.radians, (*a, *b))
    return 2 * R * math.asin(math.sqrt(math.sin((p2-p1)/2)**2 + math.cos(p1)*math.cos(p2)*math.sin((l2-l1)/2)**2))

def xyz(lat, lon):                                       # y가 위(북극)인 오른손 좌표
    p, l = rad(lat), rad(lon)
    return np.stack([np.cos(p)*np.cos(l), np.sin(p), -np.cos(p)*np.sin(l)], -1)

def ruler(lat, lon):                                     # 잘게 나눈 길: 위도마다 경도 1도의 길이를 고쳐 더한다
    lat, lon = np.asarray(lat), np.asarray(lon)
    mid = (lat[1:] + lat[:-1]) / 2
    return float(np.hypot(DEG*np.diff(lat), DEG*np.cos(rad(mid))*np.diff(lon)).sum())

# 1. 경도 1도의 길이
one = [{"lat": v, "km": r_(DEG*math.cos(math.radians(v)))} for v in (0, 37.5665, 51.5072, 60, 80, 90)]

# 2. 서울–런던, 세 가지 방법
dlat, dlon = LONDON[0]-SEOUL[0], LONDON[1]-SEOUL[1]
flat = DEG * math.hypot(dlat, dlon)
def line(n): t = np.linspace(0, 1, n+1); return SEOUL[0]+dlat*t, SEOUL[1]+dlon*t
steps = [{"n": n, "km": r_(ruler(*line(n)))} for n in (1, 2, 4, 10, 100, 1000)]
fixed = ruler(*line(1000))
sphere = haversine(SEOUL, LONDON)

# 3. 자리마다 고친 자만 들고 길을 북쪽으로 휘어 본다: 위도 + h·sin(πt)
t = np.linspace(0, 1, 1001)
def bow(h): return ruler(SEOUL[0]+dlat*t+h*np.sin(np.pi*t), SEOUL[1]+dlon*t)
hs = list(range(0, 38))
bows = [{"h": h, "km": r_(bow(h))} for h in hs]
best = min(bows, key=lambda x: x["km"])
# 점 79개의 위도를 하나하나 움직여 가장 짧은 길 찾기 (출발: 지도 위 직선)
t2 = np.linspace(0, 1, 81); lon2 = SEOUL[1]+dlon*t2
def total(mid): return ruler(np.r_[SEOUL[0], mid, LONDON[0]], lon2)
opt = minimize(total, (SEOUL[0]+dlat*t2)[1:-1], method="L-BFGS-B", options={"maxiter": 5000, "maxfun": 10**7, "ftol": 1e-13})
free_lat = np.r_[SEOUL[0], opt.x, LONDON[0]]
# 진짜 가장 짧은 길(큰 원)
A, B = xyz(*SEOUL), xyz(*LONDON); w = math.acos(A@B); u = np.linspace(0, 1, 81)[:, None]
G = (np.sin((1-u)*w)*A + np.sin(u*w)*B) / math.sin(w)
gc = [[r_(math.degrees(math.asin(g[1])), 2), r_(math.degrees(math.atan2(-g[2], g[0])), 2)] for g in G]

# 4. 도시 이웃 찾기: 위도·경도 숫자 그대로 vs 지구 위 거리 vs (x, y, z)
C = list(csv.DictReader(open(ROOT/"data/cities.csv", encoding="utf-8")))
lat = np.array([float(x["lat"]) for x in C]); lon = np.array([float(x["lon"]) for x in C]); P = xyz(lat, lon)
n = len(C); nn_deg, nn_true, nn_xyz = (np.empty(n, int) for _ in range(3))
d_true = np.empty(n)
for i in range(n):
    dg = (lat-lat[i])**2 + (lon-lon[i])**2; dg[i] = np.inf
    hv = np.sin(rad(lat-lat[i])/2)**2 + np.cos(rad(lat[i]))*np.cos(rad(lat))*np.sin(rad(lon-lon[i])/2)**2; hv[i] = np.inf
    dx = ((P-P[i])**2).sum(1); dx[i] = np.inf
    nn_deg[i], nn_true[i], nn_xyz[i] = dg.argmin(), hv.argmin(), dx.argmin(); d_true[i] = 2*R*math.asin(math.sqrt(hv.min()))
km = lambda i, j: haversine((lat[i], lon[i]), (lat[j], lon[j]))
def wrong(nn, m): return int(sum(m[i] and nn[i] != nn_true[i] and km(i, nn[i]) - d_true[i] > 1e-6 for i in range(n)))
bands = []
for a, b in ((0, 15), (15, 30), (30, 45), (45, 60), (60, 90)):
    m = (np.abs(lat) >= a) & (np.abs(lat) < b)
    bands.append({"band": f"{a}~{b}°", "n": int(m.sum()), "wrong": wrong(nn_deg, m), "pct": r_(100*wrong(nn_deg, m)/m.sum())})
allm = np.ones(n, bool)
ex = [{"city": C[i]["name"], "cc": C[i]["country"], "lat": r_(lat[i], 2), "lon": r_(lon[i], 2),
       "deg": [C[nn_deg[i]]["name"], r_(lat[nn_deg[i]], 2), r_(lon[nn_deg[i]], 2), r_(km(i, nn_deg[i]))],
       "true": [C[nn_true[i]]["name"], r_(lat[nn_true[i]], 2), r_(lon[nn_true[i]], 2), r_(km(i, nn_true[i]))]}
      for i in np.argsort([-(km(i, nn_deg[i])-d_true[i]) for i in range(n)])[:400] if nn_deg[i] != nn_true[i]]
pick = sorted(ex, key=lambda e: -(int(next(c["population"] for c in C if c["name"] == e["city"] and c["country"] == e["cc"]))))

# 5. 실제 지구 모양과 비교
wgs = Geodesic.WGS84.Inverse(*SEOUL, *LONDON)["s12"]/1000

# 해안선 (TopoJSON 풀기, 그림용으로 줄임)
T = json.load(open(ROOT/"data/land-110m.json")); s, o = T["transform"]["scale"], T["transform"]["translate"]
arcs = []
for a in T["arcs"]:
    x = y = 0; q = []
    for dx, dy in a: x += dx; y += dy; q.append([round(y*s[1]+o[1], 1), round(x*s[0]+o[0], 1)])
    arcs.append(q)
rings = []
for g in T["objects"]["land"]["geometries"]:
    for poly in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
        ring = []
        for k in poly[0]: ring += (arcs[k] if k >= 0 else arcs[~k][::-1])[1 if ring else 0:]
        if len(ring) >= 9: rings.append(ring)

out = {"R": 6371, "deg": r_(DEG), "one": one, "seoul": SEOUL, "london": LONDON, "dlat": r_(dlat, 2), "dlon": r_(dlon, 2),
       "flat": r_(flat), "steps": steps, "fixed": r_(fixed), "sphere": r_(sphere),
       "over": [r_(100*(flat/sphere-1)), r_(100*(fixed/sphere-1))], "bows": bows, "best": best,
       "free": {"km": r_(opt.fun), "lat": [r_(v, 2) for v in free_lat], "max": r_(free_lat.max())},
       "gc": gc, "gc_max": r_(max(g[0] for g in gc)),
       "cities": {"n": n, "wrong": wrong(nn_deg, allm), "pct": r_(100*wrong(nn_deg, allm)/n), "xyz_wrong": wrong(nn_xyz, allm), "bands": bands,
                  "pts": [[r_(a, 1), r_(b, 1), int(nn_deg[i] != nn_true[i])] for i, (a, b) in enumerate(zip(lat, lon))], "ex": [e for e in pick if e["city"] in ("Almaty", "Munich", "Osaka", "New York City")]},
       "wgs": r_(wgs), "wgs_diff": r_(100*(wgs/sphere-1), 2), "land": rings}
json.dump(out, open(ROOT/"data/latlon_run.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for k, v in out.items():
    if k not in ("land", "gc", "cities", "free", "bows"): print(k, v)
print("free", out["free"]["km"], out["free"]["max"], opt.nit, "bows", bows[::6]); print({k: v for k, v in out["cities"].items() if k not in ("pts", "ex")})
for e in pick[:25]: print(e)
