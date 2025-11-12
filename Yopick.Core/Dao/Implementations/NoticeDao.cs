using System.Data;
using Dapper;
using Microsoft.Extensions.Logging;
using Yopick.Core.Dao.Infrastructure;
using Yopick.Core.Entities;

namespace Yopick.Core.Dao.Implementations;

public sealed class NoticeDao : INoticeDao
{
    private readonly ILogger<NoticeDao> _logger;

    public NoticeDao(ILogger<NoticeDao> logger)
    {
        _logger = logger;
    }

    public async Task<Notice> Select(Notice notice)
    {
        Notice result = new Notice();
        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {
                const string sqlQuery = @"
                SELECT
                    id AS Id,
                    title AS Title,
                    author AS Author,
                    content AS Content,
                    pin_level AS PinLevel,
                    is_posted AS IsPosted,
                    posted_at AS PostedAt,
                    created_at AS CreatedAt,
                    updated_at AS UpdatedAt,
                    view_count AS ViewCount,
                    is_modified AS IsModified
                FROM notices
                WHERE id = @id
                AND is_posted = 1
                ";

                var parameters = new DynamicParameters();
                parameters.Add("id", notice.Id);

                result = (await connection.QueryFirstOrDefaultAsync<Notice>(sqlQuery,
                        parameters,
                        commandType: CommandType.Text)) ?? new Notice();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while selecting notice");
            throw;
        }
        return result;
    }
    public async Task<IList<Notice>> All()
    {
        IList<Notice> result = new List<Notice>();
        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {
                const string sqlQuery = @"
                SELECT
                    id AS Id,
                    title AS Title,
                    author AS Author,
                    content AS Content,
                    pin_level AS PinLevel,
                    is_posted AS IsPosted,
                    posted_at AS PostedAt,
                    created_at AS CreatedAt,
                    updated_at AS UpdatedAt,
                    view_count AS ViewCount,
                    is_modified AS IsModified
                FROM notices
                ORDER BY id DESC; 
                ";

                result = (await connection.QueryAsync<Notice>(sqlQuery, null, commandType: CommandType.Text)).ToList() ?? new List<Notice>();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while retrieving all notices");
            throw;
        }
        return result;
    }

    public async Task<IList<Notice>> Page(PagingSearch paging)
    {
        IList<Notice> result = new List<Notice>();

        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {

                string sqlWhere = "";
                var parameters = new DynamicParameters();

                if (!string.IsNullOrEmpty(paging.SearchType) &&
                    !string.IsNullOrEmpty(paging.SearchText))
                {
                    if (paging.SearchType == "1")
                    {
                        sqlWhere += " AND title LIKE @SearchText";
                        parameters.Add("SearchText", $"%{paging.SearchText}%");
                    }
                    else if (paging.SearchType == "2")
                    {
                        sqlWhere += " AND content LIKE @SearchText";
                        parameters.Add("SearchText", $"%{paging.SearchText}%");
                    }
                    else if (paging.SearchType == "3")
                    {
                        sqlWhere += " AND (title LIKE @SearchText OR content LIKE @SearchText)";
                        parameters.Add("SearchText", $"%{paging.SearchText}%");
                    }
                }

                if (paging.StartDate != default(DateTime))
                {
                    sqlWhere += " AND created_at >= @StartDate";
                    parameters.Add("StartDate", paging.StartDate);
                }

                if (paging.EndDate != default(DateTime))
                {
                    sqlWhere += " AND created_at <= @EndDate";
                    parameters.Add("EndDate", paging.EndDate);
                }

                sqlWhere += " AND is_posted = 1";

                if (sqlWhere.Length > 0)
                {
                    // Remove the leading " AND "
                    sqlWhere = " WHERE " + sqlWhere.Substring(4);
                }

                parameters.Add("Limit", paging.Size);
                parameters.Add("Offset", paging.No * paging.Size);

                string sqlTotal = @"
                    SELECT 
                        COUNT(*) AS TotalCount
                    FROM notices 
                " + sqlWhere + @"
                ";

                string sqlQuery = $@"
                    SELECT
                        id AS Id,
                        title AS Title,
                        author AS Author,
                        content AS Content,
                        pin_level AS PinLevel,
                        is_posted AS IsPosted,
                        posted_at AS PostedAt,
                        created_at AS CreatedAt,
                        updated_at AS UpdatedAt,
                        view_count AS ViewCount,
                        is_modified AS IsModified
                    FROM notices
                    {sqlWhere}
                    ORDER BY pin_level DESC, id DESC
                    LIMIT @Limit OFFSET @Offset
                ";

                paging.Total = await connection.QueryFirstOrDefaultAsync<int>(sqlTotal, parameters, commandType: CommandType.Text);

                if (paging.Total > 0)
                {
                    result = (await connection.QueryAsync<Notice>(sqlQuery, parameters, commandType: CommandType.Text)).ToList() ?? new List<Notice>();
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while paginating notices");
            throw;
        }
        return result;
    }

    public async Task<int> Create(Notice notice)
    {
        int newId;
        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {
                const string sql = @"
                    INSERT INTO notices (
                        title,
                        author,
                        content,
                        pin_level,
                        is_posted,
                        posted_at
                    )
                    VALUES (
                        @Title,
                        @Author,
                        @Content,
                        @PinLevel,
                        @IsPosted,
                        @PostedAt
                    );
                    SELECT CAST(LAST_INSERT_ID() AS SIGNED);
                ";

                var parameters = new DynamicParameters(new
                {
                    notice.Title,
                    notice.Author,
                    notice.Content,
                    notice.PinLevel,
                    notice.IsPosted,
                    notice.PostedAt
                });

                newId = await connection.QuerySingleAsync<int>(sql, parameters);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NoticeDao-Create() error {@Notice}", notice);
            throw;
        }
        return newId;
    }

    public async Task<int> Update(Notice notice)
    {
        int result = 0;
        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {

                const string sql = @"
                    UPDATE notices
                    SET title     = @Title,
                        author    = @Author,
                        content   = @Content,
                        pin_level = @PinLevel,
                        is_posted = @IsPosted,
                        posted_at = @PostedAt
                    WHERE id = @Id;
                ";

                var parameters = new DynamicParameters();

                parameters.Add("Id", notice.Id);
                parameters.Add("Title", notice.Title);
                parameters.Add("Author", notice.Author);
                parameters.Add("Content", notice.Content);
                parameters.Add("PinLevel", notice.PinLevel);
                parameters.Add("IsPosted", notice.IsPosted);
                parameters.Add("PostedAt", notice.PostedAt);

                result = await connection.ExecuteAsync(sql, parameters);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while updating notice {@Notice}", notice);
            throw;
        }

        return result;
    }

    public async Task<bool> Delete(int noticeId)
    {
        try
        {
            using (IDbConnection connection = MySqlConnectionFactory.CreateOpenConnection())
            {
                const string sql = @"
                    UPDATE notices
                    SET is_posted = 0,
                        posted_at = NULL
                        WHERE id = @Id
                        AND is_posted = 1;
                ";

                var parameters = new DynamicParameters();
                parameters.Add("Id", noticeId);

                var affected = await connection.ExecuteAsync(sql, parameters);

                if (affected > 0)
                {
                    return true;
                }
            }
            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while unpublishing notice {NoticeId}", noticeId);
            throw;
        }
    }
}
