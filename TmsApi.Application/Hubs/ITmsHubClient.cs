namespace TmsApi.Application.Hubs;

public interface ITmsHubClient
{
    Task ReceiveTranscriptReady(int studentId);
    Task ReceiveCourseUpdate(int courseId);
    Task ReceiveGradePosted(int studentId, int courseId, decimal score);

    Task ReceiveEnrollmentStatusUpdated(
        int enrollmentId,
        string status);
}