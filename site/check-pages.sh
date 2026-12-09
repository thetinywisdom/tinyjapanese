#!/usr/bin/env bash
# Fails if a live page of the site loads anything from another host, or anything Cloudflare
# adds at the edge (Web Analytics, Zaraz, other /cdn-cgi/ scripts). Our own counter (/api/count)
# is the only thing that counts visits, and the pages load no outside fonts or scripts; this must
# hold on every deploy.
# Cloudflare adds its scripts only for browsers, so the pages are fetched as a browser.
# Usage: site/check-pages.sh [page URL ...]
set -u
ORIGIN=https://getkomichi.com
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
pages=("$@")
[ ${#pages[@]} -eq 0 ] && pages=("$ORIGIN/" "$ORIGIN/credits/" "$ORIGIN/privacy/")
fail=0
for url in "${pages[@]}"; do
  html=$(curl -sS --compressed -A "$UA" -H 'Accept: text/html,application/xhtml+xml' "$url?check=$RANDOM") || { echo "::error::could not load $url"; fail=1; continue; }
  bad=$(
    {
      # Anything Cloudflare can inject, wherever it appears.
      printf '%s' "$html" | grep -oiE 'cloudflareinsights[^"'\'' >]*|/cdn-cgi/[^"'\'' >]*|zaraz[^"'\'' >]*'
      # Every file a page element loads, when it names another host.
      printf '%s' "$html" | grep -oiE '<(script|link|img|source|iframe|video|audio|embed|object)\b[^>]*>' |
        grep -oiE '\b(src|href|srcset|data)="(https?:)?//[^"/]+' | grep -viE '="(https?:)?//getkomichi\.com$'
    } | sort -u
  )
  if [ -n "$bad" ]; then echo "::error::$url loads from outside the site:"; printf '  %s\n' $bad; fail=1; else echo "ok, only our own files: $url"; fi
done
exit $fail
