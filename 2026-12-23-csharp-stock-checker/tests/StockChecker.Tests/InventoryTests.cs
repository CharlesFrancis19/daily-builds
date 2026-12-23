using StockChecker;

namespace StockChecker.Tests;

public class InventoryTests
{
    private static Inventory Seeded()
    {
        var inventory = new Inventory();
        inventory.Add("M6 bolts (box)", 42, 10, 8.50m);
        inventory.Add("Cable ties (pack)", 6, 10, 3.20m);
        inventory.Add("AA batteries (4-pack)", 3, 8, 6.99m);
        return inventory;
    }

    [Fact]
    public void Add_StoresItemThatCanBeFoundCaseInsensitively()
    {
        var inventory = Seeded();
        Assert.NotNull(inventory.Find("m6 BOLTS (box)"));
        Assert.Equal(3, inventory.Items.Count);
    }

    [Fact]
    public void Add_DuplicateName_Throws()
    {
        var inventory = Seeded();
        Assert.Throws<InvalidOperationException>(() => inventory.Add("Cable ties (pack)", 1, 1, 1m));
    }

    [Fact]
    public void Add_NegativeQuantity_Throws()
    {
        var inventory = new Inventory();
        Assert.Throws<ArgumentOutOfRangeException>(() => inventory.Add("Washers", -1, 0, 1m));
    }

    [Fact]
    public void Remove_ExistingItem_ReturnsTrueAndDropsIt()
    {
        var inventory = Seeded();
        Assert.True(inventory.Remove("Cable ties (pack)"));
        Assert.Null(inventory.Find("Cable ties (pack)"));
        Assert.False(inventory.Remove("Cable ties (pack)"));
    }

    [Fact]
    public void AdjustStock_IncreasesAndDecreasesQuantity()
    {
        var inventory = Seeded();
        Assert.Equal(50, inventory.AdjustStock("M6 bolts (box)", 8));
        Assert.Equal(45, inventory.AdjustStock("M6 bolts (box)", -5));
    }

    [Fact]
    public void AdjustStock_BelowZero_ThrowsAndLeavesQuantityUnchanged()
    {
        var inventory = Seeded();
        Assert.Throws<InvalidOperationException>(() => inventory.AdjustStock("AA batteries (4-pack)", -4));
        Assert.Equal(3, inventory.Find("AA batteries (4-pack)")!.Quantity);
    }

    [Fact]
    public void AdjustStock_UnknownItem_Throws()
    {
        var inventory = Seeded();
        Assert.Throws<KeyNotFoundException>(() => inventory.AdjustStock("Nope", 1));
    }

    [Fact]
    public void LowStock_ReturnsItemsAtOrBelowReorderLevel_LowestFirst()
    {
        var inventory = Seeded();
        var low = inventory.LowStock();
        Assert.Equal(new[] { "AA batteries (4-pack)", "Cable ties (pack)" },
                     low.Select(i => i.Name).ToArray());
    }

    [Fact]
    public void Search_MatchesPartOfNameCaseInsensitively()
    {
        var inventory = Seeded();
        Assert.Single(inventory.Search("batter"));
        Assert.Equal(3, inventory.Search("").Count);
        Assert.Empty(inventory.Search("hammer"));
    }

    [Fact]
    public void Summary_CountsUnitsLowStockAndValue()
    {
        var inventory = Seeded();
        var summary = inventory.Summary();
        Assert.Equal(3, summary.ItemCount);
        Assert.Equal(51, summary.TotalUnits);
        Assert.Equal(2, summary.LowStockCount);
        Assert.Equal(42 * 8.50m + 6 * 3.20m + 3 * 6.99m, summary.TotalValue);
    }
}
