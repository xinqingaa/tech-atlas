#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${READER_PORT:-4173}"

CMD="serve"
AUTO_OPEN=0

for arg in "$@"; do
  case "$arg" in
    --open|-o)
      AUTO_OPEN=1
      ;;
    serve|build|check|-h|--help|help)
      CMD="$arg"
      ;;
    *)
      echo "[read.sh] 未知参数: $arg（运行 ./read.sh --help 查看用法）" >&2
      exit 1
      ;;
  esac
done

open_url() {
  local target="$1"
  if command -v open >/dev/null 2>&1; then
    if [[ "${READER_OPEN_BG:-0}" == "1" ]]; then
      open -g "$target" >/dev/null 2>&1 || true
    else
      open "$target" >/dev/null 2>&1 || true
    fi
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$target" >/dev/null 2>&1 || true
  fi
}

case "$CMD" in
  serve)
    URL="http://127.0.0.1:${PORT}/"
    if command -v lsof >/dev/null 2>&1 && lsof -iTCP:"${PORT}" -sTCP:LISTEN -P -n >/dev/null 2>&1; then
      echo "[read.sh] 检测到 127.0.0.1:${PORT} 已有服务在运行，直接访问或刷新已有标签页：${URL}"
      if [[ "$AUTO_OPEN" == "1" ]]; then
        open_url "$URL"
      fi
      exit 0
    fi
    if [[ "$AUTO_OPEN" == "1" ]]; then
      (
        sleep 0.45
        open_url "$URL"
      ) </dev/null >/dev/null 2>&1 &
    fi
    exec node "${ROOT_DIR}/tools/reader/serve.mjs"
    ;;
  build)
    node "${ROOT_DIR}/tools/reader/build.mjs"
    OUT="${ROOT_DIR}/dist/reader/index.html"
    echo "[read.sh] 已导出离线版：${OUT}"
    echo "[read.sh] 浏览器地址：file://${OUT}"
    if [[ "$AUTO_OPEN" == "1" ]]; then
      open_url "$OUT"
    else
      echo "[read.sh] 默认不自动拉起浏览器（如需打开请追加 --open）"
    fi
    ;;
  check)
    exec node "${ROOT_DIR}/tools/reader/build.mjs" --check
    ;;
  -h|--help|help)
    cat <<'EOF'
用法：
  ./read.sh                启动本地实时阅读器并打印访问地址（默认不自动打开浏览器，按 Ctrl+C 退出）
  ./read.sh --open         启动（或复用）本地实时阅读器并在浏览器中打开引导首页
  ./read.sh build          构建离线静态 HTML 至 dist/reader/ 并打印路径（默认不自动打开浏览器）
  ./read.sh build --open   构建离线静态 HTML 并在浏览器中打开引导首页
  ./read.sh check          全量编译与语法校验（零占位符、零重复 ID、JS 语法校验、零未渲染粗体）

可选环境变量：
  READER_PORT=4174 ./read.sh         自定义本地端口（默认 4173）
  READER_OPEN_BG=1 ./read.sh --open  在 macOS 上后台打开浏览器，不抢占桌面焦点
EOF
    ;;
esac
