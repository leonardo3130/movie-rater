using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MovieRaterApi.Migrations
{
    /// <inheritdoc />
    public partial class AddGroupToMediaRatings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_MediaRatings_UserId_MediaId",
                table: "MediaRatings");

            migrationBuilder.AddColumn<Guid>(
                name: "GroupId",
                table: "MediaRatings",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MediaRatings_GroupId",
                table: "MediaRatings",
                column: "GroupId");

            migrationBuilder.CreateIndex(
                name: "IX_MediaRatings_UserId_MediaId_GroupId",
                table: "MediaRatings",
                columns: new[] { "UserId", "MediaId", "GroupId" },
                unique: true)
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.AddForeignKey(
                name: "FK_MediaRatings_Groups_GroupId",
                table: "MediaRatings",
                column: "GroupId",
                principalTable: "Groups",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MediaRatings_Groups_GroupId",
                table: "MediaRatings");

            migrationBuilder.DropIndex(
                name: "IX_MediaRatings_GroupId",
                table: "MediaRatings");

            migrationBuilder.DropIndex(
                name: "IX_MediaRatings_UserId_MediaId_GroupId",
                table: "MediaRatings");

            migrationBuilder.DropColumn(
                name: "GroupId",
                table: "MediaRatings");

            migrationBuilder.CreateIndex(
                name: "IX_MediaRatings_UserId_MediaId",
                table: "MediaRatings",
                columns: new[] { "UserId", "MediaId" },
                unique: true);
        }
    }
}
