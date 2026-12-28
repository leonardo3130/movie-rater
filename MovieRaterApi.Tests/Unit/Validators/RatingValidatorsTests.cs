using FluentValidation.TestHelper;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Validators;

namespace MovieRaterApi.Tests.Unit.Validators;

public class CreateRatingRequestValidatorTests
{
    private readonly CreateRatingRequestValidator _sut = new();

    [Fact]
    public void ShouldHaveError_WhenRatingValueIsBelow1()
    {
        var result = _sut.TestValidate(
            new CreateRatingRequestDto { RatingValue = 0, Review = "ok" }
        );

        result.ShouldHaveValidationErrorFor(x => x.RatingValue);
    }

    [Fact]
    public void ShouldHaveError_WhenRatingValueIsAbove10()
    {
        var result = _sut.TestValidate(
            new CreateRatingRequestDto { RatingValue = 11, Review = "ok" }
        );

        result.ShouldHaveValidationErrorFor(x => x.RatingValue);
    }

    [Fact]
    public void ShouldHaveError_WhenReviewExceedsMaxLength()
    {
        var result = _sut.TestValidate(
            new CreateRatingRequestDto { RatingValue = 5, Review = new string('x', 5001) }
        );

        result.ShouldHaveValidationErrorFor(x => x.Review);
    }

    [Fact]
    public void ShouldNotHaveError_WhenValid()
    {
        var result = _sut.TestValidate(
            new CreateRatingRequestDto { RatingValue = 8, Review = "Great movie!" }
        );

        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void ShouldNotHaveError_WhenReviewIsNull()
    {
        var result = _sut.TestValidate(
            new CreateRatingRequestDto { RatingValue = 5, Review = null }
        );

        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class UpdateRatingRequestValidatorTests
{
    private readonly UpdateRatingRequestValidator _sut = new();

    [Fact]
    public void ShouldHaveError_WhenRatingValueIsBelow1()
    {
        var result = _sut.TestValidate(new UpdateRatingRequestDto { RatingValue = 0 });

        result.ShouldHaveValidationErrorFor(x => x.RatingValue);
    }

    [Fact]
    public void ShouldHaveError_WhenRatingValueIsAbove10()
    {
        var result = _sut.TestValidate(new UpdateRatingRequestDto { RatingValue = 11 });

        result.ShouldHaveValidationErrorFor(x => x.RatingValue);
    }

    [Fact]
    public void ShouldNotHaveError_WhenValid()
    {
        var result = _sut.TestValidate(
            new UpdateRatingRequestDto { RatingValue = 7, Review = "Updated review" }
        );

        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class UpsertSeriesRatingRequestValidatorTests
{
    private readonly UpsertSeriesRatingRequestValidator _sut = new();

    [Theory]
    [InlineData(0)]
    [InlineData(0.5)]
    [InlineData(10.5)]
    [InlineData(11)]
    [InlineData(7.25)]
    [InlineData(7.9)]
    public void ShouldHaveError_WhenRatingValueIsOutOfRangeOrNotAHalfPoint(double value)
    {
        var result = _sut.TestValidate(new UpsertSeriesRatingRequestDto { RatingValue = value });

        result.ShouldHaveValidationErrorFor(x => x.RatingValue);
    }

    [Fact]
    public void ShouldHaveError_WhenReviewExceedsMaxLength()
    {
        var result = _sut.TestValidate(
            new UpsertSeriesRatingRequestDto { RatingValue = 5, Review = new string('x', 5001) }
        );

        result.ShouldHaveValidationErrorFor(x => x.Review);
    }

    [Theory]
    [InlineData(1, null)]
    [InlineData(7.5, null)]
    [InlineData(10, "Loved it")]
    public void ShouldNotHaveError_WhenValid(double value, string? review)
    {
        var result = _sut.TestValidate(
            new UpsertSeriesRatingRequestDto { RatingValue = value, Review = review }
        );

        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class RatedItemsQueryValidatorTests
{
    private readonly RatedItemsQueryValidator _sut = new();

    [Fact]
    public void ShouldNotHaveError_ForDefaults()
    {
        _sut.TestValidate(new RatedItemsQueryDto()).ShouldNotHaveAnyValidationErrors();
    }

    [Theory]
    [InlineData(MediaType.TvSeason)]
    [InlineData((MediaType)99)]
    public void ShouldHaveError_WhenMediaTypeCannotBeRated(MediaType type)
    {
        _sut.TestValidate(new RatedItemsQueryDto { MediaType = type })
            .ShouldHaveValidationErrorFor(x => x.MediaType);
    }

    [Fact]
    public void ShouldHaveErrors_WhenSortOrPagingIsOutOfRange()
    {
        var result = _sut.TestValidate(
            new RatedItemsQueryDto
            {
                Sort = (RatedItemSort)99,
                Page = 0,
                PageSize = 101,
            }
        );

        result.ShouldHaveValidationErrorFor(x => x.Sort);
        result.ShouldHaveValidationErrorFor(x => x.Page);
        result.ShouldHaveValidationErrorFor(x => x.PageSize);
    }
}
