using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MovieRaterApi.Migrations
{
    /// <inheritdoc />
    public partial class AddGroupRolesAndInviteLinks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_UserGroups_GroupId",
                table: "UserGroups");

            migrationBuilder.DropIndex(
                name: "IX_Invitations_InviteTokenHash",
                table: "Invitations");

            migrationBuilder.DropColumn(
                name: "InviteTokenHash",
                table: "Invitations");

            migrationBuilder.AddColumn<string>(
                name: "Role",
                table: "UserGroups",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Member");

            // The new unique index needs each person to be in a group only once.
            migrationBuilder.Sql(
                """
                DELETE FROM "UserGroups" ug
                USING "UserGroups" other
                WHERE ug."GroupId" = other."GroupId"
                  AND ug."UserId" = other."UserId"
                  AND ug."Id" > other."Id";
                """);

            // Who created a group was never recorded, but everybody else came in through an
            // accepted invitation. The oldest account breaks any tie.
            migrationBuilder.Sql(
                """
                UPDATE "UserGroups" ug
                SET "Role" = 'Owner'
                FROM (
                    SELECT DISTINCT ON (m."GroupId") m."Id"
                    FROM "UserGroups" m
                    JOIN "Users" u ON u."Id" = m."UserId"
                    ORDER BY
                        m."GroupId",
                        EXISTS (
                            SELECT 1
                            FROM "Invitations" i
                            WHERE i."GroupId" = m."GroupId"
                              AND i."AcceptedByUserId" = m."UserId"
                              AND i."Status" = 'Accepted'
                        ),
                        u."CreatedAt",
                        u."Id"
                ) AS owner
                WHERE ug."Id" = owner."Id";
                """);

            migrationBuilder.CreateTable(
                name: "GroupInviteLinks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    GroupId = table.Column<Guid>(type: "uuid", nullable: false),
                    Token = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    CreatedByUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ExpiresAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GroupInviteLinks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_GroupInviteLinks_Groups_GroupId",
                        column: x => x.GroupId,
                        principalTable: "Groups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_GroupInviteLinks_Users_CreatedByUserId",
                        column: x => x.CreatedByUserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserGroups_GroupId_UserId",
                table: "UserGroups",
                columns: new[] { "GroupId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_GroupInviteLinks_CreatedByUserId",
                table: "GroupInviteLinks",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_GroupInviteLinks_GroupId",
                table: "GroupInviteLinks",
                column: "GroupId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_GroupInviteLinks_Token",
                table: "GroupInviteLinks",
                column: "Token",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "GroupInviteLinks");

            migrationBuilder.DropIndex(
                name: "IX_UserGroups_GroupId_UserId",
                table: "UserGroups");

            migrationBuilder.DropColumn(
                name: "Role",
                table: "UserGroups");

            migrationBuilder.AddColumn<string>(
                name: "InviteTokenHash",
                table: "Invitations",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            // The original hashes are gone: any distinct value satisfies the unique index.
            migrationBuilder.Sql("""UPDATE "Invitations" SET "InviteTokenHash" = "Id"::text;""");

            // The previous version does not know this status and could not read the rows.
            migrationBuilder.Sql(
                """UPDATE "Invitations" SET "Status" = 'Revoked' WHERE "Status" = 'Declined';""");

            migrationBuilder.CreateIndex(
                name: "IX_UserGroups_GroupId",
                table: "UserGroups",
                column: "GroupId");

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_InviteTokenHash",
                table: "Invitations",
                column: "InviteTokenHash",
                unique: true);
        }
    }
}
