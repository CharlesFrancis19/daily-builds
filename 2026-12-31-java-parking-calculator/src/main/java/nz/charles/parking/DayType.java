package nz.charles.parking;

/** Whether parking falls on a weekday or a weekend day. Rates differ. */
public enum DayType {
    WEEKDAY,
    WEEKEND;

    public static DayType parse(String text) {
        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Day type must not be blank");
        }
        return switch (text.trim().toLowerCase()) {
            case "weekday", "weekdays", "mon", "monday", "tue", "tuesday",
                 "wed", "wednesday", "thu", "thursday", "fri", "friday" -> WEEKDAY;
            case "weekend", "sat", "saturday", "sun", "sunday" -> WEEKEND;
            default -> throw new IllegalArgumentException("Unknown day type: " + text);
        };
    }
}
