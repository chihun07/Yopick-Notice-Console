using Autofac;
using Newtonsoft.Json;
using Xunit.Abstractions;
using Yopick.Core.Dao;
using Yopick.Core.Entities;

namespace Yopick.Tests.Dao;

public class NoticeDaoTests
{
    private readonly ITestOutputHelper output;
    private readonly INoticeDao _NoticeDao;
    public NoticeDaoTests(ITestOutputHelper output)
    {
        this.output = output;
        TestHelper.InitTest();
        _NoticeDao = TestHelper.Container!.Resolve<INoticeDao>();
    }

    [Fact]
    public async Task GetAllTest()
    {
        try
        {
            var result = await _NoticeDao.All();
            output.WriteLine($"GetAll: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetAllTest - error");
        }
    }
    [Fact]
    public async Task GetSelectTest()
    {
        try
        {
            var notice = new Notice
            {
                Id = 62
            };

            var result = await _NoticeDao.Select(notice);
            output.WriteLine($"GetSelect: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetSelectTest - error");
        }
    }

    [Fact]
    public async Task GetPageTest()
    {
        try
        {
            var paging = new PagingSearch
            {
                No = 0,
                Size = 10
            };

            var result = await _NoticeDao.Page(paging);
            output.WriteLine($"GetPage: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetPageTest - error");
        }
    }

    [Fact]
    public async Task GetCreateTest()
    {
        try
        {
            var notice = new Notice
            {
                Title = "Test Notice",
                Author = "chihun",
                Content = "This is a test notice.",
                PinLevel = 0,
                IsPosted = true,
                PostedAt = DateTime.UtcNow
            };
            var result = await _NoticeDao.Create(notice);
            output.WriteLine($"GetCreate: {JsonConvert.SerializeObject(result)} 공지생성 noticeId={result}");
            Assert.True(result > 0, "생성된 ID가 없습니다.");
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetCreateTest - error");
        }
    }

    [Fact]
    public async Task GetUpdateTest()
    {
        try
        {
            var notice = new Notice
            {
                Id = 62,
                Title = "Test Notice(수정됨)",
                Author = "chihun",
                Content = "This is a test notice.",
                PinLevel = 0,
                IsPosted = true,
                PostedAt = DateTime.UtcNow
            };
            var result = await _NoticeDao.Update(notice);
            output.WriteLine($"GetUpdate: {JsonConvert.SerializeObject(result)} 공지수정 noticeId={notice.Id}");
            Assert.True(result > 0, "공지 수정 실패");
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetUpdateTest - error");
        }
    }
    
    [Fact]
    public async Task GetDeleteTest()
    {
        try
        {
            var noticeId = 62;

            var result = await _NoticeDao.Delete(noticeId);
            output.WriteLine($"GetDelete: {JsonConvert.SerializeObject(result)} 공지삭제 noticeId={noticeId}");
            Assert.True(result, "공지 삭제 실패");
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetDeleteTest - error");
        }
    }
}