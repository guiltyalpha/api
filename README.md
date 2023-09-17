# AlphaGuilty

### Migrations:

```
npm run typeorm -- migration:generate -n 'init'
npm run typeorm -- migration:run
npm run typeorm -- migration:revert
```

## For admin

for start application use this:
`npm run admin:dev`

for developing use this
`npm run admin:debug`

just generate swagger dock
`npm run admin:docs`

## For server

for start or developing application use this:
`npm run start:dev`

## How to run tests:

create test database with same connection options

```
npm run test // run all tests
npm run test admin/project // run specific test test/endpoints/admin/project.test.ts
```

## Successfull tests:

To keep successfull test logs added data bellow

Test Suites: 9 failed, 14 passed, 23 total
Tests:       63 failed, 79 passed, 142 total
Screen:      https://snipboard.io/BtKnTO.jpg



TODO:
- добавить методы для кастомных вызовов для OKT
- расположить все что связано с чейнами новыми в одном файле что бы удобно было добавить новый chain + описать это в readme
- предыдущие abi которы upper case поместить в свой файл
- дергунть через entry методы для ether scan + okt что бы проверить что все ок
- добавить эндпоинт в админку что бы дергать scan методы по chainId что бы быстро проверять/тестировать новый добавленый chain