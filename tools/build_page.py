"""index.html 만들기 — 틀에 실험 데이터·대사·그림·장면 코드를 넣는다.

순서 (저장소 맨 위 폴더에서)
  1) python3 tools/experiment.py      # data/latlon_run.json
  2) python3 tools/sprites.py         # 캐릭터 팩 → data/sprites.json (python3 tools/sprites.py <캐릭터 팩 폴더>)
  3) python3 tools/write_lines.py     # data/haru_lines.json · haru_exp.json · comic.json (대사 점검 포함)
  4) python3 tools/build_page.py      # index.html
"""
import json, os

run = json.load(open("data/latlon_run.json", encoding="utf-8"))
sprites = open("data/sprites.json", encoding="utf-8").read()
s = open("tools/page_template.html", encoding="utf-8").read()
s = s.replace("__SCENES__", open("tools/scenes.js", encoding="utf-8").read())
s = s.replace("__HARU__", sprites)
s = s.replace("__DATA__", json.dumps(run, ensure_ascii=False, separators=(",", ":")))
lines = json.load(open("data/haru_lines.json", encoding="utf-8"))
comic = json.load(open("data/comic.json", encoding="utf-8"))            # 0번 파트: 만화로 보는 상황
lines = [{"t": comic["t"], "code": [], "lines": [[x, x] for x in comic["lines"]]}] + lines
exp = [comic["exp"]] + json.load(open("data/haru_exp.json", encoding="utf-8"))
comic["img"] = [x if os.path.exists(f"images/comic/{x}.webp") else None for x in comic["img"]]   # 아직 없는 그림은 표지로 대신
head = (f"const COMIC={json.dumps({k: comic[k] for k in ('img', 'faces', 'alt')}, ensure_ascii=False)},"
        f"COMIC_BASE='images/comic/',COVER_SRC='images/cover.webp';\n")
s = s.replace("__COMIC__", head + open("tools/comic.js", encoding="utf-8").read())
s = s.replace("__EXP__", json.dumps(exp))

km = lambda v: f"{v:,.0f} km"
A = run["cities"]; one = {o["lat"]: o["km"] for o in run["one"]}
ALT = [
    f"지구본 위 서울과 런던. 적도 눈금으로 쭉 재면 {km(run['flat'])}, 지구본에서 가장 짧은 길은 {km(run['sphere'])}.",
    "서울은 위도 37.6°, 경도 127.0°. 지구 중심을 원점으로 둔 (x, y, z) 좌표로도 적을 수 있습니다.",
    f"경도 1°의 길이: 적도 {one[0]} km, 서울 위도 {one[37.5665]} km, 위도 60° {one[60]} km, 80° {one[80]} km, 북극 0 km.",
    f"위도 60°를 한 바퀴 도는 원의 반지름은 적도의 cos 60° = 0.5배. 경도 1° = {run['deg']} km × cos(위도).",
    f"펼친 지도에서 옆으로 {abs(run['dlon'])}°, 위로 {run['dlat']}°. 모두 {run['deg']} km로 바꿔 피타고라스로 재면 {km(run['flat'])} (+{run['over'][0]}%).",
    f"같은 직선을 잘게 나눠 조각마다 위도에 맞는 눈금으로 더하면 {km(run['fixed'])} (+{run['over'][1]}%).",
    f"길을 북쪽으로 {run['best']['h']}° 휘면 {km(run['best']['km'])}, 점 79개를 움직이면 {km(run['free']['km'])}, 지구본에서 가장 짧은 길은 {km(run['sphere'])}.",
    f"도시 {A['n']:,}곳의 가장 가까운 이웃: 위도·경도 숫자 그대로 찾으면 {A['pct']}%가 바뀌고(위도 45~60°에서는 {A['bands'][3]['pct']}%), (x, y, z)로 찾으면 {A['xyz_wrong']}곳.",
    "연표: 1569 메르카토르 세계 지도, 1827 가우스 곡면론, 1835 인먼 하버사인, 1854 리만 강연. 이어서 방법별 결과 표.",
    f"자리마다 다른 눈금을 적어 둔 표가 계량입니다. 실제 지구 모양(WGS84)으로 재면 {km(run['wgs'])}로 공으로 본 값과 {run['wgs_diff']}% 차이.",
]
s = s.replace("__ALT__", json.dumps(ALT, ensure_ascii=False))
cards = [
    {"name": "① 적도 눈금", "val": f"{run['flat']:,.0f}", "note": f"km · +{run['over'][0]}%", "col": "plain"},
    {"name": "② 고친 자", "val": f"{run['fixed']:,.0f}", "note": f"km · +{run['over'][1]}%", "col": "vio"},
    {"name": "③ 지구본 길", "val": f"{run['sphere']:,.0f}", "note": "km · 가장 짧은 길", "col": "sum"},
    {"name": "위도 60°의 1도", "val": f"{one[60]}", "note": "km · 적도의 절반", "col": "drop"},
    {"name": "이웃이 바뀐 도시", "val": f"{A['pct']}%", "note": "위도·경도 그대로", "col": "plain"},
    {"name": "(x, y, z)로", "val": f"{A['xyz_wrong']}곳", "note": "바뀐 이웃이 없음", "col": "sum"},
]
lab = "https://adminmrobo.github.io/ahn_boat_lab_town/haru3d.html"
end = {"title": "EP.13 CLEAR!", "sub": "눈금을 고치고, 길을 휘어서, 가장 짧은 길을 찾았어요", "cards": cards,
       "line": "완주! 이제 위도와 경도만 봐도 거리를 제대로 잴 수 있어요.",
       "links": [["↺ 처음부터", ""], ["원래 해설 ↗", "https://adminmrobo.github.io/covariant_chase_lab/index.html#metric"], ["2층 실험실 ↗", lab]],
       "alt": "EP.13 클리어: " + ", ".join(f"{c['name']} {c['val']}" for c in cards) + "."}
s = s.replace("__END__", f"const END={json.dumps(end, ensure_ascii=False)};\n" + open("tools/end.js", encoding="utf-8").read())
s = s.replace("__SCRIPT__", json.dumps(lines, ensure_ascii=False, separators=(",", ":")))
open("index.html", "w", encoding="utf-8").write(s)
print("index.html", len(s.encode()), "bytes")
