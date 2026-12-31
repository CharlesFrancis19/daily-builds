package nz.charles.parking;

/**
 * Parking fee calculator. All money is handled in cents (long) so fees
 * never pick up floating-point rounding errors.
 *
 * Rules:
 * - The first 15 minutes are free (grace period).
 * - After that, time is billed per started hour: $3.50/hour on weekdays,
 *   $2.50/hour at weekends.
 * - A daily cap applies per started 24-hour block: $25.00 on weekdays,
 *   $18.00 at weekends. A stay spanning two blocks can cost up to
 *   two caps, and so on.
 * - A lost ticket is a flat $40.00, whatever the stay was.
 */
public final class ParkingCalculator {

    public static final int GRACE_MINUTES = 15;
    public static final long WEEKDAY_HOURLY_CENTS = 350;
    public static final long WEEKEND_HOURLY_CENTS = 250;
    public static final long WEEKDAY_DAILY_CAP_CENTS = 2500;
    public static final long WEEKEND_DAILY_CAP_CENTS = 1800;
    public static final long LOST_TICKET_CENTS = 4000;
    public static final int MINUTES_PER_DAY = 24 * 60;

    private ParkingCalculator() {
    }

    public static long hourlyRateCents(DayType dayType) {
        return dayType == DayType.WEEKEND ? WEEKEND_HOURLY_CENTS : WEEKDAY_HOURLY_CENTS;
    }

    public static long dailyCapCents(DayType dayType) {
        return dayType == DayType.WEEKEND ? WEEKEND_DAILY_CAP_CENTS : WEEKDAY_DAILY_CAP_CENTS;
    }

    /** Minutes actually billed, after the grace period is taken off. */
    public static int billableMinutes(int totalMinutes) {
        requireNonNegative(totalMinutes);
        return Math.max(0, totalMinutes - GRACE_MINUTES);
    }

    /** Started hours in a minute count: any part hour bills as a full hour. */
    public static int billedHours(int totalMinutes) {
        int billable = billableMinutes(totalMinutes);
        return (billable + 59) / 60;
    }

    /** Started 24-hour blocks in a stay: at least one for any stay. */
    public static int billedDays(int totalMinutes) {
        requireNonNegative(totalMinutes);
        if (totalMinutes == 0) {
            return 0;
        }
        return (totalMinutes + MINUTES_PER_DAY - 1) / MINUTES_PER_DAY;
    }

    /** Fee in cents for a stay, with the daily cap applied. */
    public static long feeCents(int totalMinutes, DayType dayType) {
        if (dayType == null) {
            throw new IllegalArgumentException("Day type must not be null");
        }
        requireNonNegative(totalMinutes);
        if (totalMinutes == 0) {
            return 0;
        }
        long uncapped = (long) billedHours(totalMinutes) * hourlyRateCents(dayType);
        long cap = (long) billedDays(totalMinutes) * dailyCapCents(dayType);
        return Math.min(uncapped, cap);
    }

    public static long lostTicketCents() {
        return LOST_TICKET_CENTS;
    }

    /** True when the uncapped hourly total was cut back by the daily cap. */
    public static boolean capApplied(int totalMinutes, DayType dayType) {
        if (dayType == null) {
            throw new IllegalArgumentException("Day type must not be null");
        }
        requireNonNegative(totalMinutes);
        long uncapped = (long) billedHours(totalMinutes) * hourlyRateCents(dayType);
        return feeCents(totalMinutes, dayType) < uncapped;
    }

    public static String formatCents(long cents) {
        if (cents < 0) {
            throw new IllegalArgumentException("Amount must not be negative");
        }
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }

    private static void requireNonNegative(int minutes) {
        if (minutes < 0) {
            throw new IllegalArgumentException("Minutes must not be negative");
        }
    }
}
