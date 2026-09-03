using Microsoft.AspNetCore.SignalR;
using TmsApi.Application.Hubs;

namespace TmsApi.Api.Hubs;

public class TmsHubNotifier(
    IHubContext<TmsHub, ITmsHubClient> hubContext)
    : ITmsHubNotifier
{
    public async Task EnrollmentCreated(int enrollmentId)
{
    Console.WriteLine($"🔔 Sending enrollment event: {enrollmentId}");

    await hubContext.Clients.All
        .ReceiveEnrollmentStatusUpdated(
            enrollmentId,
            "Pending");
}

    public Task EnrollmentStatusUpdated(
        int enrollmentId,
        string status)
    {
        return hubContext.Clients.All
            .ReceiveEnrollmentStatusUpdated(
                enrollmentId,
                status);
    }
}