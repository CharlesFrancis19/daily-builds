namespace StockChecker;

public sealed class Inventory
{
    private readonly List<StockItem> _items = new();

    public IReadOnlyList<StockItem> Items => _items;

    public StockItem Add(string name, int quantity, int reorderLevel, decimal unitPrice)
    {
        if (Find(name) is not null)
            throw new InvalidOperationException($"An item named '{name.Trim()}' already exists.");

        var item = new StockItem(name, quantity, reorderLevel, unitPrice);
        _items.Add(item);
        return item;
    }

    public bool Remove(string name) =>
        Find(name) is { } item && _items.Remove(item);

    public StockItem? Find(string name) =>
        _items.FirstOrDefault(i => string.Equals(i.Name, name?.Trim(), StringComparison.OrdinalIgnoreCase));

    public int AdjustStock(string name, int delta)
    {
        var item = Find(name)
            ?? throw new KeyNotFoundException($"No item named '{name}' was found.");

        var next = item.Quantity + delta;
        if (next < 0)
            throw new InvalidOperationException(
                $"Adjusting '{item.Name}' by {delta} would take stock below zero.");

        item.Quantity = next;
        return item.Quantity;
    }

    public IReadOnlyList<StockItem> Search(string term)
    {
        if (string.IsNullOrWhiteSpace(term))
            return _items.ToList();

        return _items
            .Where(i => i.Name.Contains(term.Trim(), StringComparison.OrdinalIgnoreCase))
            .ToList();
    }

    public IReadOnlyList<StockItem> LowStock() =>
        _items.Where(i => i.IsLowStock).OrderBy(i => i.Quantity).ToList();

    public decimal TotalValue() => _items.Sum(i => i.TotalValue);

    public (int ItemCount, int TotalUnits, int LowStockCount, decimal TotalValue) Summary() =>
        (_items.Count, _items.Sum(i => i.Quantity), LowStock().Count, TotalValue());
}
