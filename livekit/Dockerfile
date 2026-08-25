FROM livekit/livekit-server:v1.9.1
# EasyPanel "Caminho de Build" = livekit (this folder is the Docker context).
COPY livekit.yaml /etc/livekit.yaml
# Set LIVEKIT_KEYS="apiKey: apiSecret" on the service — same values as Discordia.
CMD ["--config", "/etc/livekit.yaml"]
