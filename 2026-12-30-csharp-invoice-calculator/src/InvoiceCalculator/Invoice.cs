namespace InvoiceCalculator;

/// <summary>
/// An invoice with line items, a percentage discount, NZ GST (15% by
/// default) and a due date. All money results are rounded to cents using
/// banker's-free, half-up rounding (MidpointRounding.AwayFromZero), which
/// is the usual convention for invoices.
/// </summary>
public sealed class Invoice
{
    private readonly List<InvoiceItem> _items = new();

    public Invoice(string customer, DateOnly issued, DateOnly due, decimal gstRate = 0.15m)
    {
        if (string.IsNullOrWhiteSpace(customer))
            throw new ArgumentException("Customer must not be empty.", nameof(customer));
        if (due < issued)
            throw new ArgumentException("Due date must not be before the issue date.", nameof(due));
        if (gstRate < 0 || gstRate > 1)
            throw new ArgumentOutOfRangeException(nameof(gstRate), "GST rate must be between 0 and 1.");

        Customer = customer.Trim();
        Issued = issued;
        Due = due;
        GstRate = gstRate;
    }

    public string Customer { get; }
    public DateOnly Issued { get; }
    public DateOnly Due { get; }
    public decimal GstRate { get; }
    public decimal DiscountPercent { get; private set; }
    public IReadOnlyList<InvoiceItem> Items => _items;

    public void AddItem(InvoiceItem item) => _items.Add(item ?? throw new ArgumentNullException(nameof(item)));

    public bool RemoveItem(string description) =>
        _items.RemoveAll(i => string.Equals(i.Description, description, StringComparison.OrdinalIgnoreCase)) > 0;

    /// <summary>Sets a whole-invoice discount, 0-100 percent.</summary>
    public void ApplyDiscount(decimal percent)
    {
        if (percent < 0 || percent > 100)
            throw new ArgumentOutOfRangeException(nameof(percent), "Discount must be between 0 and 100 percent.");
        DiscountPercent = percent;
    }

    private static decimal Round(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);

    /// <summary>Sum of line totals, before discount and GST.</summary>
    public decimal Subtotal => Round(_items.Sum(i => i.LineTotal));

    /// <summary>Discount amount taken off the subtotal.</summary>
    public decimal DiscountAmount => Round(Subtotal * DiscountPercent / 100m);

    /// <summary>Amount GST is charged on: subtotal minus discount.</summary>
    public decimal TaxableAmount => Subtotal - DiscountAmount;

    /// <summary>GST charged on the taxable amount.</summary>
    public decimal GstAmount => Round(TaxableAmount * GstRate);

    /// <summary>Final amount payable, GST included.</summary>
    public decimal Total => TaxableAmount + GstAmount;

    /// <summary>True when the due date has passed relative to <paramref name="today"/>.</summary>
    public bool IsOverdue(DateOnly today) => today > Due;

    /// <summary>Whole days between the due date and today; 0 when not overdue.</summary>
    public int DaysOverdue(DateOnly today) => IsOverdue(today) ? today.DayNumber - Due.DayNumber : 0;

    /// <summary>The GST-exclusive portion of the GST-inclusive total (total * 3/23 at 15%).</summary>
    public decimal GstContentOfTotal => GstRate == 0 ? 0 : Round(Total * GstRate / (1 + GstRate));
}
