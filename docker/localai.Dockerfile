FROM quay.io/go-skynet/local-ai:latest

# Set environment variables
ENV THREADS=4
ENV CONTEXT_SIZE=512
ENV MODELS_PATH=/models
ENV GALLERIES='[{"name":"model-gallery", "url":"github:go-skynet/model-gallery/index.yaml"}]'

# Create models directory
RUN mkdir -p /models

# Copy model configuration files
COPY models/ /models/

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/readiness || exit 1

# Start LocalAI
CMD ["local-ai"]
