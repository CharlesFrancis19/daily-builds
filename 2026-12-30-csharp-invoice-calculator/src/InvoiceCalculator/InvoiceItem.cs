namespace InvoiceCalculator;

/// <summary>One line on an invoice: a description, a quantity and a unit price.</summary>
public sealed class InvoiceItem
{
    public InvoiceItem(string description, decimal quantity, decimal unitPrice)
    {
        if (string.IsNullOrWhiteSpace(description))
            throw new ArgumentException("Description must not be empty.", nameof(description));
        if (quantity <= 0)
            throw new ArgumentOutOfRangeException(nameof(quantity), "Quantity must be positive.");
        if (unitPrice < 0)
            throw new ArgumentOutOfRangeException(nameof(unitPrice), "Unit price must not be negative.");

        Description = description.Trim();
        Quantity = quantity;
        UnitPrice = unitPrice;
    }

    public string Description { get; }
    public decimal Quantity { get; }
    public decimal UnitPrice { get; }

    /// <summary>Line total before discount, tax or rounding to cents.</summary>
    public decimal LineTotal => Quantity * UnitPrice;
}
