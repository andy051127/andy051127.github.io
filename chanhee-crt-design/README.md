# chanhee.dev — CRT 리뉴얼

- `index.html` : CRT 인트로 → 메인 화면 (순수 HTML/CSS/JS)
- `assets/monitor-frame.webp` : CRT-2005 이미지, 화면 부분 투명 처리 (2880×1620)
- `assets/profile.webp` : 프로필 사진
- `source-images/` : 원본 모니터 이미지

## 핵심 수치 (1920×1080 스테이지 기준)
- 모니터 화면 구멍: x 374–1545, y 118–843
- 터미널 배경 영역: left 360, top 104, 1200×754
- 터미널 내용 영역: left 410, top 142, 1100×676
- 줌 기준점: 652px 602px, 최대 16배

## 스크롤 구간
- 트랙 4320px: 0–64% 줌, 24–46% RGB 마스크, 59–73% 플래시, 66–80% 메인 화면 전환
