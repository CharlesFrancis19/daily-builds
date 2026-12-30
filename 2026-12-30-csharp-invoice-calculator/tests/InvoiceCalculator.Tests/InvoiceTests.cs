namespace InvoiceCalculator.Tests;

public class InvoiceTests
{
    private static Invoice Sample()
    {
        var invoice = new Invoice("Willow Creek Farm", new DateOnly(2026, 12, 20), new DateOnly(2027, 1, 3));
        invoice.AddItem(new InvoiceItem("Call-out", 1, 120.00m));
        invoice.AddItem(new InvoiceItem("Pipe fitting", 4, 18.50m));
        invoice.AddItem(new InvoiceItem("Labour", 2.5m, 85.00m));
        return invoice;
    }

    [Fact]
    public void LineTotal_MultipliesQuantityByUnitPrice()
    {
        Assert.Equal(74.00m, new InvoiceItem("Pipe fitting", 4, 18.50m).LineTotal);
        Assert.Equal(212.50m, new InvoiceItem("Labour", 2.5m, 85.00m).LineTotal);
    }

    [Fact]
    public void Subtotal_SumsLineTotals()
    {
        Assert.Equal(406.50m, Sample().Subtotal);
    }

    [Fact]
    public void Gst_Is15PercentOfTaxableAmount()
    {
        var invoice = Sample();
        Assert.Equal(60.98m, invoice.GstAmount); // 406.50 * 0.15 = 60.975 -> 60.98
        Assert.Equal(467.48m, invoice.Total);
    }

    [Fact]
    public void Discount_ReducesTaxableAmountBeforeGst()
    {
        var invoice = Sample();
        invoice.ApplyDiscount(10);
        Assert.Equal(40.65m, invoice.DiscountAmount);
        Assert.Equal(365.85m, invoice.TaxableAmount);
        Assert.Equal(54.88m, invoice.GstAmount); // 365.85 * 0.15 = 54.8775 -> 54.88
        Assert.Equal(420.73m, invoice.Total);
    }

    [Fact]
    public void FullDiscount_LeavesNothingToPay()
    {
        var invoice = Sample();
        invoice.ApplyDiscount(100);
        Assert.Equal(0m, invoice.TaxableAmount);
        Assert.Equal(0m, invoice.GstAmount);
        Assert.Equal(0m, invoice.Total);
    }

    [Fact]
    public void EmptyInvoice_TotalsZero()
    {
        var invoice = new Invoice("Nobody", new DateOnly(2026, 12, 20), new DateOnly(2027, 1, 3));
        Assert.Equal(0m, invoice.Subtotal);
        Assert.Equal(0m, invoice.Total);
    }

    [Fact]
    public void GstContentOfTotal_RecoversGstFromInclusiveTotal()
    {
        // At 15%, GST content of a GST-inclusive amount is total * 3/23.
        var invoice = Sample();
        Assert.Equal(invoice.GstAmount, invoice.GstContentOfTotal);
    }

    [Fact]
    public void ZeroGstRate_ChargesNoGst()
    {
        var invoice = new Invoice("Export job", new DateOnly(2026, 12, 20), new DateOnly(2027, 1, 3), gstRate: 0m);
        invoice.AddItem(new InvoiceItem("Work", 1, 100m));
        Assert.Equal(0m, invoice.GstAmount);
        Assert.Equal(100m, invoice.Total);
        Assert.Equal(0m, invoice.GstContentOfTotal);
    }

    [Fact]
    public void RemoveItem_RemovesByDescriptionCaseInsensitively()
    {
        var invoice = Sample();
        Assert.True(invoice.RemoveItem("pipe fitting"));
        Assert.Equal(332.50m, invoice.Subtotal);
        Assert.False(invoice.RemoveItem("not there"));
    }

    [Fact]
    public void Overdue_OnlyAfterDueDate()
    {
        var invoice = Sample();
        Assert.False(invoice.IsOverdue(new DateOnly(2027, 1, 3)));
        Assert.True(invoice.IsOverdue(new DateOnly(2027, 1, 4)));
        Assert.Equal(7, invoice.DaysOverdue(new DateOnly(2027, 1, 10)));
        Assert.Equal(0, invoice.DaysOverdue(new DateOnly(2026, 12, 25)));
    }

    [Fact]
    public void Item_RejectsInvalidValues()
    {
        Assert.Throws<ArgumentException>(() => new InvoiceItem(" ", 1, 10m));
        Assert.Throws<ArgumentOutOfRangeException>(() => new InvoiceItem("x", 0, 10m));
        Assert.Throws<ArgumentOutOfRangeException>(() => new InvoiceItem("x", 1, -1m));
    }

    [Fact]
    public void Invoice_RejectsDueBeforeIssuedAndBadDiscount()
    {
        Assert.Throws<ArgumentException>(() =>
            new Invoice("x", new DateOnly(2027, 1, 3), new DateOnly(2026, 12, 20)));
        Assert.Throws<ArgumentOutOfRangeException>(() => Sample().ApplyDiscount(101));
        Assert.Throws<ArgumentOutOfRangeException>(() => Sample().ApplyDiscount(-5));
    }

    [Fact]
    public void Money_RoundsHalfAwayFromZero()
    {
        var invoice = new Invoice("Rounding", new DateOnly(2026, 12, 20), new DateOnly(2027, 1, 3));
        invoice.AddItem(new InvoiceItem("Odd price", 3, 3.335m)); // 10.005 -> 10.01
        Assert.Equal(10.01m, invoice.Subtotal);
    }
}
