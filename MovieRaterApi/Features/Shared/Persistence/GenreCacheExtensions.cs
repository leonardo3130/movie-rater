using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Infrastructure.Tmdb.Dtos.Responses;

namespace MovieRaterApi.Features.Shared.Persistence;

public static class GenreCacheExtensions
{
    /// <summary>
    /// Returns the ids of the given genres, saving the ones not cached yet. Each new genre is
    /// saved on its own: movies cached at the same time share genres, and inserting several in
    /// one transaction could deadlock. Call it before tracking other changes.
    /// </summary>
    public static async Task<List<Guid>> GetOrAddGenreIdsAsync(
        this ApplicationDbContext db,
        IReadOnlyCollection<TmdbGenre> genres,
        ILogger logger,
        CancellationToken ct
    )
    {
        var tmdbIds = genres.Select(g => g.Id).ToList();
        var ids = await db
            .Genres.Where(g => tmdbIds.Contains(g.TmdbId))
            .ToDictionaryAsync(g => g.TmdbId, g => g.Id, ct);

        foreach (var tmdbGenre in genres.Where(g => !ids.ContainsKey(g.Id)).DistinctBy(g => g.Id))
        {
            await db.RetryOnConcurrentInsertAsync(
                async () =>
                {
                    var genre = await db.Genres.FirstOrDefaultAsync(
                        g => g.TmdbId == tmdbGenre.Id,
                        ct
                    );
                    if (genre is null)
                    {
                        genre = new Genre
                        {
                            Id = Guid.NewGuid(),
                            TmdbId = tmdbGenre.Id,
                            Name = tmdbGenre.Name,
                        };
                        db.Genres.Add(genre);
                        await db.SaveChangesAsync(ct);
                    }

                    ids[tmdbGenre.Id] = genre.Id;
                },
                logger
            );
        }

        return [.. ids.Values];
    }
}
