import {
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { compareHash, generateHash } from '../../common/security/hash.security';
import { TokenSecurity } from '../../common/security/token.security';
import { UserRepo } from '../../common/repo/user.repo';
import { provider, RoleEnum } from '../../common/enum/user.enum';
import { LoginDto, signupDto } from './dto/authentication.dto';

@Injectable()
export class AuthenticationService {
  constructor(
    private readonly users: UserRepo,
    private readonly tokens: TokenSecurity,
  ) {}

  async signUp(inputs: signupDto) {
    const { firstName, lastName, email, password } = inputs;
    if (await this.users.findOne({ email }))
      throw new ConflictException('email already exists');
    const user = await this.users.create({
      firstName,
      lastName,
      email,
      password: await generateHash(password),
      provider: provider.LOCAL,
      isVerified: true,
    });

    return {
      message: 'User created.',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }

  async login(inputs: LoginDto) {
    const { email, password } = inputs;
    const user = await this.users.findByEmail(email);
    if (!user) throw new ConflictException('Invalid credentials');
    if (!user.isVerified) throw new ConflictException('Email not verified');

    if (!(await compareHash(password, user.password))) {
      throw new ConflictException('Invalid credentials');
    }
    return this.tokens.createLoginCredentials({
      _id: String(user._id),
      role: user.role ?? RoleEnum.USER,
    });
  }
}
