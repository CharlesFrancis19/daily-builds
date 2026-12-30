using InvoiceCalculator;

// A seeded demo invoice so every command has something real to show.
// Issue/due dates are fixed so the output is reproducible.
var invoice = new Invoice("Willow Creek Farm", new DateOnly(2026, 12, 20), new DateOnly(2027, 1, 3));
invoice.AddItem(new InvoiceItem("Leak inspection call-out", 1, 120.00m));
invoice.AddItem(new InvoiceItem("Pipe fitting, 25mm", 4, 18.50m));
invoice.AddItem(new InvoiceItem("Labour (hours)", 2.5m, 85.00m));

string Money(decimal value) => $"${value:0.00}";

void Show()
{
    Console.WriteLine($"Invoice for {invoice.Customer}");
    Console.WriteLine($"Issued {invoice.Issued:yyyy-MM-dd}  Due {invoice.Due:yyyy-MM-dd}");
    foreach (var item in invoice.Items)
        Console.WriteLine($"  {item.Description,-28} {item.Quantity,5} x {Money(item.UnitPrice),8} = {Money(item.LineTotal),9}");
    Console.WriteLine($"Subtotal:        {Money(invoice.Subtotal),9}");
    if (invoice.DiscountPercent > 0)
        Console.WriteLine($"Discount {invoice.DiscountPercent:0.#}%:    -{Money(invoice.DiscountAmount),9}");
    Console.WriteLine($"GST ({invoice.GstRate * 100:0.#}%):         {Money(invoice.GstAmount),9}");
    Console.WriteLine($"Total due:       {Money(invoice.Total),9}");
}

var command = args.Length > 0 ? args[0].ToLowerInvariant() : "show";
try
{
    switch (command)
    {
        case "show":
            Show();
            break;
        case "add":
            // add <description> <quantity> <unitPrice>
            invoice.AddItem(new InvoiceItem(args[1], decimal.Parse(args[2]), decimal.Parse(args[3])));
            Show();
            break;
        case "discount":
            invoice.ApplyDiscount(decimal.Parse(args[1]));
            Show();
            break;
        case "status":
            var today = args.Length > 1 ? DateOnly.Parse(args[1]) : DateOnly.FromDateTime(DateTime.Today);
            Console.WriteLine(invoice.IsOverdue(today)
                ? $"OVERDUE by {invoice.DaysOverdue(today)} day(s) as of {today:yyyy-MM-dd}"
                : $"Not overdue as of {today:yyyy-MM-dd} (due {invoice.Due:yyyy-MM-dd})");
            break;
        case "gst-content":
            Console.WriteLine($"GST content of the {Money(invoice.Total)} total: {Money(invoice.GstContentOfTotal)}");
            break;
        default:
            Console.WriteLine("Commands: show | add <description> <qty> <unitPrice> | discount <percent> | status [yyyy-MM-dd] | gst-content");
            break;
    }
}
catch (Exception ex) when (ex is ArgumentException or FormatException or IndexOutOfRangeException)
{
    Console.WriteLine($"Error: {ex.Message}");
    Environment.ExitCode = 1;
}
