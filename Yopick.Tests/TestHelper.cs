using Autofac;
using Autofac.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection;
using Yopick.Core.Dao;
using Yopick.Core.Dao.Implementations;
using Yopick.Core.Services;
using Yopick.Core.Services.Implementations;

namespace Yopick.Tests;

public class TestHelper
{
	public static IContainer? Container { get; private set; }

	public static void InitTest()
	{
		var services = new ServiceCollection();

		services.AddLogging();
		services.AddAutofac();

		var builder = new ContainerBuilder();
		builder.Populate(services);


		builder.RegisterType<NoticeDao>().As<INoticeDao>().SingleInstance();
		builder.RegisterType<NoticeService>().As<INoticeService>().SingleInstance();

		Container = builder.Build();

	}
}
