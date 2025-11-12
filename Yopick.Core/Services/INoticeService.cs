using Yopick.Core.Entities;

namespace Yopick.Core.Services;

public interface INoticeService
{
    Task<Notice> GetSelectAsync(Notice notice);
    Task<IList<Notice>> GetAllAsync();
    Task<IList<Notice>> GetPageAsync(PagingSearch paging);
    Task<int> CreateAsync(Notice notice);
    Task<int> UpdateAsync(Notice notice);
    Task<bool> DeleteAsync(int noticeId);
}
