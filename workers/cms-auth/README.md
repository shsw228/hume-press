# cms-auth

`/admin/`（Sveltia CMS）の GitHub ログインを仲介する Cloudflare Worker。`https://sveltia-cms-auth.shsw228.workers.dev` で動いている。

- `src/index.js` と `LICENSE.txt` は [sveltia/sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) の `9b51c2d` そのまま。
- `GITHUB_CLIENT_ID`（GitHub App「Sveltia CMS Auth for hume.com」）と `ALLOWED_DOMAINS` は `wrangler.toml` の `[vars]` にある。消すと deploy でログインもドメイン制限も消える。
- `GITHUB_CLIENT_SECRET` は Cloudflare 側にだけある。作り直すときは GitHub App で secret を再発行して入れる。

## 更新・deploy

```sh
cd workers/cms-auth
curl -sLo src/index.js https://raw.githubusercontent.com/sveltia/sveltia-cms-auth/main/src/index.js  # 差分を読んでから
npx wrangler login --scopes account:read user:read workers:write workers_scripts:write offline_access
npx wrangler deploy
pbpaste | npx wrangler secret put GITHUB_CLIENT_SECRET  # secret を入れ直すときだけ
npx wrangler logout
```

この README の `9b51c2d` も上げた版に直す。
