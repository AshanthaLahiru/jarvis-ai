<!--
Sync Impact Report
Version change: 1.0.0 -> 1.1.0
Modified principles: none
Added principles: VI. Responsive GUI
Added sections: none
Removed sections: none
Follow-up TODOs: Confirm the original ratification date.
-->

# Jarvis Constitution

## Core Principles

### I. Root-Agent Orchestration
Jarvis MUST remain the root agent responsible for coordinating subagents and their
delegated work. Agent responsibilities and communication MUST use explicit interfaces;
subagents MUST return results to the orchestrator rather than creating implicit
cross-agent dependencies. This keeps control flow understandable and makes orchestration
behavior auditable.

### II. Decoupled GUI and API
The GUI and API MUST remain separate applications in the `gui/` and `api/` directories.
They MUST interact through explicit, documented interfaces and MUST NOT depend on each
other's private implementation or runtime state. This allows either application to evolve
without requiring coordinated internal changes in the other.

### III. Autonomous API Services
The API layer MAY comprise multiple microservices. Each service MUST have a clear
responsibility, an explicit interface, and ownership of its implementation and data.
Service-to-service interaction MUST use documented contracts; services MUST NOT couple
through another service's private internals or directly shared mutable state. A service
boundary MUST correspond to a distinct responsibility rather than being introduced
without an architectural need.

### IV. Explicit Architectural Boundaries
The GUI, API application, and each API service MUST separate domain behavior from
delivery and infrastructure concerns using clear, enforceable dependency boundaries.
Dependencies MUST flow through declared interfaces, and business rules MUST be testable
without requiring unrelated application components. The specific architectural pattern
may vary by component, but material deviations from these boundaries MUST be documented
and justified.

### V. Contract-Based Quality
Changes to application or service interfaces MUST include appropriate contract tests.
Changes crossing application or service boundaries MUST include integration coverage
for the affected interaction. Components MUST provide enough structured diagnostics to
identify failures at their boundaries. These checks make decoupling verifiable and
failures diagnosable.

### VI. Responsive GUI
Every GUI page and interactive flow MUST remain usable on mobile-sized viewports of at
least 320 CSS pixels wide, as well as on larger screens. Layouts MUST adapt without
requiring horizontal page scrolling for primary content or controls, and touch
interactions MUST be usable without hover. This ensures Jarvis remains accessible and
functional across common device sizes.

## Architecture Boundaries

- `gui/` contains the frontend application; `api/` contains the backend application.
- Internal modules and data stores remain owned by their application or service. Shared
  schemas or client libraries MUST be intentional, versioned interface artifacts, not
  a path for sharing private implementation.
- The API MAY be implemented as one service or multiple microservices. Splitting or
  combining services MUST preserve explicit ownership and documented communication
  contracts.
- Technology choices are not prescribed by this constitution. Each component MUST use
  an architecture appropriate to its responsibilities while conforming to the principles
  above.

## Development Workflow

- A change that modifies an application boundary, service responsibility, or inter-service
  contract MUST document the affected interfaces and compatibility impact.
- Pull requests MUST identify relevant principles and provide tests appropriate to the
  changed behavior, including contract or integration tests when a boundary is affected.
- Reviewers MUST verify that new dependencies respect the declared boundaries and that
  material architectural deviations are justified.

## Governance

This constitution governs architectural and development decisions across the Jarvis
repository. Changes to it MUST be reviewed with affected owners, describe the rationale
and impact, and update any directly affected design or interface documentation. A
constitution amendment MUST include a version and date update.

Versioning follows semantic versioning: MAJOR for incompatible governance changes,
MINOR for new principles or materially expanded requirements, and PATCH for clarifications
that do not change requirements. Compliance MUST be reviewed during design and pull
request review. Noncompliance MUST be corrected or explicitly documented as an accepted
exception with an owner and rationale before the change is approved.

**Version**: 1.1.0 | **Ratified**: TODO(RATIFICATION_DATE): original adoption date unknown | **Last Amended**: 2026-12-25
