using Autofac;
using Newtonsoft.Json;
using Xunit.Abstractions;
using Yopick.Core.Entities;
using Yopick.Core.Services;

namespace Yopick.Tests.Services;

public class NoticeServiceTests
{
    private readonly ITestOutputHelper output;
    private readonly INoticeService _NoticeService;
    public NoticeServiceTests(ITestOutputHelper output)
    {
        this.output = output;
        TestHelper.InitTest();
        _NoticeService = TestHelper.Container!.Resolve<INoticeService>();
    }

    [Fact]
    public async Task GetAllTest()
    {
        try
        {
            var result = await _NoticeService.GetAllAsync();
            output.WriteLine($"GetAll: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
            Assert.True(result.Count > 0, "공지 없음");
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
                Id = 61
            };

            var result = await _NoticeService.GetSelectAsync(notice);
            output.WriteLine($"GetSelect: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
            Assert.Equal(notice.Id, result.Id);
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

            var result = await _NoticeService.GetPageAsync(paging);
            output.WriteLine($"GetPage: {JsonConvert.SerializeObject(result, Formatting.Indented)}");
            Assert.NotNull(result);
            Assert.True(result.Count > 0, "공지 없음");
        }
        catch (Exception ex)
        {
            output.WriteLine($"Error: {ex.Message}");
            Assert.Fail("GetPageTest - error");
        }
    }
    [Fact]
    public async Task CreateAsyncTest()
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

        var result = await _NoticeService.CreateAsync(notice);
        output.WriteLine($"CreateAsync: {JsonConvert.SerializeObject(result)} 공지생성 noticeId={result}");
        Assert.True(result > 0, "생성된 ID가 없습니다.");

        var inserted = await _NoticeService.GetSelectAsync(new Notice { Id = result });
        Assert.Equal("Test Notice", inserted.Title);

        // 필요하다면 정리(Delete)도 수행
    }
    [Fact]
    public async Task UpdateAsyncTest()
    {
        var notice = new Notice
        {
            Id = 61, 
            Title = "Test Notice(수정됨)",
            Author = "chihun",
            Content = "This is a test notice.",
            PinLevel = 0,
            IsPosted = true,
            PostedAt = DateTime.UtcNow
        };

        var result = await _NoticeService.UpdateAsync(notice);
        output.WriteLine($"Update: {JsonConvert.SerializeObject(result)} 공지수정 noticeId={notice.Id}");
        Assert.True(result == 0, "유효하지 않은 데이터로 생성된 ID가 있습니다.");
    }

    [Fact]
    public async Task DeleteAsyncTest()
    {
        var noticeId = 61; // 삭제할 공지의 ID

        var result = await _NoticeService.DeleteAsync(noticeId);
        output.WriteLine($"DeleteAsync: {JsonConvert.SerializeObject(result)} 공지삭제 noticeId={noticeId}");
        Assert.True(result, "공지 삭제 실패");
    }
}
