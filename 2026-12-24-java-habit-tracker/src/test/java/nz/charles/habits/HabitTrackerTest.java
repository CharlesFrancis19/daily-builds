package nz.charles.habits;

import java.time.LocalDate;

/**
 * Plain-Java test harness (no external test dependency to download).
 * Each check prints PASS/FAIL; the process exits non-zero if any fail.
 */
public final class HabitTrackerTest {
    private static int passed = 0;
    private static int failed = 0;
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 24);

    public static void main(String[] args) {
        rejectsBlankName();
        rejectsTargetOutOfRange();
        checkInSameDayTwiceCountsOnce();
        streakCountsConsecutiveDays();
        streakBreaksOnGap();
        weeklyTargetMetAndMissed();
        addRejectsDuplicateCaseInsensitive();
        findIsCaseInsensitive();
        removeWorks();
        totalCheckInsAndOnTargetSummary();
        listIsSortedByName();

        System.out.printf("%n%d passed, %d failed%n", passed, failed);
        if (failed > 0) System.exit(1);
    }

    private static void check(String label, boolean condition) {
        if (condition) { passed++; System.out.println("PASS " + label); }
        else { failed++; System.out.println("FAIL " + label); }
    }

    private static boolean throwsIllegal(Runnable r) {
        try { r.run(); return false; } catch (IllegalArgumentException e) { return true; }
    }

    private static void rejectsBlankName() {
        check("blank name rejected", throwsIllegal(() -> new Habit("  ", 3)));
    }
    private static void rejectsTargetOutOfRange() {
        check("target 0 rejected", throwsIllegal(() -> new Habit("Walk", 0)));
        check("target 8 rejected", throwsIllegal(() -> new Habit("Walk", 8)));
    }
    private static void checkInSameDayTwiceCountsOnce() {
        Habit h = new Habit("Walk", 5);
        check("first check-in recorded", h.checkIn(TODAY));
        check("duplicate check-in not recorded", !h.checkIn(TODAY));
        check("total is 1", h.totalCheckIns() == 1);
    }
    private static void streakCountsConsecutiveDays() {
        Habit h = new Habit("Code", 6);
        h.checkIn(TODAY); h.checkIn(TODAY.minusDays(1)); h.checkIn(TODAY.minusDays(2));
        check("streak is 3", h.streakEndingAt(TODAY) == 3);
    }
    private static void streakBreaksOnGap() {
        Habit h = new Habit("Code", 6);
        h.checkIn(TODAY); h.checkIn(TODAY.minusDays(2));
        check("streak stops at gap", h.streakEndingAt(TODAY) == 1);
        check("streak is 0 on a day not done", h.streakEndingAt(TODAY.minusDays(3)) == 0);
    }
    private static void weeklyTargetMetAndMissed() {
        Habit h = new Habit("Read", 3);
        h.checkIn(TODAY); h.checkIn(TODAY.minusDays(2)); h.checkIn(TODAY.minusDays(5));
        check("3 in week meets target 3", h.metTargetInWeekEnding(TODAY));
        check("older days fall out of the week", h.completionsInWeekEnding(TODAY.minusDays(20)) == 0);
    }
    private static void addRejectsDuplicateCaseInsensitive() {
        HabitTracker t = new HabitTracker();
        t.add("Walk", 5);
        check("duplicate (different case) rejected", throwsIllegal(() -> t.add("walk", 3)));
    }
    private static void findIsCaseInsensitive() {
        HabitTracker t = new HabitTracker();
        t.add("Morning Walk", 5);
        check("find ignores case", t.find("morning walk").isPresent());
        check("unknown habit not found", t.find("Swim").isEmpty());
    }
    private static void removeWorks() {
        HabitTracker t = new HabitTracker();
        t.add("Walk", 5);
        check("remove existing returns true", t.remove("Walk"));
        check("remove missing returns false", !t.remove("Walk"));
        check("size back to 0", t.size() == 0);
    }
    private static void totalCheckInsAndOnTargetSummary() {
        HabitTracker t = new HabitTracker();
        t.add("Walk", 2); t.add("Code", 6);
        t.checkIn("Walk", TODAY); t.checkIn("Walk", TODAY.minusDays(1));
        t.checkIn("Code", TODAY);
        check("total check-ins sum across habits", t.totalCheckIns() == 3);
        check("only Walk is on target", t.habitsOnTarget(TODAY) == 1);
        check("check-in to unknown habit throws", throwsIllegal(() -> t.checkIn("Swim", TODAY)));
    }
    private static void listIsSortedByName() {
        HabitTracker t = new HabitTracker();
        t.add("walk", 5); t.add("Code", 6); t.add("Read", 4);
        check("list sorted case-insensitively",
                t.list().get(0).name().equals("Code") && t.list().get(2).name().equals("walk"));
    }
}
