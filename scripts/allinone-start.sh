#!/bin/sh
set -eu

rm -f /etc/nginx/http.d/default.conf.default 2>/dev/null || true

java -jar /app/app.jar &
JAVA_PID=$!

# Give Spring a moment so first health probes are less noisy
sleep 3

nginx -g 'daemon off;' &
NGINX_PID=$!

shutdown() {
  kill -TERM "$JAVA_PID" "$NGINX_PID" 2>/dev/null || true
  wait "$JAVA_PID" 2>/dev/null || true
  wait "$NGINX_PID" 2>/dev/null || true
}
trap shutdown INT TERM

while kill -0 "$JAVA_PID" 2>/dev/null && kill -0 "$NGINX_PID" 2>/dev/null; do
  sleep 2
done

echo "A process exited unexpectedly" >&2
shutdown
exit 1
