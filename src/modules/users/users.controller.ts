import type { FastifyReply, FastifyRequest } from "fastify";
import type { UsersService } from "#src/modules/users/users.service";
import type { UserData } from "#src/modules/users/users.types";

class UsersController {
  private readonly usersService: UsersService;

  constructor(usersService: UsersService) {
    this.usersService = usersService;
  }

  async getMe(req: FastifyRequest, rep: FastifyReply) {
    const data = await this.usersService.getMe(req.userId);
    return rep.status(200).send({ status: "ok", data });
  }

  async updateMe(
    req: FastifyRequest<{ Body: Partial<Omit<UserData, "password">> }>,
    rep: FastifyReply,
  ) {
    const updateMeData = req.body;
    const data = this.usersService.updateMe(updateMeData, req.userId);
    return rep.status(200).send({ status: "ok", data });
  }
}

export { UsersController };
