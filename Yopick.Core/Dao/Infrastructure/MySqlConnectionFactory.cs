using System.Data;
using MySqlConnector;

namespace Yopick.Core.Dao.Infrastructure;

public static class MySqlConnectionFactory
{
    public static IDbConnection CreateOpenConnection()
    {
        var connectionString = "Server=localhost;Port=3306;Database=yopick_test;Uid=notice;PWD=noticepw;SslMode=None;";
        var connection = new MySqlConnection(connectionString);
        connection.Open();
        return connection;
    }
}
