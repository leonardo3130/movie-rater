using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using Npgsql;

namespace MovieRaterApi.Features.Shared.Persistence;

public static class ConcurrentInsertExtensions
{
    private const int MaxAttempts = 3;

    /// <summary>
    /// Runs a "find or insert" operation again when a concurrent request inserted the same rows
    /// first, so that the next attempt finds them. Tracked entities are dropped between attempts:
    /// <paramref name="operation"/> must load everything it changes and save by itself.
    /// </summary>
    public static async Task RetryOnConcurrentInsertAsync(
        this ApplicationDbContext db,
        Func<Task> operation,
        ILogger logger
    )
    {
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                await operation();
                return;
            }
            catch (DbUpdateException ex) when (attempt < MaxAttempts && IsConcurrentInsert(ex))
            {
                logger.LogInformation(
                    "A concurrent request saved the same data first, retrying (attempt {Attempt})",
                    attempt
                );
                db.ChangeTracker.Clear();
            }
        }
    }

    private static bool IsConcurrentInsert(DbUpdateException ex) =>
        ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
}
