#!/bin/sh
# 포트폴리오 PDF 만들기
# 1) 스크린샷·프로필 사진을 인쇄용 작은 JPG로 만든다 (public/assets/print, 끝나면 지움)
# 2) 로컬 서버(npm run dev, 127.0.0.1:4321)의 /portfolio/print/ 를 Chrome으로 PDF 저장
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
URL="${1:-http://127.0.0.1:4321/portfolio/print/}"
OUT="public/assets/files/portfolio.pdf"
PRINT_DIR="public/assets/print"

mkdir -p "$PRINT_DIR"
trap 'rm -rf "$PRINT_DIR" "$PROFILE"' EXIT
for f in public/assets/images/profile.webp public/assets/images/showmoa/* public/assets/images/pawmento/* \
         public/assets/images/dipsource/* public/assets/images/actors-db/*; do
  dir=$(basename "$(dirname "$f")")
  name=$(basename "$f"); name="${name%.*}"
  # 설계 다이어그램(글자가 작음)은 크게, 화면 캡처는 작게
  case "$name" in
    diagram-*|erd|flow-*) size=2600; q=70 ;;
    *) size=1100; q=72 ;;
  esac
  sips -s format jpeg -s formatOptions "$q" -Z "$size" "$f" --out "$PRINT_DIR/$dir-$name.jpg" >/dev/null
done

PROFILE="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROFILE" \
  --no-pdf-header-footer --virtual-time-budget=15000 --run-all-compositor-stages-before-draw \
  --print-to-pdf="$OUT" "$URL" 2>/dev/null
ls -l "$OUT"
