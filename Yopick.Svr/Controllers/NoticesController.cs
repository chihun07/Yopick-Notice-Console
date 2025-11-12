using Microsoft.AspNetCore.Mvc;
using Yopick.Core.Entities;
using Yopick.Core.Services;

namespace Yopick.Svr.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NoticesController : ControllerBase
    {
        private readonly INoticeService _noticeService;

        public NoticesController(INoticeService noticeService)
        {
            _noticeService = noticeService;
        }

        [HttpGet]
        public async Task<IActionResult> Notice()
        {
            var notices = await _noticeService.GetAllAsync();
            return Ok(notices);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var notice = await _noticeService.GetSelectAsync(new Notice { Id = id });
            if (notice.Id == 0) return NotFound();
            return Ok(notice);
        }

        [HttpGet("page")]
        public async Task<IActionResult> GetPage([FromQuery] PagingSearch paging)
        {
            var notices = await _noticeService.GetPageAsync(paging);
            return Ok(new
            {
                paging.No,
                paging.Size,
                paging.Total,
                HasMore = (paging.No + 1) * paging.Size < paging.Total,
                paging.StartDate,
                paging.EndDate,
                paging.SearchType,
                paging.SearchText,
                Data = notices
            });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Notice notice)
        {
            var id = await _noticeService.CreateAsync(notice);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateNotice(int id, [FromBody] Notice notice)
        {
            var updated = await _noticeService.UpdateAsync(notice);
            if (updated == 0) return NotFound();
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteNotice(int id)
        {
            var deleted = await _noticeService.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
