# CNLP

Collectible: NFT Launchpad

For SonraCloud trigger

To run test network do the following steps:

- open new terminal in the root directory of the project and run "npm run vipe". It runs frontend part.
- open new terminal in the root directory of the project and run "npm run network". It runs a local network. Copy any private key and go to MetaMask (https://metamask.zendesk.com/hc/en-us/articles/360015489331-How-to-import-an-Account). Note: please skip the section about "JSON file" at the end of the article
- open new terminal in the root directory of the project and run "npm run deploy:localhost". It deploys the contract to the network.

Note: all these steps will be added in docker-compose file soon

create migration - npm run typeorm -- migration:generate -n 'init'

How to run tests:

create test database with same connection options
npm run test // run all tests
npm run test admin/project // run specific test test/endpoints/admin/project.test.ts

Migrations:

npm run typeorm -- migration:generate -n 'init'
npm run typeorm -- migration:run
npm run typeorm -- migration:revert
