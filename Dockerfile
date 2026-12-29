FROM scratch
COPY --chmod=755 bin/UniversalDashboard /app
COPY web-dist/ /web/dist/
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/app","-addr",":8080"]
