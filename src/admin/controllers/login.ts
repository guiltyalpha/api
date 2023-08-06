import { Controller, Post, Route, Body } from 'tsoa';
import { generateToken } from '../services/generateToken';
import { LoginDto } from '../../db/types/interfaces/loginDto';
import { constants } from '../config/constants';
@Route('login')
export class LoginController extends Controller {
  /**
   * Endpoint for logining
   */
  @Post()
  public login(@Body() loginDto: LoginDto) {
    const token = generateToken(loginDto.login, loginDto.password, constants.AUTH_ENV);

    return { token };
  }
}
