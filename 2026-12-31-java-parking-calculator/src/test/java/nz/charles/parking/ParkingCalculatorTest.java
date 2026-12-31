package nz.charles.parking;

/** Plain-Java test harness (no external dependencies). Run via ./test.sh */
public final class ParkingCalculatorTest {

    private static int passed = 0;
    private static int failed = 0;

    public static void main(String[] args) {
        // Grace period
        check("0 min is free", ParkingCalculator.feeCents(0, DayType.WEEKDAY) == 0);
        check("10 min inside grace is free", ParkingCalculator.feeCents(10, DayType.WEEKDAY) == 0);
        check("15 min exactly is still free", ParkingCalculator.feeCents(15, DayType.WEEKEND) == 0);
        check("billable minutes at 15 is 0", ParkingCalculator.billableMinutes(15) == 0);
        check("billable minutes at 45 is 30", ParkingCalculator.billableMinutes(45) == 30);

        // Started-hour billing
        check("16 min bills 1 hour", ParkingCalculator.billedHours(16) == 1);
        check("75 min bills 1 hour", ParkingCalculator.billedHours(75) == 1);
        check("76 min bills 2 hours", ParkingCalculator.billedHours(76) == 2);
        check("16 min weekday costs 350c", ParkingCalculator.feeCents(16, DayType.WEEKDAY) == 350);
        check("130 min weekday costs 700c", ParkingCalculator.feeCents(130, DayType.WEEKDAY) == 700);
        check("130 min weekend costs 500c", ParkingCalculator.feeCents(130, DayType.WEEKEND) == 500);

        // Daily cap
        check("480 min weekday is capped at 2500c", ParkingCalculator.feeCents(480, DayType.WEEKDAY) == 2500);
        check("480 min weekend is capped at 1800c", ParkingCalculator.feeCents(480, DayType.WEEKEND) == 1800);
        check("cap flag set at 480 min weekday", ParkingCalculator.capApplied(480, DayType.WEEKDAY));
        check("cap flag clear at 130 min weekday", !ParkingCalculator.capApplied(130, DayType.WEEKDAY));
        check("1440 min counts as 1 day", ParkingCalculator.billedDays(1440) == 1);
        check("1441 min counts as 2 days", ParkingCalculator.billedDays(1441) == 2);
        check("1500 min weekday caps at two days (5000c)",
                ParkingCalculator.feeCents(1500, DayType.WEEKDAY) == 5000);
        check("1500 min weekend caps at two days (3600c)",
                ParkingCalculator.feeCents(1500, DayType.WEEKEND) == 3600);

        // Lost ticket and formatting
        check("lost ticket is 4000c", ParkingCalculator.lostTicketCents() == 4000);
        check("format 0c", ParkingCalculator.formatCents(0).equals("$0.00"));
        check("format 350c", ParkingCalculator.formatCents(350).equals("$3.50"));
        check("format 2500c", ParkingCalculator.formatCents(2500).equals("$25.00"));
        check("format 5c pads cents", ParkingCalculator.formatCents(5).equals("$0.05"));

        // Day type parsing
        check("parse weekday", DayType.parse("weekday") == DayType.WEEKDAY);
        check("parse Saturday as weekend", DayType.parse("Saturday") == DayType.WEEKEND);
        check("parse fri as weekday", DayType.parse("fri") == DayType.WEEKDAY);

        // Validation
        check("negative minutes rejected", throwsIllegal(() -> ParkingCalculator.feeCents(-1, DayType.WEEKDAY)));
        check("blank day type rejected", throwsIllegal(() -> DayType.parse(" ")));
        check("unknown day type rejected", throwsIllegal(() -> DayType.parse("holiday")));

        System.out.println(passed + " passed, " + failed + " failed");
        if (failed > 0) {
            System.exit(1);
        }
    }

    private static void check(String name, boolean ok) {
        if (ok) {
            passed++;
            System.out.println("PASS: " + name);
        } else {
            failed++;
            System.out.println("FAIL: " + name);
        }
    }

    private static boolean throwsIllegal(Runnable r) {
        try {
            r.run();
            return false;
        } catch (IllegalArgumentException e) {
            return true;
        }
    }
}
