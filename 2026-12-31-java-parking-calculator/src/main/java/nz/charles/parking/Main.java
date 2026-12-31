package nz.charles.parking;

/**
 * CLI for the parking fee calculator.
 *
 * Commands:
 *   fee <minutes> <weekday|weekend>   fee for a stay
 *   hours <minutes>                   billed hours after the grace period
 *   lost                              lost-ticket fee
 *   rates                             the rate card
 *   demo                              a few worked examples
 */
public final class Main {

    public static void main(String[] args) {
        if (args.length == 0) {
            demo();
            return;
        }
        switch (args[0].toLowerCase()) {
            case "fee" -> {
                requireArgs(args, 3, "Usage: fee <minutes> <weekday|weekend>");
                int minutes = parseMinutes(args[1]);
                DayType dayType = DayType.parse(args[2]);
                long fee = ParkingCalculator.feeCents(minutes, dayType);
                System.out.println(minutes + " min (" + dayType + "): "
                        + ParkingCalculator.billedHours(minutes) + " billed hour(s), fee "
                        + ParkingCalculator.formatCents(fee)
                        + (ParkingCalculator.capApplied(minutes, dayType) ? " (daily cap applied)" : ""));
            }
            case "hours" -> {
                requireArgs(args, 2, "Usage: hours <minutes>");
                int minutes = parseMinutes(args[1]);
                System.out.println(minutes + " min: " + ParkingCalculator.billableMinutes(minutes)
                        + " billable min, " + ParkingCalculator.billedHours(minutes) + " billed hour(s)");
            }
            case "lost" -> System.out.println("Lost ticket: "
                    + ParkingCalculator.formatCents(ParkingCalculator.lostTicketCents()));
            case "rates" -> rates();
            case "demo" -> demo();
            default -> {
                System.out.println("Unknown command: " + args[0]);
                System.out.println("Try: fee, hours, lost, rates, demo");
            }
        }
    }

    private static void rates() {
        System.out.println("Grace period: first " + ParkingCalculator.GRACE_MINUTES + " min free");
        System.out.println("Weekday: " + ParkingCalculator.formatCents(ParkingCalculator.WEEKDAY_HOURLY_CENTS)
                + "/hour, daily cap " + ParkingCalculator.formatCents(ParkingCalculator.WEEKDAY_DAILY_CAP_CENTS));
        System.out.println("Weekend: " + ParkingCalculator.formatCents(ParkingCalculator.WEEKEND_HOURLY_CENTS)
                + "/hour, daily cap " + ParkingCalculator.formatCents(ParkingCalculator.WEEKEND_DAILY_CAP_CENTS));
        System.out.println("Lost ticket: " + ParkingCalculator.formatCents(ParkingCalculator.LOST_TICKET_CENTS));
    }

    private static void demo() {
        rates();
        System.out.println("---");
        int[] stays = {10, 45, 60, 130, 480, 600, 1500};
        for (int minutes : stays) {
            System.out.println(minutes + " min weekday: "
                    + ParkingCalculator.formatCents(ParkingCalculator.feeCents(minutes, DayType.WEEKDAY))
                    + " | weekend: "
                    + ParkingCalculator.formatCents(ParkingCalculator.feeCents(minutes, DayType.WEEKEND)));
        }
    }

    private static int parseMinutes(String text) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Minutes must be a whole number: " + text);
        }
    }

    private static void requireArgs(String[] args, int count, String usage) {
        if (args.length < count) {
            throw new IllegalArgumentException(usage);
        }
    }
}
