using StockChecker;

var inventory = new Inventory();
inventory.Add("M6 bolts (box)", 42, 10, 8.50m);
inventory.Add("Cable ties (pack)", 6, 10, 3.20m);
inventory.Add("Heat-shrink tubing", 18, 5, 5.75m);
inventory.Add("AA batteries (4-pack)", 3, 8, 6.99m);
inventory.Add("Isopropyl wipes", 25, 10, 4.40m);

string command = args.Length > 0 ? args[0].ToLowerInvariant() : "list";

try
{
    switch (command)
    {
        case "list":
            PrintItems(inventory.Items);
            break;

        case "low":
            var low = inventory.LowStock();
            Console.WriteLine(low.Count == 0 ? "Nothing is at or below its reorder level." : "Low stock:");
            PrintItems(low);
            break;

        case "search":
            RequireArgs(args, 2, "Usage: search <term>");
            PrintItems(inventory.Search(args[1]));
            break;

        case "add":
            RequireArgs(args, 5, "Usage: add <name> <quantity> <reorderLevel> <unitPrice>");
            var added = inventory.Add(args[1], int.Parse(args[2]), int.Parse(args[3]), decimal.Parse(args[4]));
            Console.WriteLine($"Added: {added.Name} x{added.Quantity}");
            PrintItems(inventory.Items);
            break;

        case "adjust":
            RequireArgs(args, 3, "Usage: adjust <name> <delta>");
            var qty = inventory.AdjustStock(args[1], int.Parse(args[2]));
            Console.WriteLine($"{args[1]} now has {qty} in stock.");
            break;

        case "summary":
            var s = inventory.Summary();
            Console.WriteLine($"Items: {s.ItemCount}, Units: {s.TotalUnits}, " +
                              $"Low stock: {s.LowStockCount}, Total value: {s.TotalValue:C}");
            break;

        default:
            Console.WriteLine($"Unknown command '{command}'. Use: list, low, search, add, adjust, summary.");
            return 1;
    }
}
catch (Exception ex) when (ex is InvalidOperationException or KeyNotFoundException
                               or ArgumentException or FormatException)
{
    Console.Error.WriteLine($"Error: {ex.Message}");
    return 1;
}

return 0;

static void RequireArgs(string[] args, int count, string usage)
{
    if (args.Length < count)
        throw new ArgumentException(usage);
}

static void PrintItems(IEnumerable<StockItem> items)
{
    foreach (var item in items)
    {
        var flag = item.IsLowStock ? "  <-- LOW" : "";
        Console.WriteLine($"{item.Name,-24} qty {item.Quantity,3}  reorder at {item.ReorderLevel,2}  " +
                          $"{item.UnitPrice:C} each  total {item.TotalValue:C}{flag}");
    }
}
