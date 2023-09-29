import { Controller, Get, Route, Tags, Security, Path } from 'tsoa';
import { setAllDiscordServerIDs, setDiscordServerIDByTaskId } from '../../services/discord';

@Route('admin/migration')
@Tags('migration')
@Security('jwt')
export class MigrationController extends Controller {
  @Get('/discord/setServerIds')
  public setServerIds() {
    return setAllDiscordServerIDs();
  }

  @Get('/discord/setServerIds/{id}')
  public setServerIdByTaskId(@Path() id: number) {
    return setDiscordServerIDByTaskId(id);
  }
}
