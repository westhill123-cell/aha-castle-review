# 한양 잎배 띄우기: 확장 개발용 묶음

한양 거리의 '잎배 띄우기'를 따로 떼어 고칠 수 있게 모은 사본입니다. 확장할 것은 **짐 싣기, 물길 바꾸기, 잎 고르기**입니다.
본판이 아닙니다. 여기서 고쳐도 본판은 바뀌지 않습니다. 이 저장소의 다른 파일(성 마을)은 고치지 마세요.

## 열어 보기

빌드가 필요 없습니다. 모듈을 쓰므로 파일을 바로 열지 말고 웹 서버로 엽니다.

    cd hanyang-leafboat
    python -m http.server 8000
    # 브라우저에서 /try.html

그림과 소리 파일은 없습니다. 잎, 배, 물결, 물고기, 오리, 다리는 코드가 그리고 소리도 코드가 만듭니다.
자동 시험에서는 `window.leafboat.river.reading`을 읽습니다. 값은 `leaf`(고르기) → `sail` 또는 `drift`(가는 중) → `ducks`(도착)입니다.

## 파일이 하는 일

### 잎배 (고칠 곳)
| 파일 | 하는 일 |
|---|---|
| `river/play.js` | 본체. 배와 돛과 오리, 잎 고르기 단추, 손가락 조작, 속도, 시점, 저장 호출 |
| `river/current.js` | 가까이서 본 물 표현과 물그림자 |
| `river/drift.js` | 떠가는 단풍잎과 물살 빠르기(`streamSpeed`) |
| `river/minnows.js` | 물고기 떼 |
| `river/shore.js` | 물가의 돌, 이끼, 풀 |

### 기대는 공통 코드
| 파일 | 하는 일 |
|---|---|
| `town/world.js` | 혜정교와 거리, 물길. 잎배는 여기서 만든 `혜정교 물결`을 이름으로 찾아 씀 |
| `lib/three.module.js` | three.js r160 (MIT) |
| `journal.js` | 기기 안 저장(localStorage). 받을 이름이 정해져 있음 |
| `outdoors.js` | 소리. `cue('water')`, `cue('flap')`, `cue('wing')` |
| `cloth.js`, `weave.js`, `dawn/viewport.js` | 내 보자기 무늬로 돛 만들기와 화면 크기. 시험 화면에서는 쓰지 않음 |
| `wheel.js`, `neighbors.js`, `dawn/`의 나머지 8개 | `journal.js`와 `cloth.js`가 불러오는 파일. 잎배와 직접 관계없음 |

### 읽기만 할 것
`reference/`의 5개는 본판에서 잎배를 붙이는 방식을 보여 주는 사본입니다. 불러오는 파일이 다 있지 않아 **실행되지 않습니다**.
`stroll.js`(활동 열기, 저장, 그리기), `stroll.html`(`riverUI` 자리), `stroll.css`(`.tray`), `roam.js`(장소와 거리), `walk.js`(하늘과 빛).

### 새로 만든 것
`try.html`, `try.js`는 이 묶음을 위해 새로 쓴 시험 화면이고 본판에는 없습니다. 나머지 코드는 본판 작업본과 바이트까지 같습니다. 확인값은 `SHA256SUMS.txt`에 있습니다.

## 고칠 때 알아 둘 것

- **연결 모양을 지켜 주세요.** 본판은 `makeRiver({scene,THREE,ui,notify,save,cue,fabrics})`로 부르고, 돌려받은 `enter, exit, tick, tap, move, up, hint, reading, waterImage, displayBoat, discardSurfaces`를 씁니다.
- **짐 싣기:** `journal.js`는 모르는 이름을 버립니다. 새 기록을 남기려면 `known`(한 번 해 봄)이나 `totals`(횟수)에 이름을 더하고, 기록장에 보이게 하려면 `topics`의 `river` 줄에도 더해야 합니다.
- **잎 고르기:** 초록, 주홍, 노랑 색 고르기는 이미 있습니다(`play.js`의 `colours`). 지금은 색만 다르고 움직임은 같습니다. 네 번째 잎을 더하면 `journal.js`의 `acceptable(…leaf,3)` 네 곳도 늘려야 저장됩니다.
- **물길 바꾸기:** 배는 `start=-9.8`에서 `end=11.6`까지 x 방향으로 가고 가운데는 `mid=5.975`입니다. 다리 밑 통로는 z 5.440~6.510, 높이 0.775m입니다. 다리와 물길 모양은 거리 전체가 함께 쓰는 `town/world.js`에 있으니, 바꿔야 하면 바꾼 곳을 따로 적어 주세요.
- 시험 화면의 빛과 색은 본판과 조금 다릅니다. 본판은 시장, 가을 빛, 날씨를 더 얹습니다.
- 태블릿 속도는 이 묶음으로 재지 않았습니다.
- 공개 저장소입니다. 이름, 이메일, PC 경로, 비밀번호를 넣지 마세요.
