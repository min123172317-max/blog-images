#!/bin/sh
# 비밀번호·키가 저장소(지난 커밋 포함)에 들어갔는지 검사(오픈소스 gitleaks, MIT). 올리기 전에 돌린다. 이 저장소는 공개다.
#   sh tools/secrets.sh
set -e
V=v8.30.1; B="${HOME}/.cache/gitleaks-$V"
[ -x "$B/gitleaks" ] || GOBIN="$B" go install github.com/zricethezav/gitleaks/v8@$V
cd "$(dirname "$0")/.."
"$B/gitleaks" git . --no-banner --redact -v          # 올린 기록
"$B/gitleaks" git . --no-banner --redact -v --staged  # 지금 올리려는 것
echo "비밀번호·키 없음"
