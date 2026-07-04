# Smart Parking Billing Engine

A Java console application for managing parking billing using modern Java date/time APIs (`LocalDateTime`, `Duration`, `DateTimeFormatter`) and standard `Scanner` input.

## 🚀 Quick Start: How to Run the Project

### React Frontend Dashboard
To run the interactive web dashboard:
```bash
npm install
npm run dev
```
Then open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Java Console Application
To run the interactive command-line interface:
```bash
javac SmartParkingBillingEngine.java
java SmartParkingBillingEngine
```

## Billing Rules & Constants

The engine defines the following billing parameters as `public static final` constants:

- **Hourly Rate (`HOURLY_RATE`)**: `50.0`
- **Grace Period (`GRACE_PERIOD`)**: `15 minutes` (represented as `Duration.ofMinutes(15)`)
- **Daily Cap (`DAILY_CAP`)**: `500.0`
- **Lost Ticket Penalty (`LOST_TICKET_PENALTY`)**: `1000.0`

## Code Structure

The code is refactored into modular instance methods:
- `readInput()`: Reads and validates the user inputs.
- `calculateDuration()`: Computes total parking duration.
- `calculateParkingFee()`: Calculates fees based on constraints (lost ticket, grace period, daily caps).
- `printReceipt()`: Formats and displays the transaction receipt.

## Prerequisites

### For Java Console Application
- **Java Development Kit (JDK) 17 or later** is required.
  - Check your version:
    ```bash
    java -version
    ```

### For React Frontend Application
- **Node.js (v18 or later)** and **NPM** are required.
  - Check node version:
    ```bash
    node -v
    ```

---

## 1. Running the Java Console Application

### Compilation
Compile the Java source code from the project root directory:
```bash
javac SmartParkingBillingEngine.java
```

### Execution Mode: Interactive
Run the compiled application and follow the interactive console prompts:
```bash
java SmartParkingBillingEngine
```

During execution, you will be prompted for:
1. **Lost Ticket Status**: Enter `true` or `false`.
2. **Entry Date and Time**: Enter in format `dd-MM-yyyy HH:mm` (e.g., `03-07-2026 09:30`).
3. **Exit Date and Time**: Enter in format `dd-MM-yyyy HH:mm` (e.g., `03-07-2026 18:45`).

*Note: If the ticket is marked as lost (`true`), the application immediately charges the lost ticket penalty, outputs the invoice, and terminates without prompting for entry or exit date-times.*

*Note: A 15-minute grace period is applied. If total duration is 15 minutes or less, the application displays `Parking Fee = 0` and terminates. Otherwise, 15 minutes is deducted to calculate the billable minutes.*

### Execution Mode: Automated Input (Piped Input)
You can run the application with pre-defined inputs using piping:

#### PowerShell:
```powershell
@("false", "03-07-2026 09:30", "03-07-2026 18:45") | java SmartParkingBillingEngine
```

#### Bash:
```bash
printf "false\n03-07-2026 09:30\n03-07-2026 18:45\n" | java SmartParkingBillingEngine
```

### Sample Output
```
=================================================
      Smart Parking Billing Engine Initialized   
=================================================
Current Time: 2026-07-03 23:09:55

Is the ticket lost? (true/false): Enter entry date and time (dd-MM-yyyy HH:mm): Enter exit date and time (dd-MM-yyyy HH:mm): 
--- Input Summary ---
Lost Ticket: false
Entry Time:  2026-07-03 09:30:00
Exit Time:   2026-07-03 18:45:00
Total Minutes = 555
Billable Minutes (after grace period) = 540
Full Days = 0
Remaining Minutes = 540
Billable Hours = 9
Parking Fee = 450.0

Exiting application.
```

---

## 2. Running the React Frontend Dashboard

This is a modern React web application built with **TypeScript**, **Tailwind CSS**, and **shadcn/ui** elements.

### Setup and Dependencies
Install all required package dependencies in the project root:
```bash
npm install
```

### Development Server
Run the local Vite development server:
```bash
npm run dev
```
Once started, open [http://localhost:5173/](http://localhost:5173/) in your browser.

### Production Build
To bundle the frontend application for production deployment:
```bash
npm run build
```
The output builds will compile to the `dist/` directory.

### Visual Features
- **Interactive Forms**: Entry & exit date pickers with logical verification.
- **Dynamic Billing Summary**: Computes totals, caps, grace intervals, and lost ticket conditions on the fly.
- **Visual Enhancements**: Responsive municipal mobility theme with a Light/Dark theme toggle.
- **Toast Notifications**: Slide-in confirmations and validations for calculated states.

## Testing

A comprehensive list of test scenarios covering all boundary parameters (under/over grace periods, daily caps, multi-day stays, lost tickets, and input error recovery) is detailed in [test_cases.md](file:///c:/Parking-Bill/test_cases.md).

