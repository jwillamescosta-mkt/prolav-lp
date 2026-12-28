#!/usr/bin/env bash
# Prepara um trecho de vídeo para a página /conheca (4:5, sem som, leve, com capa .webp).
# Uso: scripts/video-conheca.sh ENTRADA NOME INICIO DURACAO [CORTE_Y]
#   ENTRADA  vídeo original (qualquer tamanho)     NOME     nome do arquivo final, sem extensão
#   INICIO   segundo em que o trecho começa        DURACAO  em segundos (2 a 6 é o ideal)
#   CORTE_Y  de 0 (topo) a 1 (base): que parte do vídeo vertical aparece. Padrão: 0.5
# Resultado: public/media/conheca/NOME.mp4 e NOME.webp. Depois aponte o NOME em src/data/conheca.ts.
set -euo pipefail
in=$1 nome=$2 ini=$3 dur=$4 y=${5:-0.5}
dir="$(cd "$(dirname "$0")/.." && pwd)/public/media/conheca"
mkdir -p "$dir"
vf="crop='min(iw,ih*4/5)':'min(ih,iw*5/4)':(iw-ow)/2:(ih-oh)*$y,scale=540:676:flags=lanczos,setsar=1,fps=30"
ffmpeg -v error -y -ss "$ini" -t "$dur" -i "$in" -an -vf "$vf" -c:v libx264 -profile:v main -level 3.1 \
  -pix_fmt yuv420p -preset slow -crf 23 -maxrate 1100k -bufsize 2200k -g 30 -keyint_min 30 -sc_threshold 0 \
  -movflags +faststart "$dir/$nome.mp4"
ffmpeg -v error -y -i "$dir/$nome.mp4" -frames:v 1 -c:v libwebp -quality 74 "$dir/$nome.webp"
ls -la "$dir/$nome".*
