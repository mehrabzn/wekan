# Enterprise project management

This repository is a copy of [mehrabzn/wekan](https://github.com/mehrabzn/wekan)
`main` at `e1f5738257fbfcc09916978752d254c849fafe57`, plus an enterprise layer
in `imports/enterprise`.

Read `docs/enterprise/README.md` for the index. Installation is
`docs/enterprise/INSTALLATION.md`. What is actually finished, and what is not,
is `docs/enterprise/PROGRESS.md`.

Run the domain tests with:

```sh
node tests/enterprise.test.cjs
```

Run the stack with:

```sh
docker compose --env-file /etc/enterprise/wekan.env -f deploy/docker-compose.yml up -d --build
```

Do not publish the app from this compose file onto the public internet. It is
meant for the organization's own servers.
