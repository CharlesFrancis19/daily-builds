package nz.charles.habits;

import java.time.LocalDate;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** A single habit with a weekly target and the days it was completed. */
public final class Habit {
    private final String name;
    private final int targetPerWeek;
    private final Set<LocalDate> completions = new HashSet<>();

    public Habit(String name, int targetPerWeek) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Habit name must not be blank");
        }
        if (targetPerWeek < 1 || targetPerWeek > 7) {
            throw new IllegalArgumentException("Target per week must be between 1 and 7");
        }
        this.name = name.trim();
        this.targetPerWeek = targetPerWeek;
    }

    public String name() { return name; }
    public int targetPerWeek() { return targetPerWeek; }
    public Set<LocalDate> completions() { return Collections.unmodifiableSet(completions); }
    public int totalCheckIns() { return completions.size(); }

    /** Records a completion; returns false if that day was already recorded. */
    public boolean checkIn(LocalDate date) {
        if (date == null) throw new IllegalArgumentException("Date must not be null");
        return completions.add(date);
    }

    public boolean isDoneOn(LocalDate date) { return completions.contains(date); }

    /** Consecutive completed days ending on (and including) {@code endDate}. */
    public int streakEndingAt(LocalDate endDate) {
        int streak = 0;
        LocalDate day = endDate;
        while (completions.contains(day)) {
            streak++;
            day = day.minusDays(1);
        }
        return streak;
    }

    /** Completions in the 7 days ending on {@code endDate} (inclusive). */
    public int completionsInWeekEnding(LocalDate endDate) {
        int count = 0;
        for (int i = 0; i < 7; i++) {
            if (completions.contains(endDate.minusDays(i))) count++;
        }
        return count;
    }

    public boolean metTargetInWeekEnding(LocalDate endDate) {
        return completionsInWeekEnding(endDate) >= targetPerWeek;
    }
}
