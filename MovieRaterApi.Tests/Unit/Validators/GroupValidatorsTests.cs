using FluentValidation.TestHelper;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Validators;

namespace MovieRaterApi.Tests.Unit.Validators;

public class InvitationRequestValidatorTests
{
    private readonly InvitationRequestValidator _sut = new();

    [Fact]
    public void ShouldHaveError_WhenUsernameIsEmpty()
    {
        var result = _sut.TestValidate(new InvitationRequestDto { InviteeUsername = "" });

        result.ShouldHaveValidationErrorFor(x => x.InviteeUsername);
    }

    [Fact]
    public void ShouldHaveError_WhenUsernameIsTooLong()
    {
        var result = _sut.TestValidate(
            new InvitationRequestDto
            {
                InviteeUsername = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            }
        );

        result.ShouldHaveValidationErrorFor(x => x.InviteeUsername);
    }

    [Fact]
    public void ShouldHaveError_WhenGroupIdIsEmpty()
    {
        var result = _sut.TestValidate(
            new InvitationRequestDto { InviteeUsername = "partner", GroupId = Guid.Empty }
        );

        result.ShouldHaveValidationErrorFor(x => x.GroupId);
    }

    [Fact]
    public void ShouldNotHaveError_WhenValid()
    {
        var result = _sut.TestValidate(
            new InvitationRequestDto { InviteeUsername = "partner", GroupId = Guid.NewGuid() }
        );

        result.ShouldNotHaveAnyValidationErrors();
    }
}

public class CreateGroupRequestValidatorTests
{
    private readonly CreateGroupRequestValidator _sut = new();

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void ShouldHaveError_WhenNameIsBlank(string name)
    {
        _sut.TestValidate(new CreateGroupRequest { GroupName = name })
            .ShouldHaveValidationErrorFor(x => x.GroupName);
    }

    [Fact]
    public void ShouldHaveError_WhenNameIsTooLong()
    {
        _sut.TestValidate(new CreateGroupRequest { GroupName = new string('a', 101) })
            .ShouldHaveValidationErrorFor(x => x.GroupName);
    }

    [Fact]
    public void ShouldNotHaveError_WhenNameIsShort()
    {
        _sut.TestValidate(new CreateGroupRequest { GroupName = "Noi" })
            .ShouldNotHaveAnyValidationErrors();
    }
}

public class GroupRequestValidatorsTests
{
    [Fact]
    public void TransferOwnership_ShouldHaveError_WhenUserIdIsEmpty()
    {
        new TransferOwnershipRequestValidator()
            .TestValidate(new TransferOwnershipRequestDto())
            .ShouldHaveValidationErrorFor(x => x.UserId);
    }

    [Fact]
    public void InviteLinkToken_ShouldHaveError_WhenTokenIsEmptyOrTooLong()
    {
        var sut = new InviteLinkTokenRequestValidator();

        sut.TestValidate(new InviteLinkTokenRequestDto())
            .ShouldHaveValidationErrorFor(x => x.Token);
        sut.TestValidate(new InviteLinkTokenRequestDto { Token = new string('a', 101) })
            .ShouldHaveValidationErrorFor(x => x.Token);
    }
}
