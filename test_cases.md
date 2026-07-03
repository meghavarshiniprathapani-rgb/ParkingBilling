# Test Cases - Smart Parking Billing Engine

This document outlines the test suite for the `SmartParkingBillingEngine` console application, showcasing scenarios, inputs, execution paths, and expected parking fees.

## Constants Reference
- **Hourly Rate (`HOURLY_RATE`)**: `50.0`
- **Grace Period (`GRACE_PERIOD`)**: `15 minutes`
- **Daily Cap (`DAILY_CAP`)**: `500.0`
- **Lost Ticket Penalty (`LOST_TICKET_PENALTY`)**: `1000.0`

---

## Test Suite Summary

| ID | Case Description | Piped Inputs | Total Duration | Billable Minutes | Billable Hours / Days | Expected Fee |
|---|---|---|---|---|---|---|
| **1** | Less than 15 minutes | `false`, `03-07-2026 09:00`, `03-07-2026 09:10` | 10 mins | 0 mins | 0h / 0d | **0.0** |
| **2** | Exactly 15 minutes | `false`, `03-07-2026 09:00`, `03-07-2026 09:15` | 15 mins | 0 mins | 0h / 0d | **0.0** |
| **3** | 16 minutes (1 min billable) | `false`, `03-07-2026 09:00`, `03-07-2026 09:16` | 16 mins | 1 min | 1h / 0d | **50.0** |
| **4** | 59 minutes | `false`, `03-07-2026 09:00`, `03-07-2026 09:59` | 59 mins | 44 mins | 1h / 0d | **50.0** |
| **5** | 61 mins billable (76m total) | `false`, `03-07-2026 09:00`, `03-07-2026 10:16` | 76 mins | 61 mins | 2h / 0d | **100.0** |
| **6** | One Full Day | `false`, `03-07-2026 09:00`, `04-07-2026 09:00` | 1440 mins | 1425 mins | 24h / 0d | **500.0** *(Capped)* |
| **7** | One Day plus 3 Hours | `false`, `03-07-2026 09:00`, `04-07-2026 12:15` | 1635 mins | 1620 mins | 3h / 1d | **650.0** |
| **8** | Multiple Days (with extra hours capped) | `false`, `03-07-2026 09:00`, `06-07-2026 21:15` | 5055 mins | 5040 mins | 12h / 3d | **2000.0** |
| **9** | Lost Ticket | `true` | N/A | N/A | N/A | **1000.0** |
| **10** | Invalid Input Recovery | `maybe` -> `false`, `invalid` -> `03-07-2026 09:00`, `03-07-2026 08:30` -> `03-07-2026 10:00` | 60 mins | 45 mins | 1h / 0d | **50.0** |

---

## Detailed Scenarios

### 1. Less than 15 minutes (Within Grace Period)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `03-07-2026 09:10`
- **Calculation**:
  - Total Duration: 10 minutes.
  - As duration is $\le 15$ minutes grace period, it short-circuits.
- **Expected Fee**: `0.0`

### 2. Exactly 15 minutes (Boundary Grace Period)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `03-07-2026 09:15`
- **Calculation**:
  - Total Duration: 15 minutes.
  - Since duration is $\le 15$ minutes grace period, it short-circuits.
- **Expected Fee**: `0.0`

### 3. 16 minutes (Just Exceeding Grace Period - Round up to 1 Hour)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `03-07-2026 09:16`
- **Calculation**:
  - Total Duration: 16 minutes.
  - Billable Minutes: $16 - 15 = 1$ minute.
  - Billable Hours: $\lceil 1 / 60.0 \rceil = 1$ hour.
  - Fee: $1 \times 50.0 = 50.0$.
- **Expected Fee**: `50.0`

### 4. 59 minutes
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `03-07-2026 09:59`
- **Calculation**:
  - Total Duration: 59 minutes.
  - Billable Minutes: $59 - 15 = 44$ minutes.
  - Billable Hours: $\lceil 44 / 60.0 \rceil = 1$ hour.
  - Fee: $1 \times 50.0 = 50.0$.
- **Expected Fee**: `50.0`

### 5. 61 minutes billable (76 minutes total)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `03-07-2026 10:16`
- **Calculation**:
  - Total Duration: 76 minutes.
  - Billable Minutes: $76 - 15 = 61$ minutes.
  - Billable Hours: $\lceil 61 / 60.0 \rceil = 2$ hours.
  - Fee: $2 \times 50.0 = 100.0$.
- **Expected Fee**: `100.0`

### 6. One Full Day (24 Hours)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `04-07-2026 09:00`
- **Calculation**:
  - Total Duration: 1440 minutes.
  - Billable Minutes: $1440 - 15 = 1425$ minutes.
  - Full Days: $1425 / 1440 = 0$ days.
  - Remaining Minutes: $1425 \pmod{1440} = 1425$ minutes.
  - Billable Hours: $\lceil 1425 / 60.0 \rceil = 24$ hours.
  - Remaining Fee: $24 \times 50.0 = 1200.0$.
  - Fee Capped: $1200.0 > 500.0 \implies 500.0$.
  - Total Fee: $0 \times 500.0 + 500.0 = 500.0$.
- **Expected Fee**: `500.0`

### 7. One Day plus 3 Hours
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `04-07-2026 12:15`
- **Calculation**:
  - Total Duration: 1635 minutes (27h 15m).
  - Billable Minutes: $1635 - 15 = 1620$ minutes.
  - Full Days: $1620 / 1440 = 1$ day.
  - Remaining Minutes: $1620 \pmod{1440} = 180$ minutes (3 hours).
  - Billable Hours: $\lceil 180 / 60.0 \rceil = 3$ hours.
  - Remaining Fee: $3 \times 50.0 = 150.0$ (below cap of 500.0).
  - Total Fee: $(1 \times 500.0) + 150.0 = 650.0$.
- **Expected Fee**: `650.0`

### 8. Multiple Days (3 Days with Capped Remaining Hours)
- **Inputs**:
  - Lost Ticket: `false`
  - Entry: `03-07-2026 09:00`
  - Exit: `06-07-2026 21:15`
- **Calculation**:
  - Total Duration: 5055 minutes (3d 12h 15m).
  - Billable Minutes: $5055 - 15 = 5040$ minutes.
  - Full Days: $5040 / 1440 = 3$ days.
  - Remaining Minutes: $5040 \pmod{1440} = 720$ minutes (12 hours).
  - Billable Hours: $\lceil 720 / 60.0 \rceil = 12$ hours.
  - Remaining Fee: $12 \times 50.0 = 600.0$ (exceeds cap, limited to 500.0).
  - Total Fee: $(3 \times 500.0) + 500.0 = 2000.0$.
- **Expected Fee**: `2000.0`

### 9. Lost Ticket
- **Inputs**:
  - Lost Ticket: `true`
- **Calculation**:
  - Short-circuits immediately.
  - Charges standard penalty: `LOST_TICKET_PENALTY`.
- **Expected Fee**: `1000.0`

### 10. Invalid Input Recovery
- **Inputs**:
  - Lost Ticket: `maybe` (invalid) -> then corrected to `false`
  - Entry: `invalid-date` (invalid) -> then corrected to `03-07-2026 09:00`
  - Exit: `03-07-2026 08:30` (invalid, precedes entry) -> then corrected to `03-07-2026 10:00`
- **Calculation**:
  - The application prompts repeatedly until valid values are obtained.
  - Final Entry: `03-07-2026 09:00`, Exit: `03-07-2026 10:00`.
  - Total Duration: 60 minutes.
  - Billable Minutes: $60 - 15 = 45$ minutes.
  - Billable Hours: $\lceil 45 / 60.0 \rceil = 1$ hour.
  - Total Fee: $1 \times 50.0 = 50.0$.
- **Expected Fee**: `50.0`
