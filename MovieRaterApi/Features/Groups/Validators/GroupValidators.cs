using FluentValidation;
using MovieRaterApi.Features.Groups.DTOs;

namespace MovieRaterApi.Features.Groups.Validators;

public class InvitationRequestValidator : AbstractValidator<InvitationRequestDto>
{
    public InvitationRequestValidator()
    {
        RuleFor(x => x.GroupId).NotEmpty();
        RuleFor(x => x.InviteeUsername).NotEmpty().MaximumLength(100);
    }
}

public class CreateGroupRequestValidator : AbstractValidator<CreateGroupRequest>
{
    public CreateGroupRequestValidator()
    {
        RuleFor(x => x.GroupName).NotEmpty().MaximumLength(100);
    }
}

public class TransferOwnershipRequestValidator : AbstractValidator<TransferOwnershipRequestDto>
{
    public TransferOwnershipRequestValidator()
    {
        RuleFor(x => x.UserId).NotEmpty();
    }
}

public class InviteLinkTokenRequestValidator : AbstractValidator<InviteLinkTokenRequestDto>
{
    public InviteLinkTokenRequestValidator()
    {
        RuleFor(x => x.Token).NotEmpty().MaximumLength(100);
    }
}
