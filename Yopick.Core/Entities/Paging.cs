namespace Yopick.Core.Entities;
public class Paging
{
    public int No { get; set; }
    public int Size { get; set; }
    public int Total { get; set; }
    public bool HasMore { get; set; }
}

public class PagingSearch : Paging
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? SearchType { get; set; }
    public string? SearchText { get; set; }
}

public sealed class PagingSearch<T> : PagingSearch
{
    public T? Data { get; set; }
}