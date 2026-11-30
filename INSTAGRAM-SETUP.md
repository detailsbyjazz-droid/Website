# Instagram portfolio feed setup (Details by Jazz)

The homepage retains the existing photo slideshow until `instagram-feed.json` contains valid media. No Instagram token is used in the browser. A GitHub Actions workflow downloads fresh Instagram media and publishes a static snapshot once per day. The slideshow keeps its fixed dimensions.

## Owner setup required

1. Use [Meta for Developers](https://developers.facebook.com/) to create/configure an app for an Instagram Business account connected to a Facebook Page (Instagram API with Facebook Login).
2. Obtain an authorized Page access token with the required `instagram_basic`, `pages_show_list`, and `pages_read_engagement` permissions, and find the connected **Instagram Business Account numeric ID**. The token must be able to read `/{ig-user-id}/media`. Verify current Meta app review, account-role, token expiry, and authorization requirements.
3. Add these **repository Actions secrets** under Settings → Secrets and variables → Actions:
   - `META_PAGE_ACCESS_TOKEN`: authorized Page access token. **Never paste tokens into HTML, commits, issues, pull requests, or chat.**
   - `INSTAGRAM_BUSINESS_ID`: numeric Instagram Business Account ID.
4. After merging the pull request, open Actions → **Refresh Instagram portfolio** → Run workflow to test the connection.
5. Check the workflow run. Once it succeeds, `instagram-feed.json` and `images/instagram-feed/` will be committed automatically. The homepage will show up to eight newest posts, linking to their original Instagram posts.

If the API is unavailable or a token expires, the workflow fails rather than overwriting the existing feed. Refresh the secret when necessary. To disable automatic updates, disable the scheduled workflow.

**Privacy:** Don't store your access token in a public file. The published JSON includes only post links, captions used as alt text and local downloaded thumbnails. Check that every image may be publicly featured on your website.

**Note:** Some Meta permissions/app configurations require further review. The integration isn't live until Meta authorization and a successful workflow run are completed.
