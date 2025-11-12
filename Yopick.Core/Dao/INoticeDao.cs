using Yopick.Core.Entities;

namespace Yopick.Core.Dao;

public interface INoticeDao
{
    Task<Notice> Select(Notice notice);
    Task<IList<Notice>> All();
    Task<IList<Notice>> Page(PagingSearch paging);
    Task<int> Create(Notice notice);
    Task<int> Update(Notice notice);
    Task<bool> Delete(int noticeId);
}