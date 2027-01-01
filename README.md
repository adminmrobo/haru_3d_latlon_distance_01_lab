# 조수 하루의 3차원 실험실 · EP.13 — 같은 1도인데 왜 거리가 다를까

> 위도 · 경도로 거리 재기. 시아는 서울, 모아는 런던. 지도에 자를 대면 14,218 km, 지구본 위로 가면 8,857 km입니다. 눈금을 자리마다 고치고 길을 휘어 가며 왜 다른지 찾아봅니다.

- 페이지: https://adminmrobo.github.io/haru_3d_latlon_distance_01_lab/ (`index.html` 한 파일)
- 원래 해설: [공변미분 추격전 · 자 눈금을 적어 둔 표(계량)](https://adminmrobo.github.io/covariant_chase_lab/index.html#metric) — 그 대목을 넓히고 숫자를 새로 계산했습니다.
- 이어지는 회차: [EP.04 시아와 모아는 얼마나 멀까](https://adminmrobo.github.io/Distance-metrics-tutorial/)의 8,857 km가 어떻게 나오는지 푸는 후속편
- 진행: 조수 하루 · 인턴 시아 · 인턴 모아 · 주판봇(확신) · 초파리 연구원(의심) · 박사(이름 붙이기)
- 질문: **위도와 경도만 알 때, 거리를 어떻게 제대로 잴까?**

## 핵심 숫자

| 재는 방법 (서울 ↔ 런던) | 화면 값 | 재현 코드 원래 값 | 가장 짧은 길과 차이 |
|---|---|---|---|
| ① 어디서나 1° = 111.2 km로 보고 피타고라스 | **14,218 km** | 14218.3 | +60.5% |
| ② 같은 직선을 천 조각으로 나눠 위도마다 눈금을 고쳐 더함 | **10,169 km** | 10168.9 | +14.8% |
| ② + 길 위의 점 79개를 움직여 가장 짧게 | 8,858 km | 8857.7 | |
| ③ 지구본에서 가장 짧은 길 (하버사인) | **8,857 km** | 8857.4 | 기준 |

- 경도 1°의 길이 = 111.2 km × cos(위도): 적도 111.2 · 서울 88.1 · 위도 60° 55.6 · 위도 80° 19.3 km
- 도시 6,204곳의 가장 가까운 이웃 찾기: 위도·경도 숫자 그대로 쓰면 462곳(7.4%)의 이웃이 바뀌고, (x, y, z)로 바꾸면 0곳. 위도 45~60°에서는 20.9%, 60° 이상은 48.3%(29곳 중 14)
- 실제 지구 모양(WGS84 타원체)으로 재면 8,880.2 km — 공으로 본 값과 0.26% 차이

## 파트 (0번 만화 + 10개, 대사 42개)

| # | 파트 | 장면 |
|---|---|---|
| 0 | 만화로 보는 상황 | 지도에 자 → 1도는 1도 → 귤껍질 → 지구본과 좌표 |
| 1 | 인트로 | **3D** 지구본 위 두 길, 결과 먼저 |
| 2 | 한 점은 두 수, 그리고 세 수 | **3D** 위도·경도 → (x, y, z) |
| 3 | 같은 1도, 다른 거리 | **3D** 위도 막대(직접 조작) |
| 4 | 왜 줄어들까 | **3D** 위도 원과 cos |
| 5 | 방법 ① 지도에 자 대기 | 펼친 지도, 피타고라스 |
| 6 | 방법 ② 자리마다 고친 자 | 1 → 1,000조각 |
| 7 | 방법 ③ 길을 휘어 보기 | 휜 정도 막대(직접 조작) → **3D** 지구본 |
| 8 | AI가 이웃을 찾을 때 | **3D** 도시 6,204곳, 알마티 예, 위도별 비율 |
| 9 | 연표와 결과 | 1569 · 1827 · 1835 · 1854, 결과 표 |
| 10 | 정리와 대가 | **3D** 눈금표 = 계량 |

지구본은 끌어서 돌릴 수 있습니다.

## 다시 만들기

```bash
pip install numpy scipy geographiclib pillow
python3 tools/experiment.py                       # data/latlon_run.json (무작위 수 없음, 두 번 돌려 같은 파일 확인)
python3 tools/sprites.py <fruitfly-lab-expressions 폴더>
python3 tools/write_lines.py                      # 대사와 점검
python3 tools/build_page.py                       # index.html
```

`data/` 자료와 실험 기록 · `tools/` 재현 코드와 페이지 틀 · `docs/` 그림 지시문(GPT · Genspark 공용) · `images/` 표지와 만화 4장(2027-01-01, GPT 이미지로 제작)

## 알아 둘 점

- 지구를 반지름 6,371 km인 공으로 봤습니다. 실제 비행기 항로는 바람과 하늘길 사정에 따라 다릅니다.
- 도시 목록(인구 10만 명 이상)에는 큰 도시의 구·지구도 들어 있습니다. 목록이 바뀌면 7.4%라는 값도 달라집니다.
- '숫자 그대로' 찾기는 경도 180° 경계를 잇지 않은 단순한 계산입니다.

## 출처

- 도시: [GeoNames](https://www.geonames.org/) (CC BY 4.0), 파이썬 geonamescache 3.0.2에서 2027-01-01에 가져옴
- 해안선: Natural Earth (퍼블릭 도메인), npm world-atlas `land-110m.json`
- 타원체 거리: GeographicLib (C. F. F. Karney)
- 연표: Mercator 1569 세계 지도 · Gauss 1827 곡면론 · Inman 1835 하버사인 · Riemann 1854 강연
- 캐릭터: [fruitfly-lab-expressions](https://adminmrobo.github.io/fruitfly-lab-expressions/)

글 · 안상선 ((주)M-Robo 대표) · Reon Ahn's Page © 2022 Reon Ahn · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ko)
