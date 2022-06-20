import { Controller, Get, Path, Query, Route, SuccessResponse } from 'tsoa';

interface User {
  name: string;
}

@Route('users')
export class UsersController extends Controller {
  @Get('{userId}')
  public getUser(): User {
    return { name: 'test' };
  }
}
