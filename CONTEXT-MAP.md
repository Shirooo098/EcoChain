# Context Map

## Contexts

- [Backend](./backend/CONTEXT.md) — Core API and backend services layer supporting EcoChain's ML models and mobile applications.
- [Web Frontend](./web/CONTEXT.md) — Web Governance & Administration portal layer utilizing shadcn/ui and Better-Auth cookie authentication.
- [Mobile Client](./mobile/CONTEXT.md) — Consumer React Native/Expo application utilizing Screen Controller Hooks and Grouped Presentational Architecture.

<!-- Additional domain contexts (e.g., ml-training) can be linked here as their models crystallize. -->

## Relationships

- **Backend ↔ ML Training / Mobile**: Exposes API endpoints and domain data structures consumed by mobile clients and interacting with ML pipelines.
