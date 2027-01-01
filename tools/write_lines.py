"""대사 원본 → data/haru_lines.json · haru_exp.json · comic.json
화자는 표정 키 접두어로: 없음 = 조수 하루, sia_ = 시아, moa_ = 모아, fly_ = 초파리 연구원, jup_ = 주판봇, doc_ = 박사.
숫자는 모두 data/latlon_run.json에서 가져온다."""
import json, re
R = json.load(open("data/latlon_run.json", encoding="utf-8"))
km = lambda v: f"{v:,.0f} km"
one = {o["lat"]: o["km"] for o in R["one"]}
st = {s["n"]: s["km"] for s in R["steps"]}
C = R["cities"]; band = {b["band"]: b for b in C["bands"]}
al = next(e for e in C["ex"] if e["city"] == "Almaty")
assert al["deg"][0] == "Taldykorgan" and al["true"][0] == "Bishkek"

COMIC = {"t": "만화로 보는 상황", "code": [], "img": ["c1_ruler", "c2_same", "c3_orange", "c4_globe"],
    "faces": [["f_sia", "f_moa"], ["f_jup"], ["f_fly"], ["f_haru", "f_sia"]],
    "exp": ["sia_happy", "jup_proud", "fly_think", "sparkle"],
    "lines": ["모아가 런던에 출장 갔어요. 지도에 자를 대고 얼마나 먼지 재 볼게요!",
              "딸깍! 1도는 어디서나 1도. 도수만 세서 곱하면 끝이에요!",
              "귤껍질을 펴 보세요. 둥근 걸 납작하게 펴면 어딘가는 늘어나요.",
              "그럼 지도를 도로 말아서, 지구본을 좌표 방에 띄워 볼게요."],
    "alt": "만화 4장: 벽에 걸린 세계 지도에서 런던과 서울 사이에 긴 자를 대는 시아와 화면 속 비 오는 런던의 모아, 똑같은 네모로 나뉜 지도 앞에서 주판을 튕기는 주판봇, 귤껍질을 눌러 펴서 갈라지는 모습을 보여 주는 초파리와 놀라는 주판봇, 하루 앞에서 지도가 말려 지구본이 되고 세 축이 자라나는 장면과 놀라는 시아."}

PARTS = [
    ("인트로: 같은 두 도시, 다른 거리", [], [
        ("happy", "안녕하세요, 조수 하루예요. 오늘은 위도와 경도로 거리를 재요."),
        ("sia_point", f"서울에서 런던까지, 지도에 자를 대 보니 {km(R['flat'])}예요!"),
        ("moa_surprise", f"어? 지구본 위로 오면 {km(R['sphere'])}인데요?"),
        ("think", "같은 두 도시인데 왜 다를까요? 자의 눈금부터 살펴봐요.")]),
    ("한 점은 두 수, 그리고 세 수", [1], [
        ("point", "위도는 적도에서 위아래로, 경도는 옆으로 몇 도 돌았는지예요."),
        ("neutral", "서울은 위도 37.6도, 경도 127.0도. 두 수면 한 점이 정해져요."),
        ("sparkle", "지구 중심을 원점으로 두면 같은 점이 (x, y, z) 세 수도 돼요."),
        ("jup_proud", f"그럼 1도는 어디서나 {R['deg']} km! 맞죠?")]),
    ("같은 1도, 다른 거리", [2, 3], [
        ("point", f"경도 1도만 옆으로 가 볼게요. 적도에서는 {one[0]} km예요."),
        ("neutral", f"서울 높이에서는 {one[37.5665]} km, 훨씬 짧아졌어요."),
        ("fly_point", f"위도 60도에서는 {one[60]} km로 절반, 북극에서는 아예 제자리예요."),
        ("jup_sweat", "1도는 같은데 거리가 다르네요… 눈금이 자리마다 달라요!"),
        ("happy", "아래 위도 막대를 움직여 보세요. 경도 1도의 길이가 바로 바뀌어요.")]),
    ("왜 줄어들까", [2, 3], [
        ("think", "같은 위도를 따라 한 바퀴 도는 원을 보세요. 위로 갈수록 작아져요."),
        ("point", "위도 60도 원의 반지름은 적도 반지름의 절반이에요."),
        ("neutral", "줄어드는 비율이 cos(위도)예요. cos 60° = 0.5, 그래서 절반이죠."),
        ("cheer", f"경도 1도의 거리 = {R['deg']} km × cos(위도). 식은 이거 하나예요."),
        ("fly_neutral", f"위도 1도는요? 남북으로는 어디서나 {R['deg']} km예요.")]),
    ("방법 ① 지도에 자 대기", [4], [
        ("sia_point", f"지도에서 옆으로 {abs(R['dlon'])}도, 위로 {R['dlat']}도 떨어져 있어요."),
        ("jup_point", f"모두 적도 눈금으로 바꿔서 피타고라스! {km(R['flat'])}예요."),
        ("fly_think", "잠깐, 그 길은 적도가 아니라 위도 38도와 52도 사이에 있는데요?"),
        ("surprise", f"지구본 길보다 {R['over'][0]}% 길게 나왔어요. 옆 눈금을 너무 길게 봤어요.")]),
    ("방법 ② 자리마다 고친 자", [5, 6], [
        ("point", "길을 잘게 나누고, 조각마다 그 위도의 눈금으로 고쳐서 더해요."),
        ("jup_neutral", f"통째로 재면 {km(st[1])}, 천 조각으로 재면 {km(st[1000])}예요."),
        ("neutral", "열 조각부터는 1 km도 안 바뀌어요. 이 길의 길이는 제대로 쟀어요."),
        ("fly_think", f"그래도 지구본 길보다 {R['over'][1]}% 길어요. 자는 맞는데, 뭐가 남았죠?")]),
    ("방법 ③ 길을 휘어 보기", [7, 8], [
        ("think", "자는 고쳤으니 이번엔 길을 바꿔요. 북쪽으로 조금씩 휘어 볼게요."),
        ("surprise", f"길 가운데를 {R['best']['h']}도 올렸더니 {km(R['best']['km'])}로 줄었어요!"),
        ("jup_point", f"점 79개를 하나씩 움직여 더 줄이면 {km(R['free']['km'])}까지 내려가요."),
        ("cheer", f"지구본에서 가장 짧은 길이 {km(R['sphere'])}. 같은 길을 찾았어요!"),
        ("moa_happy", "지도에서 비행기 길이 북쪽으로 휘어 보이는 까닭이 이거군요!")]),
    ("AI가 이웃을 찾을 때", [9, 10], [
        ("point", f"이웃을 보고 답하는 모델(KNN)처럼, 도시 {C['n']:,}곳의 이웃을 찾아요."),
        ("jup_proud", "위도·경도 숫자가 가장 비슷한 곳! 알마티의 이웃은 탈디코르간!"),
        ("fly_think", f"비슈케크가 {al['true'][3]:.0f} km로 더 가까워요. 탈디코르간은 {al['deg'][3]:.0f} km고요."),
        ("surprise", f"이렇게 이웃이 바뀐 도시가 {C['pct']}%. 북쪽으로 갈수록 많아져요."),
        ("sparkle", f"(x, y, z) 세 축으로 바꿔 찾으니 바뀐 도시가 {C['xyz_wrong']}곳이에요!")]),
    ("연표와 결과", [], [
        ("point", "지도를 펴고 휘어진 면을 재 온 이야기, 네 장면만 세워 봤어요."),
        ("jup_point", "잰 방법과 결과를 한 표에 모았어요. 줄마다 코드가 켜져요.")]),
    ("정리와 대가", [], [
        ("cheer", "같은 1도라도 자리마다 거리가 달라요. 눈금을 고치면 잴 수 있어요."),
        ("doc_point", "자리마다 다른 눈금을 적어 둔 표, 그 표의 이름이 '계량'이에요."),
        ("fly_think", f"대가도 있어요. 지구는 살짝 납작해서 실제와 {R['wgs_diff']}% 차이 나요."),
        ("wink", "계량으로 화살표까지 비교하는 이야기는 원래 해설에 있어요. 또 만나요!")]),
]
BANNED = ["\uc0ac\ub2e4\ub9ac", "\uad00\ud1b5", "\uce78", "\uc644\ubcbd", "\ubb34\uc870\uac74", "\uc218\ud3ec\uc790", "\ud1b5\ud3ec\uc790"]   # 지침서 5.3
bad, n = [], 0
for t, _, ls in PARTS + [("만화", [], [("", s) for s in COMIC["lines"]])]:
    for ex, s in ls:
        n += 1
        if len(s) > 66: bad.append(("길이", len(s), s))
        if len(re.findall(r"\d[\d,]*\.?\d*", s)) > 2: bad.append(("숫자", s))
        bad += [("금지", w, s) for w in BANNED if w in s]
print("대사", n - 4, "+ 만화 4 · 점검", bad or "통과")
json.dump([{"t": t, "code": c, "lines": [[s, s] for _, s in ls]} for t, c, ls in PARTS], open("data/haru_lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump([[e for e, _ in ls] for _, _, ls in PARTS], open("data/haru_exp.json", "w"))
json.dump(COMIC, open("data/comic.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
