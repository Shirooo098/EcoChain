# 02 — Secure Inter-Service Authentication and Multipart Payload Gate

**What to build:** Establish server-to-server security across inter-service boundaries by enforcing mandatory verification of an API security header (`X-API-Key`) against an internal configuration secret (`ML_SERVICE_API_KEY`) across all restricted routes. Construct a secure multipart file ingestion endpoint designed to receive image payloads from upstream core API gateways operating under **Namespaced Domain Routing**. Guard internal computing resources by rigorously validating incoming multipart payloads and immediately rejecting unauthenticated invocations or malformed requests with explicit, standard HTTP error codes before machine learning pipelines are engaged.

**Blocked by:** 01 — Project Scaffolding, ONNX Model Integration, and Uptime Verification

**Status:** completed

- [x] Security middleware intercepts prediction endpoint traffic and validates the presence of an `X-API-Key` HTTP header against the application secret.
- [x] Requests missing the mandatory security header or supplying invalid API credentials are rejected immediately with an HTTP `401 Unauthorized` status.
- [x] A prediction route accepts multipart form data and rigorously validates that uploaded payloads contain readable image streams.
- [x] Submitting malformed payloads or unsupported non-image formats triggers immediate HTTP `422 Unprocessable Entity` or `400 Bad Request` rejection without invoking deep learning execution.
- [x] Automated integration tests assert that unauthenticated traffic, incorrect API keys, and malformed binary files are successfully intercepted and rejected at the HTTP API boundary.
