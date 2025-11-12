using System.Security.Cryptography;
using Microsoft.Extensions.Logging;
using Yopick.Core.Dao;
using Yopick.Core.Entities;

namespace Yopick.Core.Services.Implementations;

public sealed class NoticeService : INoticeService
{
    private readonly INoticeDao _noticeDao;
    private readonly ILogger<NoticeService> _logger;

    public NoticeService(INoticeDao noticeDao, ILogger<NoticeService> logger)
    {
        _noticeDao = noticeDao;
        _logger = logger;
    }

    public async Task<Notice> GetSelectAsync(Notice notice)
    {
        try
        {
            return await _noticeDao.Select(notice);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve notice {@Notice}", notice);
            throw;
        }
    }
    
    public async Task<IList<Notice>> GetAllAsync()
    {
        try
        {
            return await _noticeDao.All();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve all notices");
            throw;
        }
    }

    public async Task<IList<Notice>> GetPageAsync(PagingSearch paging)
    {
        try
        {
            return await _noticeDao.Page(paging);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve notices for {@Paging}", paging);
            throw;
        }
    }
    public async Task<int> CreateAsync(Notice notice)
    {
        try
        {
            return await _noticeDao.Create(notice);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create notice {@Notice}", notice);
            throw;
        }
    }
    public async Task<int> UpdateAsync(Notice notice)
    {
        try
        {
            return await _noticeDao.Update(notice);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to update notice {@Notice}", notice);
            throw;
        }
    }
    public async Task<bool> DeleteAsync(int noticeId)
    {
        try
        {
            return await _noticeDao.Delete(noticeId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete notice with ID {NoticeId}", noticeId);
            throw;
        }
    }

}