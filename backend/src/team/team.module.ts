import { Module } from "@nestjs/common";
import { UploadsModule } from "../uploads/uploads.module.js";
import { AdminTeamController, PublicTeamController } from "./team.controller.js";
import { TeamService } from "./team.service.js";

@Module({
  imports: [UploadsModule],
  controllers: [PublicTeamController, AdminTeamController],
  providers: [TeamService],
})
export class TeamModule {}
