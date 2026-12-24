package nz.charles.habits;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** Holds habits and answers summary questions about them. */
public final class HabitTracker {
    private final List<Habit> habits = new ArrayList<>();

    public Habit add(String name, int targetPerWeek) {
        if (find(name).isPresent()) {
            throw new IllegalArgumentException("Habit already exists: " + name);
        }
        Habit habit = new Habit(name, targetPerWeek);
        habits.add(habit);
        return habit;
    }

    public Optional<Habit> find(String name) {
        if (name == null) return Optional.empty();
        return habits.stream()
                .filter(h -> h.name().equalsIgnoreCase(name.trim()))
                .findFirst();
    }

    public boolean remove(String name) {
        return find(name).map(h -> habits.remove(h)).orElse(false);
    }

    public boolean checkIn(String name, LocalDate date) {
        Habit habit = find(name).orElseThrow(
                () -> new IllegalArgumentException("Unknown habit: " + name));
        return habit.checkIn(date);
    }

    /** Habits sorted by name, case-insensitive. */
    public List<Habit> list() {
        List<Habit> copy = new ArrayList<>(habits);
        copy.sort(Comparator.comparing(Habit::name, String.CASE_INSENSITIVE_ORDER));
        return copy;
    }

    public int size() { return habits.size(); }

    public int totalCheckIns() {
        return habits.stream().mapToInt(Habit::totalCheckIns).sum();
    }

    /** How many habits met their weekly target in the week ending on {@code date}. */
    public int habitsOnTarget(LocalDate date) {
        return (int) habits.stream().filter(h -> h.metTargetInWeekEnding(date)).count();
    }
}
