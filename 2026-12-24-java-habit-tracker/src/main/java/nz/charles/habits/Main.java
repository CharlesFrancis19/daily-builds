package nz.charles.habits;

import java.time.LocalDate;

/** Small CLI over a seeded HabitTracker. Dates use today so output is stable to check. */
public final class Main {
    public static void main(String[] args) {
        HabitTracker tracker = seed();
        LocalDate today = LocalDate.now();
        String command = args.length == 0 ? "list" : args[0].toLowerCase();
        try {
            switch (command) {
                case "list" -> {
                    for (Habit h : tracker.list()) {
                        System.out.printf("%s - target %d/week, %d check-ins, streak %d%n",
                                h.name(), h.targetPerWeek(), h.totalCheckIns(), h.streakEndingAt(today));
                    }
                }
                case "summary" -> System.out.printf("%d habits, %d total check-ins, %d on target this week%n",
                        tracker.size(), tracker.totalCheckIns(), tracker.habitsOnTarget(today));
                case "streak" -> {
                    requireArgs(args, 2, "streak <name>");
                    Habit h = tracker.find(args[1]).orElseThrow(
                            () -> new IllegalArgumentException("Unknown habit: " + args[1]));
                    System.out.printf("%s streak: %d day(s)%n", h.name(), h.streakEndingAt(today));
                }
                case "ontarget" -> tracker.list().stream()
                        .filter(h -> h.metTargetInWeekEnding(today))
                        .forEach(h -> System.out.println(h.name()));
                default -> System.out.println("Commands: list | summary | streak <name> | ontarget");
            }
        } catch (IllegalArgumentException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }

    private static void requireArgs(String[] args, int count, String usage) {
        if (args.length < count) throw new IllegalArgumentException("Usage: " + usage);
    }

    static HabitTracker seed() {
        HabitTracker tracker = new HabitTracker();
        LocalDate today = LocalDate.now();
        tracker.add("Morning walk", 5);
        tracker.add("Code practice", 6);
        tracker.add("Read 20 minutes", 4);
        for (int i = 0; i < 3; i++) tracker.checkIn("Morning walk", today.minusDays(i));
        for (int i = 0; i < 5; i++) tracker.checkIn("Code practice", today.minusDays(i));
        tracker.checkIn("Read 20 minutes", today.minusDays(1));
        tracker.checkIn("Read 20 minutes", today.minusDays(3));
        return tracker;
    }
}
