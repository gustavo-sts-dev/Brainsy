import { AppError } from "#src/errors/app.error";
import type { UsersRepository } from "#src/modules/users/users.repository";
import type { UserData } from "#src/modules/users/users.types";

class UsersService {
  private readonly usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
  }

  async getMe(userId: string) {
    const [user] = await this.usersRepository.findById(userId);
    if (!user) throw new AppError("Usuário não encontrado.", 404);
    return user;
  }

  async updateMe(updateUserData: Partial<Omit<UserData, "password">>, userId: string) {
    const [user] = await this.usersRepository.update(updateUserData, userId);
    return user;
  }
}

export { UsersService };
