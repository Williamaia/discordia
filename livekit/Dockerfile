FROM livekit/livekit-server:v1.9.1
# Build context is the repo root (EasyPanel + compose).
COPY livekit/livekit.yaml /etc/livekit.yaml
# Set LIVEKIT_KEYS="apiKey: apiSecret" on the service — same values as the Discordia app.
CMD ["--config", "/etc/livekit.yaml"]
