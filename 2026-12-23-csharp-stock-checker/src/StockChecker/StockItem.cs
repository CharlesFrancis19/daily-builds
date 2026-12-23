namespace StockChecker;

public sealed class StockItem
{
    public StockItem(string name, int quantity, int reorderLevel, decimal unitPrice)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Item name must not be empty.", nameof(name));
        if (quantity < 0)
            throw new ArgumentOutOfRangeException(nameof(quantity), "Quantity must not be negative.");
        if (reorderLevel < 0)
            throw new ArgumentOutOfRangeException(nameof(reorderLevel), "Reorder level must not be negative.");
        if (unitPrice < 0)
            throw new ArgumentOutOfRangeException(nameof(unitPrice), "Unit price must not be negative.");

        Name = name.Trim();
        Quantity = quantity;
        ReorderLevel = reorderLevel;
        UnitPrice = unitPrice;
    }

    public string Name { get; }
    public int Quantity { get; internal set; }
    public int ReorderLevel { get; }
    public decimal UnitPrice { get; }

    public bool IsLowStock => Quantity <= ReorderLevel;
    public decimal TotalValue => Quantity * UnitPrice;
}
