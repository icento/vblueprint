---
id: WF-<name>
screen: <Screen name>
route: </route>
status: proposed   # proposed | stable | deprecated
states: [default]  # e.g. [default, loading, error, empty]
data: []           # DM-<entity> ids this screen binds to
refs: []           # spec ids this screen serves
---

# <Screen name>

## Layout

```
┌─────────────────────────────┐
│  ASCII sketch of the screen │
│  for human orientation      │
└─────────────────────────────┘
```

## Components

_The machine-checkable contract — QA verifies each entry exists in code with the right binding._

- **<ComponentName>** — kind; binds `DM-<entity>.<field>`; rules; (REQ-<token>-NN)
- **<ButtonName>** — action / navigation → `WF-<other>`; states; (REQ-<token>-NN)

## States

- **<state>** — what changes (visibility, disabled, messaging).

## Flow

```mermaid
flowchart LR
  WF-<name> -->|action| WF-<other>
```
