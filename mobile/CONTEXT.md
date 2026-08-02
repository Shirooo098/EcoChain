# EcoChain Mobile Client

EcoChain Mobile is the consumer-facing React Native / Expo application designed for normal Users authenticating via stateless Bearer tokens.

## Language

**Screen Controller Hook**:
A custom React hook (such as `useProfile`) that consolidates state management, authentication integration, loading status, and routing action handlers into structured `state` and `actions` objects for clean consumption by top-level screens and page components.
_Avoid_: ViewModel, monolithic helper hooks, scattered page fetching

**Grouped Presentational Architecture**:
The architectural pattern of supplying structured domain objects (`state` and `actions`) to top-level presentational components (such as `ProfileHome`) instead of drilling numerous individual primitive properties, significantly reducing prop count and decoupling UI logic from business capabilities.
_Avoid_: Prop drilling, fat component props, tightly coupled container-presentational props

**Profile Navigation Actions**:
Declarative route navigation handlers and interactive callbacks encapsulated within action hooks, enabling responsive interactive feedback and staging navigation targets via Expo Router before target feature screens are materialized.
_Avoid_: Inline router calls in presentational components, dead UI taps, unhandled onClick callbacks

**Points Balance Hook**:
The centralized state hook (`usePointsBalance`) providing a shared source of truth across mobile reward components for reading and deducting reward points balances prior to real-time backend synchronization.
_Avoid_: Isolated component point state, uncoordinated reward balances
