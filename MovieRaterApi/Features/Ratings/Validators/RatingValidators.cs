using FluentValidation;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;

namespace MovieRaterApi.Features.Ratings.Validators;

public class CreateRatingRequestValidator : AbstractValidator<CreateRatingRequestDto>
{
    public CreateRatingRequestValidator()
    {
        RuleFor(x => x.RatingValue).InclusiveBetween(1, 10);
        RuleFor(x => x.Review).MaximumLength(5000).When(x => x.Review is not null);
    }
}

public class UpdateRatingRequestValidator : AbstractValidator<UpdateRatingRequestDto>
{
    public UpdateRatingRequestValidator()
    {
        RuleFor(x => x.RatingValue).InclusiveBetween(1, 10);
        RuleFor(x => x.Review).MaximumLength(5000).When(x => x.Review is not null);
    }
}

public class UpsertSeriesRatingRequestValidator : AbstractValidator<UpsertSeriesRatingRequestDto>
{
    public UpsertSeriesRatingRequestValidator()
    {
        RuleFor(x => x.RatingValue).InclusiveBetween(1, 10);
        RuleFor(x => x.Review).MaximumLength(5000).When(x => x.Review is not null);
    }
}

public class RatedItemsQueryValidator : AbstractValidator<RatedItemsQueryDto>
{
    private static readonly MediaType[] RatableTypes =
    [
        MediaType.Movie,
        MediaType.TvEpisode,
        MediaType.TvSeries,
    ];

    public RatedItemsQueryValidator()
    {
        RuleFor(x => x.MediaType)
            .Must(type => RatableTypes.Contains(type!.Value))
            .WithMessage("MediaType must be one of: " + string.Join(", ", RatableTypes))
            .When(x => x.MediaType is not null);
        RuleFor(x => x.Sort).IsInEnum();
        RuleFor(x => x.Page).InclusiveBetween(1, 100_000);
        RuleFor(x => x.PageSize).InclusiveBetween(1, 100);
    }
}
