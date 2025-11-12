namespace Yopick.Core.Entities;

public class Notice
{
    public int Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Author { get; init; } = string.Empty;
    public string? Content { get; init; }
    public byte PinLevel { get; init; }
    public bool IsPosted { get; init; }
    public DateTime? PostedAt { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
    public int ViewCount { get; init; }
    public bool IsModified { get; init; }
}