# Publish AICredits for n8n

1. The node icons (`nodes/AiCredits/aicredits.svg` navy, `nodes/AiCredits/aicredits.dark.svg` white) are the AiCredits mark from `frontend/public/logos/AiCredits_mark*.svg` on the main repo's `main`, on a square viewBox. Re-copy them if the brand mark changes. Confirm the npm author and maintainers.
2. Create an empty **public** GitHub repository at [AiCredits-in/n8n-nodes-aicredits](https://github.com/AiCredits-in/n8n-nodes-aicredits). From the reviewed local branch, run:

   ```sh
   git remote add origin https://github.com/AiCredits-in/n8n-nodes-aicredits.git
   git push -u origin HEAD:main
   npm ci
   npm run lint
   npm test
   npx @n8n/scan-community-package .
   npm pack --dry-run
   ```

3. If the npm name is new, reserve it through [npm staged publishing](https://docs.npmjs.com/staged-publishing/) with npm 11.15 or newer and an npm account with 2FA. In a temporary copy of the reviewed tree, use a distinct bootstrap version:

   ```sh
   npm version 0.0.0-bootstrap --no-git-tag-version
   npm ci
   npm run build
   npm login
   npm stage publish --access public
   ```

   npm creates a `0.0.0-stage` registry placeholder so you can configure Trusted Publishing. Leave the bootstrap submission unapproved. The version you submit to n8n will come from GitHub Actions, triggered by publishing a release. The **CI** workflow runs lint, tests and `npm pack --dry-run` on every push to `main` and every pull request.

4. In npm, open **Packages → n8n-nodes-aicredits → Settings → Trusted publishing**, add **GitHub Actions**, and enter the following values. Save and run the first release within two days.

   | Field             | Value                 |
   | ----------------- | --------------------- |
   | Owner             | `AiCredits-in`        |
   | Repository        | `n8n-nodes-aicredits` |
   | Workflow filename | `publish.yml`         |
   | Environment       | Leave blank           |
   | Allowed actions   | Enable `npm publish`  |

   The [Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) workflow authenticates with OIDC and requires no npm token in GitHub.

5. Publish a GitHub release for the reviewed commit, the same way as the `aicredits` CLI. The tag is the version in `package.json` with a `v` prefix, and the **Publish to npm** workflow refuses to run if they differ.

   ```sh
   gh release create v0.1.0 --title "v0.1.0" --notes "First release of the AICredits community node for n8n."
   ```

   Confirm the **Publish to npm** workflow succeeded and npm shows provenance for the release. Reject the temporary bootstrap submission from npm's **Staged Packages** tab if you created one.

6. Scan the published release with `npx @n8n/scan-community-package n8n-nodes-aicredits@0.1.0`. Then sign in to the [n8n Creator Portal](https://creators.n8n.io/nodes), choose **Submit node**, and enter `n8n-nodes-aicredits` and the public repository URL. Review the details and submit the release for [n8n verification](https://docs.n8n.io/connect/create-nodes/deploy-your-node/submit-community-nodes/).
