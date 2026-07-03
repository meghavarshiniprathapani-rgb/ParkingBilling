import java.time.LocalDateTime;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.Scanner;

/**
 * SmartParkingBillingEngine is a console-based application for managing
 * parking billing using modern Java date/time APIs.
 */
public class SmartParkingBillingEngine {

    // Billing Engine Constants
    public static final double HOURLY_RATE = 50.0;
    public static final Duration GRACE_PERIOD = Duration.ofMinutes(15);
    public static final double DAILY_CAP = 500.0;
    public static final double LOST_TICKET_PENALTY = 1000.0;

    // Application state fields
    private boolean isLostTicket;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private Duration duration;
    private long totalMinutes;
    private long billableMinutes;
    private long fullDays;
    private long remainingMinutes;
    private long billableHours;
    private double totalFee;

    public static void main(String[] args) {
        SmartParkingBillingEngine engine = new SmartParkingBillingEngine();
        engine.run();
    }

    /**
     * Executes the lifecycle of the billing engine.
     */
    public void run() {
        DateTimeFormatter displayFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        LocalDateTime now = LocalDateTime.now();

        System.out.println("=================================================");
        System.out.println("      Smart Parking Billing Engine Initialized   ");
        System.out.println("=================================================");
        System.out.println("Current Time: " + now.format(displayFormatter));
        System.out.println();

        readInput();
        if (!isLostTicket) {
            calculateDuration();
        }
        calculateParkingFee();
        printReceipt();
    }

    /**
     * Reads and validates the user inputs from the console.
     */
    private void readInput() {
        try (Scanner scanner = new Scanner(System.in)) {
            // 1. Read lost ticket status (true/false)
            while (true) {
                System.out.print("Is the ticket lost? (true/false): ");
                if (!scanner.hasNextLine()) {
                    break;
                }
                String input = scanner.nextLine().trim();
                if (input.equalsIgnoreCase("true") || input.equalsIgnoreCase("false")) {
                    isLostTicket = Boolean.parseBoolean(input);
                    break;
                }
                System.out.println("Invalid input. Please enter 'true' or 'false'.");
            }

            // If ticket is lost, we bypass entry/exit time calculations
            if (isLostTicket) {
                return;
            }

            DateTimeFormatter inputFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");

            // 2. Read entry date and time
            while (true) {
                System.out.print("Enter entry date and time (dd-MM-yyyy HH:mm): ");
                if (!scanner.hasNextLine()) {
                    break;
                }
                String input = scanner.nextLine().trim();
                try {
                    entryTime = LocalDateTime.parse(input, inputFormatter);
                    break;
                } catch (Exception e) {
                    System.out.println("Invalid date/time format. Please use dd-MM-yyyy HH:mm (e.g., 03-07-2026 09:30).");
                }
            }

            // 3. Read exit date and time
            while (true) {
                System.out.print("Enter exit date and time (dd-MM-yyyy HH:mm): ");
                if (!scanner.hasNextLine()) {
                    break;
                }
                String input = scanner.nextLine().trim();
                try {
                    exitTime = LocalDateTime.parse(input, inputFormatter);
                    if (entryTime != null && exitTime.isBefore(entryTime)) {
                        System.out.println("Exit time cannot be before entry time.");
                        continue;
                    }
                    break;
                } catch (Exception e) {
                    System.out.println("Invalid date/time format. Please use dd-MM-yyyy HH:mm (e.g., 03-07-2026 18:30).");
                }
            }
        }
    }

    /**
     * Calculates the parking duration from entry and exit times.
     */
    private void calculateDuration() {
        if (entryTime == null || exitTime == null) {
            return;
        }
        duration = Duration.between(entryTime, exitTime);
        totalMinutes = duration.toMinutes();
    }

    /**
     * Computes the parking fee based on grace period, daily caps, and rates.
     */
    private void calculateParkingFee() {
        if (isLostTicket) {
            totalFee = LOST_TICKET_PENALTY;
            return;
        }

        if (totalMinutes <= GRACE_PERIOD.toMinutes()) {
            totalFee = 0.0;
            return;
        }

        billableMinutes = totalMinutes - GRACE_PERIOD.toMinutes();
        fullDays = billableMinutes / 1440;
        remainingMinutes = billableMinutes % 1440;
        billableHours = (long) Math.ceil((double) remainingMinutes / 60.0);

        double remainingFee = billableHours * HOURLY_RATE;
        if (remainingFee > DAILY_CAP) {
            remainingFee = DAILY_CAP;
        }
        totalFee = (fullDays * DAILY_CAP) + remainingFee;
    }

    /**
     * Prints the receipt detailing inputs, calculations, and final fee.
     */
    private void printReceipt() {
        DateTimeFormatter displayFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        if (isLostTicket) {
            System.out.println("\n--- Billing Invoice ---");
            System.out.println("Lost Ticket:  Yes");
            System.out.println("Total Fee:    " + totalFee);
            System.out.println("\nExiting application.");
            return;
        }

        System.out.println("\n--- Input Summary ---");
        System.out.println("Lost Ticket: false");
        if (entryTime != null) {
            System.out.println("Entry Time:  " + entryTime.format(displayFormatter));
        }
        if (exitTime != null) {
            System.out.println("Exit Time:   " + exitTime.format(displayFormatter));
            System.out.println("Total Minutes = " + totalMinutes);

            if (totalMinutes <= GRACE_PERIOD.toMinutes()) {
                System.out.println("Parking Fee = 0.0");
            } else {
                System.out.println("Billable Minutes (after grace period) = " + billableMinutes);
                System.out.println("Full Days = " + fullDays);
                System.out.println("Remaining Minutes = " + remainingMinutes);
                System.out.println("Billable Hours = " + billableHours);
                System.out.println("Parking Fee = " + totalFee);
            }
        }
        System.out.println("\nExiting application.");
    }
}
